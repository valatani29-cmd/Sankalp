import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  KeyRound,
  Mail,
  QrCode,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import {
  MOCK_TEST_FEE_INR,
  UPI_BENEFICIARY_NAME,
  UPI_QR_IMAGE_PATH,
  VALIDATION_LIMITS,
  type EmailDispatchRecord,
  type PaymentRecord,
  type ProgrammeOrder,
  type StudentProfile,
  type TestPaperRecord,
  type TestPassRecord,
} from '../types/upsc';
import { compressImageToDataUrl } from '../utils/crypto';
import {
  createMockTestOrder,
  redeemActivationCode,
  submitUpiPaymentProof,
} from '../services/firestoreService';
import { type AppView } from './TopBar';

interface AuthAndPaymentCentreProps {
  student: StudentProfile | null;
  testPapers: TestPaperRecord[];
  testPasses: TestPassRecord[];
  selectedPaper: TestPaperRecord | null;
  onSelectPaper: (paper: TestPaperRecord | null) => void;
  orders: ProgrammeOrder[];
  payments: PaymentRecord[];
  emails: EmailDispatchRecord[];
  onSignInGoogle: () => Promise<void>;
  onSignInMicrosoft: () => Promise<void>;
  authError: string | null;
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

export const AuthAndPaymentCentre: React.FC<AuthAndPaymentCentreProps> = ({
  student,
  testPapers,
  testPasses,
  selectedPaper,
  onSelectPaper,
  orders,
  payments,
  emails,
  onSignInGoogle,
  onSignInMicrosoft,
  authError,
  onRefresh,
  onNavigate,
}) => {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [utrNumber, setUtrNumber] = useState('');
  const [upiApp, setUpiApp] = useState<PaymentRecord['upiApp']>('PhonePe');
  const [payerName, setPayerName] = useState(student?.displayName ?? '');
  const [proofDataUrl, setProofDataUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string | null>(null);

  const [activationInput, setActivationInput] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPaper && testPapers.length > 0) {
      onSelectPaper(testPapers[0]);
    }
  }, [onSelectPaper, selectedPaper, testPapers]);

  useEffect(() => {
    if (student?.displayName && !payerName) {
      setPayerName(student.displayName);
    }
  }, [payerName, student?.displayName]);

  const activePaper = selectedPaper ?? testPapers[0] ?? null;

  const activePasses = useMemo(
    () => testPasses.filter((p) => p.status === 'active'),
    [testPasses],
  );

  const activePassForSelected = useMemo(
    () => (activePaper ? activePasses.find((p) => p.paperId === activePaper.paperId) ?? null : null),
    [activePaper, activePasses],
  );

  const latestOrderForPaper = useMemo(
    () =>
      activePaper
        ? orders.find(
            (o) =>
              o.paperId === activePaper.paperId &&
              o.amountInr === MOCK_TEST_FEE_INR &&
              (o.status === 'created' || o.status === 'payment_submitted' || o.status === 'rejected'),
          ) ?? null
        : null,
    [activePaper, orders],
  );

  const latestPayment = payments[0] ?? null;
  const latestEmail = emails[0] ?? null;

  const formatPaperName = (paper: TestPaperRecord) =>
    `Test ${String(paper.testNumber).padStart(2, '0')} — ${
      paper.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'
    } (${paper.stageLabel})`;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setProofDataUrl(compressed);
      setProofFileName(file.name.slice(0, 140));
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to process payment screenshot.',
      });
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !activePaper) {
      setFeedback({ type: 'error', text: 'Select a mock test paper before submitting payment.' });
      return;
    }

    const cleanUtr = utrNumber.trim().toUpperCase();
    if (
      cleanUtr.length < VALIDATION_LIMITS.UTR_MIN ||
      cleanUtr.length > VALIDATION_LIMITS.UTR_MAX ||
      !VALIDATION_LIMITS.UTR_PATTERN.test(cleanUtr)
    ) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid alphanumeric UTR / UPI reference number (6–48 characters).',
      });
      return;
    }
    if (!payerName.trim()) {
      setFeedback({ type: 'error', text: 'Enter the payer account holder name.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      let targetOrder = latestOrderForPaper;
      if (!targetOrder || targetOrder.status === 'verified' || targetOrder.status === 'payment_submitted') {
        targetOrder = await createMockTestOrder(student, activePaper);
      }
      await submitUpiPaymentProof({
        order: targetOrder,
        utrNumber: cleanUtr,
        upiApp,
        payerName: payerName.trim(),
        proofDataUrl,
        proofFileName,
      });
      setUtrNumber('');
      setProofDataUrl(null);
      setProofFileName(null);
      await onRefresh();
      setFeedback({
        type: 'success',
        text: `₹${MOCK_TEST_FEE_INR} UTR reference submitted for ${formatPaperName(activePaper)}. Once verified, redeem the single-use code below to unlock your test pass.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Payment submission failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const code = activationInput.trim().toUpperCase();
    if (code.length < 8) {
      setFeedback({ type: 'error', text: 'Enter your complete activation code (e.g. UPSC27-XXXX-XXXX-XXXX).' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const unlockedPass = await redeemActivationCode({
        uid: student.uid,
        email: student.email,
        rawCode: code,
      });
      setActivationInput('');
      await onRefresh();
      setFeedback({
        type: 'success',
        text: `Pass unlocked for Test ${String(unlockedPass.testNumber).padStart(2, '0')} (${unlockedPass.paper})! Go to the Exam Dashboard when ready — the 2-hour timer begins as soon as you enter.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Activation code verification failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  if (!student) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Student Sign In & Mock Test Pass
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
            Sign in to Pay ₹{MOCK_TEST_FEE_INR} & Attempt Any Mock Test
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Pay only ₹{MOCK_TEST_FEE_INR} per mock test attempt — no large upfront bundle required. Every pass is bound securely to your verified Google or Microsoft account.
          </p>

          {authError && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-200">
              {authError}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <button
              type="button"
              onClick={onSignInGoogle}
              className="px-5 py-3.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors flex items-center justify-center gap-3 cursor-pointer"
            >
              <span>Continue with Google</span>
            </button>
            <button
              type="button"
              onClick={onSignInMicrosoft}
              className="px-5 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-3 cursor-pointer"
            >
              <span>Continue with Microsoft</span>
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <p>Fee: ₹{MOCK_TEST_FEE_INR} per mock test · Instant answer & explanation when wrong</p>
            <p>Timer starts automatically the moment you enter the test</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Top Status Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Signed in as {student.displayName} · {student.email}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            Pay ₹{MOCK_TEST_FEE_INR} Per Mock Test & Unlock Pass
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {activePasses.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {activePasses.length} Unused {activePasses.length === 1 ? 'Pass' : 'Passes'} Ready
              </span>
            </span>
          ) : (
            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
              Pay ₹{MOCK_TEST_FEE_INR} to unlock your next attempt
            </span>
          )}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap cursor-pointer"
          >
            Open Exam Dashboard
          </button>
        </div>
      </section>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Select Target Mock Test */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="mock-paper-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Choose Mock Test for This ₹{MOCK_TEST_FEE_INR} Pass
            </label>
            {testPapers.length === 0 ? (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                The mock test catalog has not been initialized yet. An administrator must publish the test schedule in Admin Control Room.
              </p>
            ) : (
              <select
                id="mock-paper-select"
                value={activePaper?.paperId ?? ''}
                onChange={(e) => {
                  const found = testPapers.find((tp) => tp.paperId === e.target.value) ?? null;
                  onSelectPaper(found);
                }}
                className="w-full max-w-2xl px-3.5 py-2.5 text-base sm:text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
              >
                {testPapers.map((tp) => (
                  <option key={tp.paperId} value={tp.paperId}>
                    {formatPaperName(tp)} — ₹{MOCK_TEST_FEE_INR}
                  </option>
                ))}
              </select>
            )}
          </div>

          {activePassForSelected && (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 whitespace-nowrap cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Pass Ready — Go Start Test</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: UPI QR CODE & INSTRUCTIONS */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Scan & Pay ₹{MOCK_TEST_FEE_INR}
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
              PhonePe UPI
            </span>
          </div>

          <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-white flex flex-col items-center">
            <img
              src={UPI_QR_IMAGE_PATH}
              alt={`PhonePe UPI QR Code for ${UPI_BENEFICIARY_NAME}`}
              className="w-full max-w-[300px] h-auto rounded-lg object-contain"
            />
            <div className="mt-3 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Payee: {UPI_BENEFICIARY_NAME}
              </p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">
                Amount: ₹{MOCK_TEST_FEE_INR} (Single Mock Test Pass)
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
            <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Important Payment Verification Note</span>
            </p>
            <p>
              Pay ₹{MOCK_TEST_FEE_INR} for each mock test you attempt. Submit your 12-digit UTR / UPI reference number after payment. Once verified against the receiving {UPI_BENEFICIARY_NAME} UPI account, your single-use activation code unlocks 1 entry pass for the selected test.
            </p>
          </div>
        </section>

        {/* RIGHT: UTR SUBMISSION + ACTIVATION REDEMPTION */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Submit Payment Reference (UTR) — ₹{MOCK_TEST_FEE_INR}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {activePaper
                ? `Target test: ${formatPaperName(activePaper)}`
                : 'Select a test paper above to generate your ₹199 order.'}
            </p>

            {latestPayment && (
              <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    Latest Submission: UTR {latestPayment.utrNumber} (₹{latestPayment.amountInr})
                  </span>
                  <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                    {latestPayment.status.replace('_', ' ')}
                  </span>
                </div>
                {latestPayment.adminRemarks && (
                  <p className="text-slate-600 dark:text-slate-300">
                    Admin Note: {latestPayment.adminRemarks}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmitPayment} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    UTR / UPI Reference Number
                  </label>
                  <input
                    type="text"
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. 434512987654"
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    UPI App Used
                  </label>
                  <select
                    value={upiApp}
                    onChange={(e) => setUpiApp(e.target.value as PaymentRecord['upiApp'])}
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                  >
                    <option value="PhonePe">PhonePe</option>
                    <option value="Google Pay">Google Pay</option>
                    <option value="Paytm">Paytm</option>
                    <option value="BHIM">BHIM</option>
                    <option value="Other UPI">Other UPI</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Payer Account Holder Name
                </label>
                <input
                  type="text"
                  required
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  placeholder="Name as shown on your UPI bank account"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Payment Screenshot (Optional supporting record)
                </label>
                <label className="flex items-center justify-between gap-4 px-4 py-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 cursor-pointer bg-slate-50/50 dark:bg-slate-800/40">
                  <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {proofFileName ? `Attached: ${proofFileName}` : 'Upload PNG or JPG payment receipt'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Select file</span>
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {proofDataUrl && (
                  <img
                    src={proofDataUrl}
                    alt="Uploaded UPI proof preview"
                    className="mt-3 max-h-40 rounded-lg border border-slate-200 dark:border-slate-700 object-contain"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={busy || !activePaper}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {busy ? 'Submitting...' : `Submit ₹${MOCK_TEST_FEE_INR} Payment Proof`}
              </button>
            </form>
          </section>

          {latestEmail && (
            <section className="bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-semibold text-sm">
                  <Mail className="w-4 h-4" />
                  <span>Latest Pass Code Dispatched to {latestEmail.recipientEmail}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(latestEmail.activationCode);
                    setActivationInput(latestEmail.activationCode);
                    setCopiedCode(latestEmail.activationCode);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedCode === latestEmail.activationCode ? 'Copied & Filled' : 'Copy Code'}</span>
                </button>
              </div>
              <pre className="mt-3 p-4 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                {latestEmail.bodyText}
              </pre>
            </section>
          )}

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Redeem Your Single Mock Test Code
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Enter the single-use activation code issued for your ₹{MOCK_TEST_FEE_INR} payment to unlock 1 mock test pass.
            </p>

            <form onSubmit={handleRedeemCode} className="mt-5 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={activationInput}
                onChange={(e) => setActivationInput(e.target.value.toUpperCase())}
                placeholder="UPSC27-XXXX-XXXX-XXXX"
                className="flex-1 px-4 py-2.5 text-base sm:text-sm font-mono uppercase bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] sm:min-h-0 px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {busy ? 'Unlocking...' : 'Redeem & Unlock Pass'}
              </button>
            </form>

            {activePasses.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Your Ready-to-Use Test Passes ({activePasses.length})
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {activePasses.map((p) => (
                    <div key={p.passId} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        Test {String(p.testNumber).padStart(2, '0')} — {p.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('dashboard')}
                        className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        Go Start Test →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};
