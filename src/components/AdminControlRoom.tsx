import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  Cpu,
  Database,
  FileCheck,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  type ActivationCodeRecord,
  type AuditLogRecord,
  type BankQuestion,
  type EmailDispatchRecord,
  type PaperType,
  type PaymentRecord,
  type ProgrammeOrder,
  type QuestionStatus,
  type StudentProfile,
  type TestPaperRecord,
  type TestResultRecord,
} from '../types/upsc';
import { CSAT_SYLLABUS, GS_SYLLABUS, HARI_AGENT_DIVISIONS } from '../data/syllabusAndSchedule';
import { authFetch, parseApiResponse } from '../lib/firebase';
import { makeSafeId, normalizeFingerprint } from '../utils/crypto';
import {
  adminApprovePaymentAndIssueCode,
  adminRejectPayment,
  adminSaveQuestion,
  adminSeedPlatformCatalog,
  fetchAdminControlRoomData,
} from '../services/firestoreService';
import { AdaptiveModal } from './AdaptiveModal';

interface AdminControlRoomProps {
  user: User | null;
  onCatalogUpdated: () => Promise<void>;
}

type AdminTab = 'payments' | 'questions' | 'hari' | 'students';

export const AdminControlRoom: React.FC<AdminControlRoomProps> = ({ user, onCatalogUpdated }) => {
  const [tab, setTab] = useState<AdminTab>('payments');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [orders, setOrders] = useState<ProgrammeOrder[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [activationCodes, setActivationCodes] = useState<ActivationCodeRecord[]>([]);
  const [emails, setEmails] = useState<EmailDispatchRecord[]>([]);
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [testPapers, setTestPapers] = useState<TestPaperRecord[]>([]);
  const [results, setResults] = useState<TestResultRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [previewProof, setPreviewProof] = useState<PaymentRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [issuedCodeBanner, setIssuedCodeBanner] = useState<{
    email: string;
    code: string;
    bodyText: string;
  } | null>(null);

  // HARI Question Generator + Human Review Draft State
  const [genPaper, setGenPaper] = useState<PaperType>('GS');
  const [genSubject, setGenSubject] = useState('Polity');
  const [genStage, setGenStage] = useState(3);
  const [genType, setGenType] = useState('Statement-based');
  const [genTopic, setGenTopic] = useState('');
  const [draftQ, setDraftQ] = useState<{
    questionId: string;
    paper: PaperType;
    subject: string;
    topicTag: string;
    fingerprint: string;
    difficultyStage: number;
    questionType: string;
    passageEn: string;
    passageHi: string;
    stemEn: string;
    stemHi: string;
    optionsEn: [string, string, string, string];
    optionsHi: [string, string, string, string];
    correctIndex: number;
    explanationEn: string;
    explanationHi: string;
    sourceCitation: string;
    status: QuestionStatus;
  } | null>(null);

  const [verificationAudit, setVerificationAudit] = useState<{
    factualVerification: string;
    distractorQuality: string;
    duplicationRisk: string;
    recommendedVerdict: string;
    reviewNotes: string;
  } | null>(null);

  const isAdmin = Boolean(user?.emailVerified && user?.email === ADMIN_EMAIL);

  const loadData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await fetchAdminControlRoomData();
      setStudents(data.students);
      setOrders(data.orders);
      setPayments(data.payments);
      setActivationCodes(data.activationCodes);
      setEmails(data.emails);
      setQuestions(data.questions);
      setTestPapers(data.testPapers);
      setResults(data.results);
      setAuditLogs(data.auditLogs);
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to load admin records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!isAdmin || !user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Admin Control Room Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Sign in with the verified administrator Google account ({ADMIN_EMAIL}) to verify UPI payments, dispatch activation codes, and approve questions.
          </p>
        </div>
      </main>
    );
  }

  const studentNameMap = new Map(students.map((s) => [s.uid, s.displayName]));

  const handleSeedCatalog = async () => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await adminSeedPlatformCatalog(user);
      await loadData();
      await onCatalogUpdated();
      setBanner({
        type: 'success',
        text: `Published ${res.papersCount} mock test papers (60 GS + 60 CSAT) and ${res.questionsCount} verified bilingual UPSC questions.`,
      });
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Seeding failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleApprovePayment = async (payment: PaymentRecord) => {
    setBusy(true);
    setBanner(null);
    try {
      const studentName = studentNameMap.get(payment.studentUid) || payment.payerName;
      const result = await adminApprovePaymentAndIssueCode({
        adminUser: user,
        payment,
        studentName,
      });
      setIssuedCodeBanner({
        email: payment.studentEmail,
        code: result.rawCode,
        bodyText: result.emailDispatch.bodyText,
      });
      setBanner({
        type: 'success',
        text: `Payment UTR ${payment.utrNumber} verified. Single-use activation code issued and dispatched to ${payment.studentEmail}.`,
      });
      await loadData();
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Payment approval failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRejectPayment = async (payment: PaymentRecord) => {
    setBusy(true);
    setBanner(null);
    try {
      await adminRejectPayment({
        adminUser: user,
        payment,
        reason: rejectReason || 'UTR reference did not match bank statement',
      });
      setRejectReason('');
      setPreviewProof(null);
      setBanner({ type: 'success', text: `Payment UTR ${payment.utrNumber} marked rejected.` });
      await loadData();
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Rejection failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleHariDraftQuestion = async () => {
    setBusy(true);
    setBanner(null);
    setVerificationAudit(null);
    try {
      const existingTopics = questions.slice(0, 30).map((q) => q.topicTag);
      const response = await authFetch('/api/hari/generate-question', {
        method: 'POST',
        body: JSON.stringify({
          paper: genPaper,
          subject: genSubject,
          difficultyStage: genStage,
          questionType: genType,
          focusTopic: genTopic,
          existingTopics,
        }),
      });
      const data = await parseApiResponse<{ question: Record<string, unknown> }>(
        response,
        'HARI generation failed.',
      );
      const q = data.question as {
        topicTag?: string;
        fingerprintSlug?: string;
        passageEn?: string;
        passageHi?: string;
        stemEn?: string;
        stemHi?: string;
        optionsEn?: string[];
        optionsHi?: string[];
        correctIndex?: number;
        explanationEn?: string;
        explanationHi?: string;
        sourceCitation?: string;
      };
      setDraftQ({
        questionId: makeSafeId(genPaper === 'GS' ? 'gs_hari' : 'csat_hari'),
        paper: genPaper,
        subject: genSubject,
        topicTag: q.topicTag || `${genSubject} Concept`,
        fingerprint: normalizeFingerprint(q.fingerprintSlug || q.topicTag || makeSafeId('fp')),
        difficultyStage: genStage,
        questionType: genType,
        passageEn: q.passageEn || '',
        passageHi: q.passageHi || '',
        stemEn: q.stemEn || '',
        stemHi: q.stemHi || '',
        optionsEn: [
          q.optionsEn?.[0] || '',
          q.optionsEn?.[1] || '',
          q.optionsEn?.[2] || '',
          q.optionsEn?.[3] || '',
        ],
        optionsHi: [
          q.optionsHi?.[0] || '',
          q.optionsHi?.[1] || '',
          q.optionsHi?.[2] || '',
          q.optionsHi?.[3] || '',
        ],
        correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
        explanationEn: q.explanationEn || '',
        explanationHi: q.explanationHi || '',
        sourceCitation: q.sourceCitation || 'Official UPSC Reference',
        status: 'draft',
      });
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to draft question via HARI.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRunVerificationAgents = async () => {
    if (!draftQ) return;
    setBusy(true);
    setBanner(null);
    try {
      const response = await authFetch('/api/hari/verify-question', {
        method: 'POST',
        body: JSON.stringify({
          stemEn: draftQ.stemEn,
          optionsEn: draftQ.optionsEn,
          correctIndex: draftQ.correctIndex,
          explanationEn: draftQ.explanationEn,
          sourceCitation: draftQ.sourceCitation,
          existingTopicTags: questions.map((q) => q.topicTag),
        }),
      });
      const data = await parseApiResponse<{
        audit: {
          factualVerification: string;
          distractorQuality: string;
          duplicationRisk: string;
          recommendedVerdict: string;
          reviewNotes: string;
        };
      }>(response, 'Verification failed.');
      setVerificationAudit(data.audit);
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Verification agents failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishDraftQuestion = async (status: QuestionStatus) => {
    if (!draftQ) return;
    const duplicate = questions.find(
      (q) =>
        q.questionId !== draftQ.questionId &&
        q.fingerprint === normalizeFingerprint(draftQ.fingerprint),
    );
    if (duplicate && status === 'approved') {
      setBanner({
        type: 'error',
        text: `Semantic duplicate detected against ${duplicate.questionId} (${duplicate.topicTag}). Adjust topic or fingerprint before approving.`,
      });
      return;
    }

    setBusy(true);
    setBanner(null);
    try {
      await adminSaveQuestion({
        adminUser: user,
        question: {
          ...draftQ,
          status,
        },
        isNew: true,
        changeSummary:
          status === 'approved'
            ? 'Human-reviewed and approved after HARI 09-20 verification'
            : 'Saved as draft for editorial review',
      });
      setDraftQ(null);
      setVerificationAudit(null);
      await loadData();
      setBanner({
        type: 'success',
        text:
          status === 'approved'
            ? 'Question approved and published to the live non-repeating bank.'
            : 'Question saved as draft.',
      });
    } catch (error) {
      setBanner({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to save question.',
      });
    } finally {
      setBusy(false);
    }
  };

  const pendingPayments = payments.filter((p) => p.status === 'pending_verification');
  const approvedGsCount = questions.filter((q) => q.paper === 'GS' && q.status === 'approved').length;
  const approvedCsatCount = questions.filter(
    (q) => q.paper === 'CSAT' && q.status === 'approved',
  ).length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Top KPI Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Administration & Quality Control · {user.email}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
            UPSC 2027 Admin Control Room
          </h1>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSeedCatalog}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Database className="w-4 h-4" />
          <span>
            {testPapers.length === 0
              ? 'Initialize 60-Test Schedule & Bilingual Bank'
              : 'Sync 60-Test Schedule & Seed Questions'}
          </span>
        </button>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-slate-200 dark:[&>*:nth-child(odd)]:border-slate-800 lg:[&>*:nth-child(odd)]:border-r-0">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pending Payment Reviews</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {pendingPayments.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {orders.length} total orders
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Registered Students</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {students.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {students.filter((s) => s.entitled).length} active entitlements
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Approved Question Bank</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {approvedGsCount} GS · {approvedCsatCount} CSAT
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {testPapers.length} test papers live
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Activation Codes Issued</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {activationCodes.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {activationCodes.filter((c) => c.status === 'redeemed').length} redeemed
          </p>
        </div>
      </section>

      {/* Segmented Navigation */}
      <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full sm:w-fit overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'payments', label: 'Payments & Activation' },
            { id: 'questions', label: 'Question Bank & HARI Studio' },
            { id: 'hari', label: 'HARI 37-Agent Registry' },
            { id: 'students', label: 'Students, Rankings & Audit' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
          }`}
        >
          {banner.text}
        </div>
      )}

      {issuedCodeBanner && (
        <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-3">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>Activation Email Dispatched to {issuedCodeBanner.email}</span>
            </p>
            <button
              type="button"
              onClick={() => setIssuedCodeBanner(null)}
              className="text-xs text-emerald-800 dark:text-emerald-300 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <p className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
            Code: {issuedCodeBanner.code}
          </p>
          <pre className="p-4 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap font-sans">
            {issuedCodeBanner.bodyText}
          </pre>
        </div>
      )}

      {loading ? (
        <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-500 dark:text-slate-400">
          Loading control room records...
        </div>
      ) : (
        <>
          {/* TAB 1: PAYMENTS & ACTIVATION CODES */}
          {tab === 'payments' && (
            <div className="space-y-8">
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  UPI Payment Verification Queue (Anupam Joshi PhonePe Account)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Verify each UTR against the bank/UPI settlement statement before approving and issuing a single-use code.
                </p>

                {payments.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                    No UPI payment submissions recorded yet.
                  </p>
                ) : (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 pr-4">Student</th>
                          <th className="py-2.5 pr-4">UTR / App</th>
                          <th className="py-2.5 pr-4">Amount</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5 text-right">Verification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {payments.map((p) => (
                          <tr
                            key={p.paymentId}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                          >
                            <td className="py-3.5 pr-4">
                              <p className="font-medium text-slate-900 dark:text-slate-100">
                                {p.payerName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {p.studentEmail}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4">
                              <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {p.utrNumber}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {p.upiApp} ·{' '}
                                {p.testNumber && p.paper
                                  ? `Test ${String(p.testNumber).padStart(2, '0')} (${p.paper})`
                                  : p.orderId}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                              ₹{p.amountInr.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3.5 pr-4 text-xs font-semibold">
                              <span
                                className={
                                  p.status === 'verified'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : p.status === 'rejected'
                                      ? 'text-red-700 dark:text-red-400'
                                      : 'text-amber-700 dark:text-amber-400'
                                }
                              >
                                {p.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                              {p.proofDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewProof(p)}
                                  className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                >
                                  View Proof
                                </button>
                              )}
                              {p.status === 'pending_verification' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleApprovePayment(p)}
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
                                  >
                                    Verify & Issue Code
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => setPreviewProof(p)}
                                    className="px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Issued Codes & Dispatched Emails */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>Hashed Activation Codes</span>
                  </h3>
                  <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {activationCodes.length === 0 ? (
                      <p className="text-slate-500 dark:text-slate-400 py-3">
                        No activation codes issued yet.
                      </p>
                    ) : (
                      activationCodes.map((c) => (
                        <div key={c.codeHash} className="py-3 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                              {c.codeMasked}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">{c.studentEmail}</p>
                          </div>
                          <span
                            className={`font-semibold ${
                              c.status === 'redeemed'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-blue-700 dark:text-blue-400'
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>Dispatched Activation Emails</span>
                  </h3>
                  <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {emails.length === 0 ? (
                      <p className="text-slate-500 dark:text-slate-400 py-3">
                        No emails dispatched yet.
                      </p>
                    ) : (
                      emails.map((em) => (
                        <div key={em.emailId} className="py-3 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {em.recipientEmail}
                            </p>
                            <p className="font-mono text-slate-600 dark:text-slate-300">
                              {em.activationCode}
                            </p>
                          </div>
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            {em.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* TAB 2: QUESTION BANK & HARI STUDIO */}
          {tab === 'questions' && (
            <div className="space-y-8">
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                      <span>HARI Question Engineering Studio (Human-in-the-Loop)</span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      Agents 01–20 draft bilingual UPSC questions and audit semantic duplication. No item enters a live test until you approve it.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Paper
                    </label>
                    <select
                      value={genPaper}
                      onChange={(e) => {
                        const p = e.target.value as PaperType;
                        setGenPaper(p);
                        setGenSubject(p === 'GS' ? 'Polity' : 'Comprehension');
                      }}
                      className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                    >
                      <option value="GS">GS Paper I</option>
                      <option value="CSAT">CSAT Paper II</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Subject / Section
                    </label>
                    <select
                      value={genSubject}
                      onChange={(e) => setGenSubject(e.target.value)}
                      className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                    >
                      {(genPaper === 'GS' ? GS_SYLLABUS : CSAT_SYLLABUS).map((s) => (
                        <option key={s.subject} value={s.subject}>
                          {s.subject}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Difficulty Stage
                    </label>
                    <select
                      value={genStage}
                      onChange={(e) => setGenStage(Number(e.target.value))}
                      className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                    >
                      <option value={1}>Stage 1 (Tests 01–10)</option>
                      <option value={2}>Stage 2 (Tests 11–20)</option>
                      <option value={3}>Stage 3 (Tests 21–30)</option>
                      <option value={4}>Stage 4 (Tests 31–40)</option>
                      <option value={5}>Stage 5 (Tests 41–50)</option>
                      <option value={6}>Stage 6 (Tests 51–60)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Question Type
                    </label>
                    <select
                      value={genType}
                      onChange={(e) => setGenType(e.target.value)}
                      className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                    >
                      <option value="Statement-based">Statement-based</option>
                      <option value="Conceptual">Conceptual</option>
                      <option value="Matching">Matching Pairs</option>
                      <option value="Chronology">Chronology</option>
                      <option value="Passage Inference">CSAT Passage</option>
                      <option value="Numeracy">CSAT Numeracy</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Focus Topic (Optional)
                    </label>
                    <input
                      type="text"
                      value={genTopic}
                      onChange={(e) => setGenTopic(e.target.value)}
                      placeholder="e.g. Article 356, RBI Repo"
                      className="w-full px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleHariDraftQuestion}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {busy ? 'HARI Agents Drafting...' : 'Draft Bilingual Question via HARI'}
                  </button>
                </div>

                {draftQ && (
                  <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Human Editorial Review · {draftQ.questionId}
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleRunVerificationAgents}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                        <span>Run Verification Agents (09–20)</span>
                      </button>
                    </div>

                    {verificationAudit && (
                      <div className="p-4 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                        <p className="font-semibold text-blue-900 dark:text-blue-400">
                          HARI Quality Verdict: {verificationAudit.recommendedVerdict}
                        </p>
                        <p>
                          <strong>Factual Check:</strong> {verificationAudit.factualVerification}
                        </p>
                        <p>
                          <strong>Distractor Quality:</strong> {verificationAudit.distractorQuality}
                        </p>
                        <p>
                          <strong>Duplication Risk:</strong> {verificationAudit.duplicationRisk}
                        </p>
                        <p>
                          <strong>Notes:</strong> {verificationAudit.reviewNotes}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Topic Tag
                        </label>
                        <input
                          type="text"
                          value={draftQ.topicTag}
                          onChange={(e) => setDraftQ({ ...draftQ, topicTag: e.target.value })}
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Semantic Fingerprint
                        </label>
                        <input
                          type="text"
                          value={draftQ.fingerprint}
                          onChange={(e) => setDraftQ({ ...draftQ, fingerprint: e.target.value })}
                          className="w-full px-3 py-2 text-base sm:text-xs font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Correct Option Index (0=A .. 3=D)
                        </label>
                        <select
                          value={draftQ.correctIndex}
                          onChange={(e) =>
                            setDraftQ({ ...draftQ, correctIndex: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        >
                          <option value={0}>Option A (0)</option>
                          <option value={1}>Option B (1)</option>
                          <option value={2}>Option C (2)</option>
                          <option value={3}>Option D (3)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Question Stem (English)
                        </label>
                        <textarea
                          rows={4}
                          value={draftQ.stemEn}
                          onChange={(e) => setDraftQ({ ...draftQ, stemEn: e.target.value })}
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Question Stem (हिन्दी)
                        </label>
                        <textarea
                          rows={4}
                          value={draftQ.stemHi}
                          onChange={(e) => setDraftQ({ ...draftQ, stemHi: e.target.value })}
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Explanation (English)
                        </label>
                        <textarea
                          rows={3}
                          value={draftQ.explanationEn}
                          onChange={(e) => setDraftQ({ ...draftQ, explanationEn: e.target.value })}
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Source Citation
                        </label>
                        <input
                          type="text"
                          value={draftQ.sourceCitation}
                          onChange={(e) =>
                            setDraftQ({ ...draftQ, sourceCitation: e.target.value })
                          }
                          className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePublishDraftQuestion('approved')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Publish to Live Bank</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePublishDraftQuestion('draft')}
                        className="px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Save as Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraftQ(null)}
                        className="px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* Verified Question Bank Table */}
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span>Question Bank Inventory ({questions.length} items)</span>
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-4">ID</th>
                        <th className="py-2.5 pr-4">Paper · Subject</th>
                        <th className="py-2.5 pr-4">Topic & Fingerprint</th>
                        <th className="py-2.5 pr-4">Stage</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      {questions.map((q) => (
                        <tr
                          key={q.questionId}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                        >
                          <td className="py-3 pr-4 font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {q.questionId}
                          </td>
                          <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                            {q.paper} · {q.subject}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {q.topicTag}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {q.fingerprint}
                            </p>
                          </td>
                          <td className="py-3 pr-4 font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                            Stage {q.difficultyStage}
                          </td>
                          <td className="py-3 text-right font-semibold">
                            <span
                              className={
                                q.status === 'approved'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {q.status} (v{q.version})
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* TAB 3: HARI + 37 SPECIALIST AGENTS */}
          {tab === 'hari' && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                  <span>HARI — Master Orchestrator & 37 Specialist Agents</span>
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  HARI coordinates question drafting, source citation checking, semantic duplication prevention, student assessment, and platform operations strictly under human administrative approval.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {HARI_AGENT_DIVISIONS.map((div) => (
                  <div
                    key={div.range}
                    className="border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 rounded-xl p-5 space-y-3"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {div.range}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {div.division}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {div.responsibilities}
                      </p>
                    </div>
                    <ul className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs text-slate-700 dark:text-slate-300 font-mono">
                      {div.agents.map((ag) => (
                        <li key={ag}>{ag}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 4: STUDENTS, RANKINGS & AUDIT LOGS */}
          {tab === 'students' && (
            <div className="space-y-8">
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                  <span>Registered Students ({students.length})</span>
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-4">Name</th>
                        <th className="py-2.5 pr-4">Email & Provider</th>
                        <th className="py-2.5 pr-4">Entitlement</th>
                        <th className="py-2.5 text-right">Code</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      {students.map((st) => (
                        <tr key={st.uid}>
                          <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                            {st.displayName}
                          </td>
                          <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                            {st.email} · {st.authProvider}
                          </td>
                          <td className="py-3 pr-4 font-semibold">
                            <span
                              className={
                                st.entitled
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }
                            >
                              {st.entitled ? '60 Tests Active' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-3 text-right font-mono text-slate-600 dark:text-slate-300">
                            {st.activationCodeMasked || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Cohort Rankings & Recent Test Scores
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2 pr-3">Candidate</th>
                          <th className="py-2 pr-3">Test</th>
                          <th className="py-2 text-right">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {results.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="py-4 text-slate-500 dark:text-slate-400">
                              No submitted examination attempts yet.
                            </td>
                          </tr>
                        ) : (
                          [...results]
                            .sort((a, b) => b.score - a.score)
                            .slice(0, 20)
                            .map((r) => (
                              <tr key={r.resultId}>
                                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                                  {r.studentName}
                                </td>
                                <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                                  Test {String(r.testNumber).padStart(2, '0')} · {r.paper}
                                </td>
                                <td className="py-2.5 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                                  {r.score} / 200
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Administrative Audit Log
                  </h3>
                  <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-80 overflow-y-auto">
                    {auditLogs.length === 0 ? (
                      <p className="text-slate-500 dark:text-slate-400 py-3">
                        No audit entries logged yet.
                      </p>
                    ) : (
                      auditLogs.map((log) => (
                        <div key={log.logId} className="py-2.5 space-y-0.5">
                          <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {log.action}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">{log.details}</p>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
        </>
      )}

      {/* Proof Inspection / Reject Adaptive Modal */}
      <AdaptiveModal
        open={Boolean(previewProof)}
        onClose={() => setPreviewProof(null)}
        disableClose={busy}
        title={previewProof ? `Payment Proof · UTR ${previewProof.utrNumber}` : 'Payment Proof'}
        subtitle={
          previewProof
            ? `Payer: ${previewProof.payerName} (${previewProof.studentEmail}) · ${previewProof.upiApp}`
            : undefined
        }
        maxWidthClass="sm:max-w-lg"
      >
        {previewProof && (
          <div className="space-y-4">
            {previewProof.proofDataUrl && (
              <img
                src={previewProof.proofDataUrl}
                alt={`Payment proof for UTR ${previewProof.utrNumber}`}
                className="w-full max-h-[42dvh] sm:max-h-72 object-contain border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
            )}
            {previewProof.status === 'pending_verification' && (
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Optional rejection reason if UTR does not match statement"
                  className="w-full px-3 py-2.5 text-base sm:text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                />
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRejectPayment(previewProof)}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-4 py-2 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject Payment</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      handleApprovePayment(previewProof);
                      setPreviewProof(null);
                    }}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verify & Issue Code</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </AdaptiveModal>
    </main>
  );
};
