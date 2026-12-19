import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { type User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  MOCK_TEST_FEE_INR,
  PROGRAMME_CODE,
  type ActivationCodeRecord,
  type AuditLogRecord,
  type AuthProviderType,
  type BankQuestion,
  type EmailDispatchRecord,
  type EntitlementRecord,
  type ExamLanguage,
  type PaymentRecord,
  type ProgrammeOrder,
  type QuestionResponseEntry,
  type SeenQuestionBatchRecord,
  type StudentProfile,
  type SubjectBreakdownStat,
  type TestAttemptRecord,
  type TestPaperRecord,
  type TestPassRecord,
  type TestResultRecord,
} from '../types/upsc';
import {
  buildActivationEmailBody,
  generateActivationCode,
  makeSafeId,
  maskActivationCode,
  normalizeFingerprint,
  sha256Hex,
} from '../utils/crypto';
import { build60TestCatalogBlueprint } from '../data/syllabusAndSchedule';
import { INITIAL_VERIFIED_QUESTIONS } from '../data/seedQuestions';

export async function ensureStudentProfile(
  user: User,
  providerHint: AuthProviderType = 'google',
): Promise<StudentProfile> {
  const path = `students/${user.uid}`;
  try {
    const ref = doc(db, 'students', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as StudentProfile;
    }

    const providerId = user.providerData?.[0]?.providerId ?? '';
    const authProvider: AuthProviderType =
      providerId.includes('microsoft') || providerHint === 'microsoft' ? 'microsoft' : 'google';

    const profile: StudentProfile = {
      uid: user.uid,
      displayName: (user.displayName || user.email?.split('@')[0] || 'UPSC Aspirant').slice(0, 120),
      email: user.email || '',
      authProvider,
      preferredLang: 'en',
      entitled: false,
      entitlementId: null,
      activationCodeMasked: null,
    };

    await setDoc(ref, {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const created = await getDoc(ref);
    return created.data() as StudentProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentLanguage(uid: string, preferredLang: ExamLanguage): Promise<void> {
  const path = `students/${uid}`;
  try {
    await updateDoc(doc(db, 'students', uid), {
      preferredLang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchStudentDashboardData(uid: string): Promise<{
  profile: StudentProfile | null;
  entitlement: EntitlementRecord | null;
  testPasses: TestPassRecord[];
  orders: ProgrammeOrder[];
  payments: PaymentRecord[];
  emails: EmailDispatchRecord[];
  results: TestResultRecord[];
  attempts: TestAttemptRecord[];
  testPapers: TestPaperRecord[];
}> {
  try {
    const [
      profileSnap,
      entSnap,
      passesSnap,
      ordersSnap,
      paymentsSnap,
      emailsSnap,
      resultsSnap,
      attemptsSnap,
      papersSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'students', uid)),
      getDoc(doc(db, 'entitlements', uid)),
      getDocs(query(collection(db, 'test_passes'), where('studentUid', '==', uid), limit(120))),
      getDocs(query(collection(db, 'orders'), where('studentUid', '==', uid), limit(60))),
      getDocs(query(collection(db, 'payments'), where('studentUid', '==', uid), limit(60))),
      getDocs(query(collection(db, 'email_outbox'), where('studentUid', '==', uid), limit(60))),
      getDocs(query(collection(db, 'results'), where('studentUid', '==', uid), limit(120))),
      getDocs(query(collection(db, 'test_attempts'), where('studentUid', '==', uid), limit(120))),
      getDocs(query(collection(db, 'test_papers'), where('status', '==', 'published'), limit(150))),
    ]);

    const sortByTimeDesc = <
      T extends {
        createdAt?: Timestamp;
        submittedAt?: Timestamp;
        startedAt?: Timestamp;
        updatedAt?: Timestamp;
      },
    >(
      arr: T[],
    ): T[] =>
      [...arr].sort((a, b) => {
        const ta = (a.submittedAt ?? a.createdAt ?? a.startedAt ?? a.updatedAt)?.toMillis?.() ?? 0;
        const tb = (b.submittedAt ?? b.createdAt ?? b.startedAt ?? b.updatedAt)?.toMillis?.() ?? 0;
        return tb - ta;
      });

    const testPapers = papersSnap.docs
      .map((d) => d.data() as TestPaperRecord)
      .sort((a, b) => a.testNumber - b.testNumber || (a.paper === 'GS' ? -1 : 1));

    return {
      profile: profileSnap.exists() ? (profileSnap.data() as StudentProfile) : null,
      entitlement: entSnap.exists() ? (entSnap.data() as EntitlementRecord) : null,
      testPasses: sortByTimeDesc(passesSnap.docs.map((d) => d.data() as TestPassRecord)),
      orders: sortByTimeDesc(ordersSnap.docs.map((d) => d.data() as ProgrammeOrder)),
      payments: sortByTimeDesc(paymentsSnap.docs.map((d) => d.data() as PaymentRecord)),
      emails: sortByTimeDesc(emailsSnap.docs.map((d) => d.data() as EmailDispatchRecord)),
      results: sortByTimeDesc(resultsSnap.docs.map((d) => d.data() as TestResultRecord)),
      attempts: sortByTimeDesc(attemptsSnap.docs.map((d) => d.data() as TestAttemptRecord)),
      testPapers,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `dashboard/${uid}`);
  }
}

export async function createMockTestOrder(
  student: StudentProfile,
  testPaper: TestPaperRecord,
): Promise<ProgrammeOrder> {
  const orderId = makeSafeId('ORD27');
  const path = `orders/${orderId}`;
  try {
    const payload = {
      orderId,
      studentUid: student.uid,
      studentEmail: student.email,
      studentName: student.displayName,
      programmeCode: PROGRAMME_CODE,
      amountInr: MOCK_TEST_FEE_INR,
      paperId: testPaper.paperId,
      testNumber: testPaper.testNumber,
      paper: testPaper.paper,
      status: 'created' as const,
      rejectionReason: null,
      verifiedBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'orders', orderId), payload);
    const snap = await getDoc(doc(db, 'orders', orderId));
    return snap.data() as ProgrammeOrder;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitUpiPaymentProof(params: {
  order: ProgrammeOrder;
  utrNumber: string;
  upiApp: PaymentRecord['upiApp'];
  payerName: string;
  proofDataUrl: string | null;
  proofFileName: string | null;
}): Promise<void> {
  const paymentId = makeSafeId('PAY27');
  const path = `payments/${paymentId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'payments', paymentId), {
      paymentId,
      orderId: params.order.orderId,
      studentUid: params.order.studentUid,
      studentEmail: params.order.studentEmail,
      utrNumber: params.utrNumber.trim().toUpperCase(),
      upiApp: params.upiApp,
      payerName: params.payerName.trim().slice(0, 120),
      amountInr: MOCK_TEST_FEE_INR,
      paperId: params.order.paperId ?? null,
      testNumber: params.order.testNumber ?? null,
      paper: params.order.paper ?? null,
      proofDataUrl: params.proofDataUrl,
      proofFileName: params.proofFileName,
      status: 'pending_verification',
      adminRemarks: null,
      verifiedBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orders', params.order.orderId), {
      status: 'payment_submitted',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function redeemActivationCode(params: {
  uid: string;
  email: string;
  rawCode: string;
}): Promise<TestPassRecord> {
  const normalizedCode = params.rawCode.trim().toUpperCase();
  const codeHash = await sha256Hex(normalizedCode);
  const path = `activation_codes/${codeHash}`;
  try {
    const [codeSnap, entSnap, studentSnap] = await Promise.all([
      getDoc(doc(db, 'activation_codes', codeHash)),
      getDoc(doc(db, 'entitlements', params.uid)),
      getDoc(doc(db, 'students', params.uid)),
    ]);

    if (!codeSnap.exists()) {
      throw new Error('Activation code not found or not assigned to your account.');
    }
    const codeDoc = codeSnap.data() as ActivationCodeRecord;
    if (codeDoc.studentUid !== params.uid) {
      throw new Error('This activation code is bound to a different student account.');
    }
    if (codeDoc.status !== 'issued') {
      throw new Error(
        codeDoc.status === 'redeemed'
          ? 'This activation code has already been redeemed.'
          : 'This activation code is no longer active.',
      );
    }
    if (!codeDoc.paperId || !codeDoc.testNumber || !codeDoc.paper) {
      throw new Error('This activation code is missing target mock test details. Contact support.');
    }

    const passId = makeSafeId('PASS27');
    const batch = writeBatch(db);

    batch.update(doc(db, 'activation_codes', codeHash), {
      status: 'redeemed',
      redeemedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'test_passes', passId), {
      passId,
      studentUid: params.uid,
      studentEmail: codeDoc.studentEmail || params.email,
      orderId: codeDoc.orderId,
      codeHash,
      paperId: codeDoc.paperId,
      testNumber: codeDoc.testNumber,
      paper: codeDoc.paper,
      amountInr: MOCK_TEST_FEE_INR,
      status: 'active',
      usedAttemptId: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (!entSnap.exists()) {
      batch.set(doc(db, 'entitlements', params.uid), {
        uid: params.uid,
        orderId: codeDoc.orderId,
        codeHash,
        totalTests: 1,
        gsTestsUnlocked: codeDoc.paper === 'GS' ? 1 : 0,
        csatTestsUnlocked: codeDoc.paper === 'CSAT' ? 1 : 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const studentData = studentSnap.exists() ? (studentSnap.data() as StudentProfile) : null;
    if (!studentData?.entitled) {
      batch.update(doc(db, 'students', params.uid), {
        entitled: true,
        entitlementId: params.uid,
        activationCodeMasked: codeDoc.codeMasked,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(doc(db, 'students', params.uid), {
        activationCodeMasked: codeDoc.codeMasked,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    const passSnap = await getDoc(doc(db, 'test_passes', passId));
    return passSnap.data() as TestPassRecord;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Activation code') || error.message.includes('activation code'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchStudentSeenData(uid: string): Promise<{
  seenQuestionIds: Set<string>;
  seenFingerprints: Set<string>;
  batches: SeenQuestionBatchRecord[];
}> {
  const path = `student_seen_questions/${uid}/records`;
  try {
    const snap = await getDocs(
      query(
        collection(db, 'student_seen_questions', uid, 'records'),
        where('studentUid', '==', uid),
        limit(130),
      ),
    );
    const seenQuestionIds = new Set<string>();
    const seenFingerprints = new Set<string>();
    const batches = snap.docs.map((d) => d.data() as SeenQuestionBatchRecord);
    for (const batch of batches) {
      for (const qid of batch.questionIds) seenQuestionIds.add(qid);
      for (const fp of batch.fingerprints) seenFingerprints.add(fp);
    }
    return { seenQuestionIds, seenFingerprints, batches };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function startOrResumeMockAttempt(params: {
  student: StudentProfile;
  testPaper: TestPaperRecord;
  testPass?: TestPassRecord | null;
  language: ExamLanguage;
}): Promise<{
  attempt: TestAttemptRecord;
  questions: BankQuestion[];
  autoExpiredResult?: TestResultRecord;
}> {
  const { student, testPaper, testPass, language } = params;
  try {
    // 1. Check for an existing in-progress attempt for this paper (refresh/resume safe — no new pass consumed!)
    const existingSnap = await getDocs(
      query(
        collection(db, 'test_attempts'),
        where('studentUid', '==', student.uid),
        where('paperId', '==', testPaper.paperId),
        where('status', '==', 'in_progress'),
        limit(1),
      ),
    );

    const approvedSnap = await getDocs(
      query(
        collection(db, 'questions'),
        where('paper', '==', testPaper.paper),
        where('status', '==', 'approved'),
        limit(250),
      ),
    );
    const allApproved = approvedSnap.docs.map((d) => d.data() as BankQuestion);
    const qMap = new Map(allApproved.map((q) => [q.questionId, q]));

    if (!existingSnap.empty) {
      const attempt = existingSnap.docs[0].data() as TestAttemptRecord;
      const questions = attempt.allocatedQuestionIds
        .map((id) => qMap.get(id))
        .filter((q): q is BankQuestion => Boolean(q));

      const startedMs = attempt.startedAt?.toMillis?.() ?? Date.now();
      const deadlineMs = startedMs + attempt.durationSeconds * 1000;
      if (Date.now() >= deadlineMs) {
        const result = await submitTestAttempt({
          student,
          attempt,
          questions,
          responses: attempt.responses,
          language: attempt.language,
          isExpired: true,
        });
        return { attempt: { ...attempt, status: 'expired' }, questions, autoExpiredResult: result };
      }

      return { attempt, questions };
    }

    // 2. Starting a brand-new attempt requires an active INR 199 TestPass for this paper
    if (!testPass || testPass.status !== 'active' || testPass.paperId !== testPaper.paperId) {
      throw new Error(
        `Please pay ₹${MOCK_TEST_FEE_INR} and redeem your activation code to unlock Test ${String(testPaper.testNumber).padStart(2, '0')} (${testPaper.paper}).`,
      );
    }

    // 3. Unique Question Engine: prefer unseen question IDs and semantic fingerprints
    const { seenQuestionIds, seenFingerprints } = await fetchStudentSeenData(student.uid);
    const targetStage = Math.ceil(testPaper.testNumber / 10);

    const freshCandidates = allApproved.filter(
      (q) => !seenQuestionIds.has(q.questionId) && !seenFingerprints.has(q.fingerprint),
    );

    const pool = freshCandidates.length > 0 ? freshCandidates : allApproved;
    if (pool.length === 0) {
      throw new Error(
        `No approved ${testPaper.paper} questions are currently available in the question bank. Ask the administrator to publish questions first.`,
      );
    }

    // Sort by closeness to the target stage difficulty for progressive test ramp
    const sorted = [...pool].sort((a, b) => {
      const distA = Math.abs(a.difficultyStage - targetStage);
      const distB = Math.abs(b.difficultyStage - targetStage);
      if (distA !== distB) return distA - distB;
      return a.subject.localeCompare(b.subject);
    });

    const allocated = sorted.slice(0, Math.min(testPaper.totalQuestions, 100));
    const allocatedIds = allocated.map((q) => q.questionId);
    const allocatedFingerprints = allocated.map((q) => q.fingerprint);

    const attemptId = makeSafeId('ATT27');
    const batchId = makeSafeId('SEEN27');
    const batch = writeBatch(db);

    batch.set(doc(db, 'test_attempts', attemptId), {
      attemptId,
      studentUid: student.uid,
      paperId: testPaper.paperId,
      passId: testPass.passId,
      testNumber: testPaper.testNumber,
      paper: testPaper.paper,
      language,
      allocatedQuestionIds: allocatedIds,
      responses: {},
      durationSeconds: 7200,
      status: 'in_progress',
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'test_passes', testPass.passId), {
      status: 'consumed',
      usedAttemptId: attemptId,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'student_seen_questions', student.uid, 'records', batchId), {
      batchId,
      studentUid: student.uid,
      testNumber: testPaper.testNumber,
      paper: testPaper.paper,
      questionIds: allocatedIds,
      fingerprints: allocatedFingerprints,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    const createdSnap = await getDoc(doc(db, 'test_attempts', attemptId));
    return {
      attempt: createdSnap.data() as TestAttemptRecord,
      questions: allocated,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('No approved') || error.message.includes('Please pay'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `test_attempts/${testPaper.paperId}`);
  }
}

export async function saveAttemptProgress(params: {
  attemptId: string;
  responses: Record<string, QuestionResponseEntry>;
  language: ExamLanguage;
}): Promise<void> {
  const path = `test_attempts/${params.attemptId}`;
  try {
    await updateDoc(doc(db, 'test_attempts', params.attemptId), {
      responses: params.responses,
      language: params.language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitTestAttempt(params: {
  student: StudentProfile;
  attempt: TestAttemptRecord;
  questions: BankQuestion[];
  responses: Record<string, QuestionResponseEntry>;
  language: ExamLanguage;
  isExpired?: boolean;
}): Promise<TestResultRecord> {
  const { student, attempt, questions, responses, language, isExpired = false } = params;
  const resultId = makeSafeId('RES27');
  const path = `results/${resultId}`;

  try {
    const marksPerCorrect = attempt.paper === 'GS' ? 2 : 2.5;
    const penaltyPerWrong = marksPerCorrect / 3;

    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    let totalTimeSec = 0;
    const subjectBreakdown: Record<string, SubjectBreakdownStat> = {};
    const weakTopicsSet = new Set<string>();

    for (const q of questions) {
      if (!subjectBreakdown[q.subject]) {
        subjectBreakdown[q.subject] = {
          subject: q.subject,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          total: 0,
          accuracy: 0,
          marks: 0,
        };
      }
      const stat = subjectBreakdown[q.subject];
      stat.total += 1;

      const entry = responses[q.questionId];
      totalTimeSec += entry?.timeSpentSec ?? 0;

      if (!entry || entry.selectedIndex === null || entry.selectedIndex === undefined) {
        unattemptedCount += 1;
        stat.unattempted += 1;
        weakTopicsSet.add(q.topicTag);
      } else if (entry.selectedIndex === q.correctIndex) {
        correctCount += 1;
        stat.correct += 1;
        stat.marks = Number((stat.marks + marksPerCorrect).toFixed(2));
      } else {
        incorrectCount += 1;
        stat.incorrect += 1;
        stat.marks = Number((stat.marks - penaltyPerWrong).toFixed(2));
        weakTopicsSet.add(q.topicTag);
      }
    }

    for (const key of Object.keys(subjectBreakdown)) {
      const s = subjectBreakdown[key];
      const attemptedInSub = s.correct + s.incorrect;
      s.accuracy = attemptedInSub > 0 ? Math.round((s.correct / attemptedInSub) * 100) : 0;
    }

    const positiveMarks = correctCount * marksPerCorrect;
    const negativeMarks = Number((incorrectCount * penaltyPerWrong).toFixed(2));
    const score = Number((positiveMarks - negativeMarks).toFixed(2));
    const attemptedTotal = correctCount + incorrectCount;
    const accuracyPct = attemptedTotal > 0 ? Number(((correctCount / attemptedTotal) * 100).toFixed(1)) : 0;
    const qualified = attempt.paper === 'CSAT' ? score >= 66 : score >= 95;

    const elapsedWallSec = attempt.startedAt?.toMillis
      ? Math.min(7200, Math.max(1, Math.round((Date.now() - attempt.startedAt.toMillis()) / 1000)))
      : totalTimeSec;
    const timeSpentSec = Math.min(7200, Math.max(totalTimeSec, elapsedWallSec));

    const weakTopics = Array.from(weakTopicsSet).slice(0, 8);

    const batch = writeBatch(db);
    batch.update(doc(db, 'test_attempts', attempt.attemptId), {
      responses,
      language,
      status: isExpired ? 'expired' : 'submitted',
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'results', resultId), {
      resultId,
      attemptId: attempt.attemptId,
      studentUid: student.uid,
      studentName: student.displayName,
      testNumber: attempt.testNumber,
      paper: attempt.paper,
      score,
      maxMarks: 200,
      correctCount,
      incorrectCount,
      unattemptedCount,
      negativeMarks,
      accuracyPct,
      qualified,
      subjectBreakdown,
      weakTopics,
      timeSpentSec,
      submittedAt: serverTimestamp(),
    });

    await batch.commit();
    const resSnap = await getDoc(doc(db, 'results', resultId));
    return resSnap.data() as TestResultRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchQuestionsByIds(ids: string[]): Promise<BankQuestion[]> {
  try {
    if (ids.length === 0) return [];
    const results: BankQuestion[] = [];
    for (const id of ids.slice(0, 100)) {
      const snap = await getDoc(doc(db, 'questions', id));
      if (snap.exists()) {
        results.push(snap.data() as BankQuestion);
      }
    }
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'questions');
  }
}

// ================= ADMIN OPERATIONS =================

export async function fetchAdminControlRoomData(): Promise<{
  students: StudentProfile[];
  orders: ProgrammeOrder[];
  payments: PaymentRecord[];
  activationCodes: ActivationCodeRecord[];
  emails: EmailDispatchRecord[];
  questions: BankQuestion[];
  testPapers: TestPaperRecord[];
  results: TestResultRecord[];
  auditLogs: AuditLogRecord[];
}> {
  try {
    const [
      studentsSnap,
      ordersSnap,
      paymentsSnap,
      codesSnap,
      emailsSnap,
      questionsSnap,
      papersSnap,
      resultsSnap,
      logsSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'students'), limit(100))),
      getDocs(query(collection(db, 'orders'), limit(100))),
      getDocs(query(collection(db, 'payments'), limit(100))),
      getDocs(query(collection(db, 'activation_codes'), limit(100))),
      getDocs(query(collection(db, 'email_outbox'), limit(100))),
      getDocs(query(collection(db, 'questions'), orderBy('updatedAt', 'desc'), limit(200))),
      getDocs(query(collection(db, 'test_papers'), limit(150))),
      getDocs(query(collection(db, 'results'), limit(150))),
      getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(80))),
    ]);

    const sortCreatedDesc = <T extends { createdAt?: Timestamp; submittedAt?: Timestamp }>(items: T[]): T[] =>
      [...items].sort((a, b) => {
        const ta = (a.createdAt ?? a.submittedAt)?.toMillis?.() ?? 0;
        const tb = (b.createdAt ?? b.submittedAt)?.toMillis?.() ?? 0;
        return tb - ta;
      });

    return {
      students: sortCreatedDesc(studentsSnap.docs.map((d) => d.data() as StudentProfile)),
      orders: sortCreatedDesc(ordersSnap.docs.map((d) => d.data() as ProgrammeOrder)),
      payments: sortCreatedDesc(paymentsSnap.docs.map((d) => d.data() as PaymentRecord)),
      activationCodes: sortCreatedDesc(codesSnap.docs.map((d) => d.data() as ActivationCodeRecord)),
      emails: sortCreatedDesc(emailsSnap.docs.map((d) => d.data() as EmailDispatchRecord)),
      questions: questionsSnap.docs.map((d) => d.data() as BankQuestion),
      testPapers: papersSnap.docs
        .map((d) => d.data() as TestPaperRecord)
        .sort((a, b) => a.testNumber - b.testNumber || (a.paper === 'GS' ? -1 : 1)),
      results: sortCreatedDesc(resultsSnap.docs.map((d) => d.data() as TestResultRecord)),
      auditLogs: logsSnap.docs.map((d) => d.data() as AuditLogRecord),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_control_room');
  }
}

export async function adminApprovePaymentAndIssueCode(params: {
  adminUser: User;
  payment: PaymentRecord;
  studentName: string;
  remarks?: string;
}): Promise<{ rawCode: string; emailDispatch: EmailDispatchRecord }> {
  const { adminUser, payment, studentName, remarks } = params;
  const rawCode = generateActivationCode();
  const codeHash = await sha256Hex(rawCode);
  const codeMasked = maskActivationCode(rawCode);
  const emailId = makeSafeId('MAIL27');
  const logId = makeSafeId('LOG27');
  const paperLabel =
    payment.testNumber && payment.paper
      ? `Mock Test ${String(payment.testNumber).padStart(2, '0')} — ${payment.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}`
      : 'UPSC 2027 Mock Test';
  const bodyText = buildActivationEmailBody({
    studentName,
    activationCode: rawCode,
    paperLabel,
  });

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'payments', payment.paymentId), {
      status: 'verified',
      adminRemarks: (remarks || `₹${payment.amountInr} UTR verified for ${paperLabel}`).slice(0, 500),
      verifiedBy: adminUser.email || ADMIN_EMAIL,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'orders', payment.orderId), {
      status: 'verified',
      verifiedBy: adminUser.email || ADMIN_EMAIL,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'activation_codes', codeHash), {
      codeHash,
      codeMasked,
      orderId: payment.orderId,
      studentUid: payment.studentUid,
      studentEmail: payment.studentEmail,
      paperId: payment.paperId ?? null,
      testNumber: payment.testNumber ?? null,
      paper: payment.paper ?? null,
      status: 'issued',
      issuedBy: adminUser.email || ADMIN_EMAIL,
      redeemedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'email_outbox', emailId), {
      emailId,
      studentUid: payment.studentUid,
      recipientEmail: payment.studentEmail,
      recipientName: studentName,
      subject: `Your ₹199 Mock Test Activation Code — ${paperLabel}`,
      bodyText,
      activationCode: rawCode,
      orderId: payment.orderId,
      status: 'dispatched',
      sentBy: adminUser.email || ADMIN_EMAIL,
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'audit_logs', logId), {
      logId,
      actorUid: adminUser.uid,
      actorEmail: adminUser.email || ADMIN_EMAIL,
      action: 'PAYMENT_VERIFIED_AND_CODE_EMAILED',
      targetType: 'payment',
      targetId: payment.paymentId,
      details: `Verified ₹${payment.amountInr} UTR ${payment.utrNumber} for ${payment.studentEmail} (${paperLabel}); issued single-use pass code ${codeMasked}`,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    const emailSnap = await getDoc(doc(db, 'email_outbox', emailId));
    return { rawCode, emailDispatch: emailSnap.data() as EmailDispatchRecord };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `payments/${payment.paymentId}`);
  }
}

export async function adminRejectPayment(params: {
  adminUser: User;
  payment: PaymentRecord;
  reason: string;
}): Promise<void> {
  const { adminUser, payment, reason } = params;
  const logId = makeSafeId('LOG27');
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'payments', payment.paymentId), {
      status: 'rejected',
      adminRemarks: reason.trim().slice(0, 500) || 'UTR reference could not be reconciled',
      verifiedBy: adminUser.email || ADMIN_EMAIL,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orders', payment.orderId), {
      status: 'rejected',
      rejectionReason: reason.trim().slice(0, 500) || 'UTR reference could not be reconciled',
      verifiedBy: adminUser.email || ADMIN_EMAIL,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'audit_logs', logId), {
      logId,
      actorUid: adminUser.uid,
      actorEmail: adminUser.email || ADMIN_EMAIL,
      action: 'PAYMENT_REJECTED',
      targetType: 'payment',
      targetId: payment.paymentId,
      details: `Rejected UTR ${payment.utrNumber} (${reason.slice(0, 200)})`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${payment.paymentId}`);
  }
}

export async function adminSeedPlatformCatalog(adminUser: User): Promise<{
  papersCount: number;
  questionsCount: number;
}> {
  try {
    const papers = build60TestCatalogBlueprint();
    const batch1 = writeBatch(db);
    for (const p of papers) {
      batch1.set(doc(db, 'test_papers', p.paperId), {
        ...p,
        status: 'published',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch1.commit();

    const batch2 = writeBatch(db);
    for (const q of INITIAL_VERIFIED_QUESTIONS) {
      batch2.set(doc(db, 'questions', q.questionId), {
        questionId: q.questionId,
        paper: q.paper,
        subject: q.subject,
        topicTag: q.topicTag,
        fingerprint: q.fingerprint,
        difficultyStage: q.difficultyStage,
        questionType: q.questionType,
        stemEn: q.stemEn,
        stemHi: q.stemHi,
        passageEn: q.passageEn ?? null,
        passageHi: q.passageHi ?? null,
        optionsEn: q.optionsEn,
        optionsHi: q.optionsHi,
        correctIndex: q.correctIndex,
        explanationEn: q.explanationEn,
        explanationHi: q.explanationHi,
        sourceCitation: q.sourceCitation,
        status: 'approved',
        version: 1,
        createdBy: adminUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const logId = makeSafeId('LOG27');
    batch2.set(doc(db, 'audit_logs', logId), {
      logId,
      actorUid: adminUser.uid,
      actorEmail: adminUser.email || ADMIN_EMAIL,
      action: 'CATALOG_AND_QUESTION_BANK_SEEDED',
      targetType: 'system',
      targetId: 'upsc_2027_catalog',
      details: `Published ${papers.length} scheduled mock papers (60 GS + 60 CSAT) and ${INITIAL_VERIFIED_QUESTIONS.length} verified bilingual questions`,
      createdAt: serverTimestamp(),
    });
    await batch2.commit();

    return {
      papersCount: papers.length,
      questionsCount: INITIAL_VERIFIED_QUESTIONS.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_catalog');
  }
}

export async function adminSaveQuestion(params: {
  adminUser: User;
  question: Omit<BankQuestion, 'createdAt' | 'updatedAt' | 'createdBy' | 'version'>;
  isNew: boolean;
  existingVersion?: number;
  changeSummary: string;
}): Promise<void> {
  const { adminUser, question, isNew, existingVersion = 1, changeSummary } = params;
  const path = `questions/${question.questionId}`;
  try {
    const batch = writeBatch(db);
    const nextVersion = isNew ? 1 : existingVersion + 1;
    const versionId = makeSafeId('VER27');
    const logId = makeSafeId('LOG27');

    const payload = {
      ...question,
      fingerprint: normalizeFingerprint(question.fingerprint || question.topicTag),
      passageEn: question.passageEn || null,
      passageHi: question.passageHi || null,
      version: nextVersion,
      createdBy: adminUser.uid,
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      batch.set(doc(db, 'questions', question.questionId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      batch.update(doc(db, 'questions', question.questionId), payload);
    }

    batch.set(doc(db, 'question_versions', versionId), {
      versionId,
      questionId: question.questionId,
      version: nextVersion,
      editorUid: adminUser.uid,
      changeSummary: changeSummary.slice(0, 400),
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'audit_logs', logId), {
      logId,
      actorUid: adminUser.uid,
      actorEmail: adminUser.email || ADMIN_EMAIL,
      action: question.status === 'approved' ? 'QUESTION_APPROVED' : 'QUESTION_SAVED_DRAFT',
      targetType: 'question',
      targetId: question.questionId,
      details: `${question.paper} · ${question.subject} · ${question.topicTag} (v${nextVersion})`,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
