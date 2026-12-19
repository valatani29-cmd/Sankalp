import type { Timestamp } from 'firebase/firestore';

export type AuthProviderType = 'google' | 'microsoft';
export type ExamLanguage = 'en' | 'hi';
export type PaperType = 'GS' | 'CSAT';
export type OrderStatus = 'created' | 'payment_submitted' | 'verified' | 'rejected';
export type PaymentStatus = 'pending_verification' | 'verified' | 'rejected';
export type ActivationStatus = 'issued' | 'redeemed' | 'revoked';
export type QuestionStatus = 'draft' | 'approved' | 'retired';
export type AttemptStatus = 'in_progress' | 'submitted' | 'expired';

export type TestPassStatus = 'active' | 'consumed' | 'revoked';

export const MOCK_TEST_FEE_INR = 199;
export const PROGRAMME_FEE_INR = MOCK_TEST_FEE_INR;
export const PROGRAMME_CODE = 'UPSC_2027_SINGLE_MOCK' as const;
export const LEGACY_PROGRAMME_CODE = 'UPSC_2027_60_MOCKS' as const;
export const ADMIN_EMAIL = 'diabeteseducation61@gmail.com';
export const UPI_BENEFICIARY_NAME = 'ANUPAM JOSHI';
export const UPI_QR_IMAGE_PATH = '/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.30_e5bffd44.jpeg';

export const VALIDATION_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  NAME_MAX: 120,
  UTR_MIN: 6,
  UTR_MAX: 48,
  UTR_PATTERN: /^[a-zA-Z0-9\-]+$/,
  PROOF_DATA_URL_MAX: 240000,
  REMARKS_MAX: 500,
} as const;

export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  authProvider: AuthProviderType;
  preferredLang: ExamLanguage;
  entitled: boolean;
  entitlementId?: string | null;
  activationCodeMasked?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProgrammeOrder {
  orderId: string;
  studentUid: string;
  studentEmail: string;
  studentName: string;
  programmeCode: typeof PROGRAMME_CODE | typeof LEGACY_PROGRAMME_CODE;
  amountInr: number;
  paperId?: string | null;
  testNumber?: number | null;
  paper?: PaperType | null;
  status: OrderStatus;
  rejectionReason?: string | null;
  verifiedBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRecord {
  paymentId: string;
  orderId: string;
  studentUid: string;
  studentEmail: string;
  utrNumber: string;
  upiApp: 'PhonePe' | 'Google Pay' | 'Paytm' | 'BHIM' | 'Other UPI';
  payerName: string;
  amountInr: number;
  paperId?: string | null;
  testNumber?: number | null;
  paper?: PaperType | null;
  proofDataUrl?: string | null;
  proofFileName?: string | null;
  status: PaymentStatus;
  adminRemarks?: string | null;
  verifiedBy?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ActivationCodeRecord {
  codeHash: string;
  codeMasked: string;
  orderId: string;
  studentUid: string;
  studentEmail: string;
  paperId?: string | null;
  testNumber?: number | null;
  paper?: PaperType | null;
  status: ActivationStatus;
  issuedBy: string;
  redeemedAt?: Timestamp | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TestPassRecord {
  passId: string;
  studentUid: string;
  studentEmail: string;
  orderId: string;
  codeHash: string;
  paperId: string;
  testNumber: number;
  paper: PaperType;
  amountInr: number;
  status: TestPassStatus;
  usedAttemptId?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EntitlementRecord {
  uid: string;
  orderId: string;
  codeHash: string;
  totalTests: number;
  gsTestsUnlocked: number;
  csatTestsUnlocked: number;
  status: 'active' | 'suspended';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EmailDispatchRecord {
  emailId: string;
  studentUid: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  bodyText: string;
  activationCode: string;
  orderId: string;
  status: 'dispatched';
  sentBy: string;
  createdAt?: Timestamp;
}

export interface BankQuestion {
  questionId: string;
  paper: PaperType;
  subject: string;
  topicTag: string;
  fingerprint: string;
  difficultyStage: number;
  questionType: string;
  stemEn: string;
  stemHi: string;
  passageEn?: string | null;
  passageHi?: string | null;
  optionsEn: string[];
  optionsHi: string[];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
  sourceCitation: string;
  status: QuestionStatus;
  version: number;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TestPaperRecord {
  paperId: string;
  testNumber: number;
  paper: PaperType;
  title: string;
  stageLabel: string;
  difficultyLabel: string;
  totalQuestions: number;
  durationMinutes: number;
  maxMarks: number;
  status: 'published' | 'draft';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface QuestionResponseEntry {
  selectedIndex: number | null;
  markedForReview: boolean;
  timeSpentSec: number;
}

export interface TestAttemptRecord {
  attemptId: string;
  studentUid: string;
  paperId: string;
  passId?: string | null;
  testNumber: number;
  paper: PaperType;
  language: ExamLanguage;
  allocatedQuestionIds: string[];
  responses: Record<string, QuestionResponseEntry>;
  durationSeconds: number;
  status: AttemptStatus;
  startedAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SeenQuestionBatchRecord {
  batchId: string;
  studentUid: string;
  testNumber: number;
  paper: PaperType;
  questionIds: string[];
  fingerprints: string[];
  createdAt?: Timestamp;
}

export interface SubjectBreakdownStat {
  subject: string;
  correct: number;
  incorrect: number;
  unattempted: number;
  total: number;
  accuracy: number;
  marks: number;
}

export interface TestResultRecord {
  resultId: string;
  attemptId: string;
  studentUid: string;
  studentName: string;
  testNumber: number;
  paper: PaperType;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  negativeMarks: number;
  accuracyPct: number;
  qualified: boolean;
  subjectBreakdown: Record<string, SubjectBreakdownStat>;
  weakTopics: string[];
  timeSpentSec: number;
  submittedAt?: Timestamp;
}

export interface AuditLogRecord {
  logId: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt?: Timestamp;
}
