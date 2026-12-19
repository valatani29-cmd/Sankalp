import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Download,
  Lock,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  MOCK_TEST_FEE_INR,
  type BankQuestion,
  type EntitlementRecord,
  type ExamLanguage,
  type StudentProfile,
  type TestAttemptRecord,
  type TestPaperRecord,
  type TestPassRecord,
  type TestResultRecord,
} from '../types/upsc';
import { TEST_SERIES_STAGES } from '../data/syllabusAndSchedule';
import { authFetch, parseApiResponse } from '../lib/firebase';
import {
  fetchQuestionsByIds,
  startOrResumeMockAttempt,
  updateStudentLanguage,
} from '../services/firestoreService';
import { type AppView } from './TopBar';

interface StudentDashboardProps {
  student: StudentProfile | null;
  entitlement: EntitlementRecord | null;
  testPasses: TestPassRecord[];
  testPapers: TestPaperRecord[];
  results: TestResultRecord[];
  attempts: TestAttemptRecord[];
  seenCount: number;
  selectedResult: TestResultRecord | null;
  onSelectResult: (result: TestResultRecord | null) => void;
  onPayForPaper: (paper: TestPaperRecord) => void;
  onLaunchExam: (payload: { attempt: TestAttemptRecord; questions: BankQuestion[] }) => void;
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  entitlement,
  testPasses,
  testPapers,
  results,
  attempts,
  seenCount,
  selectedResult,
  onSelectResult,
  onPayForPaper,
  onLaunchExam,
  onRefresh,
  onNavigate,
}) => {
  const [stageFilter, setStageFilter] = useState<number | 'all'>('all');
  const [paperFilter, setPaperFilter] = useState<'ALL' | 'GS' | 'CSAT'>('ALL');
  const [examLang, setExamLang] = useState<ExamLanguage>(student?.preferredLang ?? 'en');
  const [launchingPaperId, setLaunchingPaperId] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);

  const [reviewQuestions, setReviewQuestions] = useState<BankQuestion[]>([]);
  const [reviewAttempt, setReviewAttempt] = useState<TestAttemptRecord | null>(null);
  const [loadingReview, setLoadingReview] = useState(false);

  const [hariAnalysis, setHariAnalysis] = useState<{
    attemptDiagnosis: string;
    revisionPriorities: string[];
    nextStageTarget: string;
  } | null>(null);
  const [loadingHari, setLoadingHari] = useState(false);
  const [hariError, setHariError] = useState<string | null>(null);

  const resultByAttemptMap = useMemo(() => {
    const map = new Map<string, TestResultRecord>();
    for (const r of results) {
      const key = `${r.testNumber}_${r.paper}`;
      if (!map.has(key)) {
        map.set(key, r);
      }
    }
    return map;
  }, [results]);

  const inProgressMap = useMemo(() => {
    const map = new Map<string, TestAttemptRecord>();
    for (const a of attempts) {
      if (a.status === 'in_progress') {
        map.set(a.paperId, a);
      }
    }
    return map;
  }, [attempts]);

  const activePassMap = useMemo(() => {
    const map = new Map<string, TestPassRecord>();
    for (const p of testPasses) {
      if (p.status === 'active' && !map.has(p.paperId)) {
        map.set(p.paperId, p);
      }
    }
    return map;
  }, [testPasses]);

  const activePassesCount = useMemo(
    () => testPasses.filter((p) => p.status === 'active').length,
    [testPasses],
  );

  const filteredPapers = useMemo(() => {
    return testPapers.filter((p) => {
      if (paperFilter !== 'ALL' && p.paper !== paperFilter) return false;
      if (stageFilter !== 'all') {
        const s = TEST_SERIES_STAGES.find((st) => st.stage === stageFilter);
        if (s && (p.testNumber < s.startTest || p.testNumber > s.endTest)) return false;
      }
      return true;
    });
  }, [paperFilter, stageFilter, testPapers]);

  const gsResults = results.filter((r) => r.paper === 'GS');
  const csatResults = results.filter((r) => r.paper === 'CSAT');
  const avgGs =
    gsResults.length > 0
      ? (gsResults.reduce((acc, r) => acc + r.score, 0) / gsResults.length).toFixed(1)
      : '—';
  const avgCsat =
    csatResults.length > 0
      ? (csatResults.reduce((acc, r) => acc + r.score, 0) / csatResults.length).toFixed(1)
      : '—';

  const handleStartTest = async (paper: TestPaperRecord) => {
    if (!student) return;
    setLaunchError(null);
    const ongoing = inProgressMap.get(paper.paperId);
    const activePass = activePassMap.get(paper.paperId);
    if (!ongoing && !activePass) {
      onPayForPaper(paper);
      return;
    }

    setLaunchingPaperId(paper.paperId);
    try {
      if (student.preferredLang !== examLang) {
        await updateStudentLanguage(student.uid, examLang);
      }
      const outcome = await startOrResumeMockAttempt({
        student,
        testPaper: paper,
        testPass: activePass,
        language: examLang,
      });
      if (outcome.autoExpiredResult) {
        await onRefresh();
        onSelectResult(outcome.autoExpiredResult);
        return;
      }
      onLaunchExam({
        attempt: outcome.attempt,
        questions: outcome.questions,
      });
    } catch (error) {
      setLaunchError(error instanceof Error ? error.message : 'Unable to start examination.');
    } finally {
      setLaunchingPaperId(null);
    }
  };

  const handleOpenReview = async (res: TestResultRecord) => {
    onSelectResult(res);
    setHariAnalysis(null);
    setHariError(null);
    setLoadingReview(true);
    try {
      const att = attempts.find((a) => a.attemptId === res.attemptId) ?? null;
      setReviewAttempt(att);
      if (att) {
        const qs = await fetchQuestionsByIds(att.allocatedQuestionIds);
        setReviewQuestions(qs);
      } else {
        setReviewQuestions([]);
      }
    } finally {
      setLoadingReview(false);
    }
  };

  const handleRunHariAnalysis = async (res: TestResultRecord) => {
    setLoadingHari(true);
    setHariError(null);
    try {
      const response = await authFetch('/api/hari/analyze-performance', {
        method: 'POST',
        body: JSON.stringify({
          paper: res.paper,
          testNumber: res.testNumber,
          score: res.score,
          maxMarks: res.maxMarks,
          correctCount: res.correctCount,
          incorrectCount: res.incorrectCount,
          unattemptedCount: res.unattemptedCount,
          subjectBreakdown: res.subjectBreakdown,
          weakTopics: res.weakTopics,
        }),
      });
      const data = await parseApiResponse<{
        analysis: {
          attemptDiagnosis: string;
          revisionPriorities: string[];
          nextStageTarget: string;
        };
      }>(response, 'Analysis unavailable.');
      setHariAnalysis(data.analysis);
    } catch (error) {
      setHariError(error instanceof Error ? error.message : 'Unable to run performance analysis.');
    } finally {
      setLoadingHari(false);
    }
  };

  const handleDownloadReport = (res: TestResultRecord) => {
    const lines = [
      'SANKALP UPSC 2027 — MOCK TEST PERFORMANCE REPORT',
      '================================================',
      `Candidate: ${res.studentName}`,
      `Examination: Mock Test ${String(res.testNumber).padStart(2, '0')} (${res.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'})`,
      `Score: ${res.score} / ${res.maxMarks}`,
      `Status: ${res.qualified ? 'Qualified / Target Met' : 'Needs Improvement'}`,
      `Correct: ${res.correctCount} | Incorrect: ${res.incorrectCount} | Unattempted: ${res.unattemptedCount}`,
      `Negative Marks Deducted: -${res.negativeMarks}`,
      `Accuracy: ${res.accuracyPct}% | Time Spent: ${Math.round(res.timeSpentSec / 60)} mins`,
      '',
      'SUBJECT-WISE BREAKDOWN:',
      ...Object.values(res.subjectBreakdown).map(
        (s) => `- ${s.subject}: ${s.accuracy}% (${s.correct}/${s.total} correct, ${s.marks} marks)`,
      ),
      '',
      `SUGGESTED REVISION TOPICS: ${res.weakTopics.join(', ') || 'None'}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UPSC2027_Test${String(res.testNumber).padStart(2, '0')}_${res.paper}_Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!student) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Student Examination Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Sign in with your Google or Microsoft account to access your 60 mock tests, attempt history, and analytics.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('payment')}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
          >
            Sign in / Enrol
          </button>
        </div>
      </main>
    );
  }

  const hasAnyAccess = activePassesCount > 0 || inProgressMap.size > 0 || entitlement?.status === 'active';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header & KPI Strip */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              {student.displayName} · {student.email}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
              UPSC 2027 Examination Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setExamLang('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  examLang === 'en'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                English Medium
              </button>
              <button
                type="button"
                onClick={() => setExamLang('hi')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  examLang === 'hi'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                हिन्दी माध्यम
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-slate-200 dark:[&>*:nth-child(odd)]:border-slate-800 lg:[&>*:nth-child(odd)]:border-r-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Test Passes</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {activePassesCount} Ready
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              ₹{MOCK_TEST_FEE_INR} per mock test attempt
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Unique Questions Seen</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {seenCount}
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
              0 repeated guaranteed
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Avg GS Paper I Score</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {avgGs}{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ 200</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {gsResults.length} GS attempts
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Avg CSAT Score</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {avgCsat}{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ 200</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              33% (66/200) qualifying
            </p>
          </div>
        </div>
      </section>

      {!hasAnyAccess && (
        <section className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                Pay ₹{MOCK_TEST_FEE_INR} Only Each Time You Take a Mock Test
              </h2>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                Pick any mock test below to pay ₹{MOCK_TEST_FEE_INR}, submit your UTR, and unlock 1 entry pass. As soon as you enter, the 2-hour timer begins and wrong answers show instant explanations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('payment')}
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-800 dark:bg-amber-700 rounded-lg hover:bg-amber-900 dark:hover:bg-amber-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Go to Payment Centre
          </button>
        </section>
      )}

      {launchError && (
        <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-900 dark:text-red-200">
          {launchError}
        </div>
      )}

      {/* DETAILED PERFORMANCE REPORT VIEW (when a result is selected) */}
      {selectedResult && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Mock Test Performance Report · Test {String(selectedResult.testNumber).padStart(2, '0')} (
                {selectedResult.paper})
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                Scorecard, Subject Analysis & Explanations
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleRunHariAnalysis(selectedResult)}
                disabled={loadingHari}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loadingHari ? 'Analyzing...' : 'HARI Revision Plan'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReport(selectedResult)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Report</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectResult(null)}
                className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Final Score</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {selectedResult.score} <span className="text-xs font-normal">/ 200</span>
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Correct</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {selectedResult.correctCount}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Incorrect</p>
              <p className="mt-1 font-mono text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                {selectedResult.incorrectCount}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Negative Penalty</p>
              <p className="mt-1 font-mono text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                −{selectedResult.negativeMarks}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {selectedResult.accuracyPct}%
              </p>
            </div>
          </div>

          {/* Subject-wise Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>Subject-Wise Accuracy Breakdown</span>
              </h3>
              <div className="space-y-3">
                {Object.values(selectedResult.subjectBreakdown).map((sub) => (
                  <div key={sub.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {sub.subject}
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                        {sub.accuracy}% · {sub.correct}/{sub.total} correct · {sub.marks} marks
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(2, sub.accuracy))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Suggested Revision Topics
              </h3>
              {selectedResult.weakTopics.length > 0 ? (
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {selectedResult.weakTopics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  100% accuracy achieved on all attempted topics in this session.
                </p>
              )}

              {hariError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-800 dark:text-red-200">
                  {hariError}
                </div>
              )}

              {hariAnalysis && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3 text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    HARI Assessment Agents (21–25) Diagnosis
                  </p>
                  <p className="leading-relaxed">{hariAnalysis.attemptDiagnosis}</p>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                      Revision Priorities:
                    </p>
                    <ul className="list-disc pl-4 space-y-1">
                      {hariAnalysis.revisionPriorities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="font-medium text-blue-800 dark:text-blue-400">
                    {hariAnalysis.nextStageTarget}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Question-by-Question Solution Review */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>Detailed Question-by-Question Solutions</span>
            </h3>
            {loadingReview ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Loading verified bilingual explanations...
              </p>
            ) : reviewQuestions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any test from Attempt History below to load its full question-by-question solution breakdown.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {reviewQuestions.map((q, idx) => {
                  const resp = reviewAttempt?.responses?.[q.questionId];
                  const selected = resp?.selectedIndex;
                  const isCorrect = selected === q.correctIndex;
                  const isSkipped = selected === null || selected === undefined;

                  return (
                    <div key={q.questionId} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          Q.{String(idx + 1).padStart(2, '0')} · {q.subject} · {q.topicTag}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isSkipped
                              ? 'text-slate-500 dark:text-slate-400'
                              : isCorrect
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {isSkipped ? (
                            'Unattempted'
                          ) : isCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Correct</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Incorrect</span>
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-pre-line">
                        {examLang === 'en' ? q.stemEn : q.stemHi}
                      </p>

                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        <p>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Correct Option ({['A', 'B', 'C', 'D'][q.correctIndex]}):
                          </span>{' '}
                          {(examLang === 'en' ? q.optionsEn : q.optionsHi)[q.correctIndex]}
                        </p>
                        {!isSkipped && !isCorrect && selected !== undefined && selected !== null && (
                          <p>
                            <span className="font-semibold text-red-700 dark:text-red-400">
                              Your Option ({['A', 'B', 'C', 'D'][selected]}):
                            </span>{' '}
                            {(examLang === 'en' ? q.optionsEn : q.optionsHi)[selected]}
                          </p>
                        )}
                      </div>

                      <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
                        <p>{examLang === 'en' ? q.explanationEn : q.explanationHi}</p>
                        <p className="text-slate-500 dark:text-slate-400 font-mono">
                          Source: {q.sourceCitation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ATTEMPT HISTORY */}
      {results.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Attempt History & Longitudinal Comparison
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Test</th>
                  <th className="py-2.5 pr-4">Paper</th>
                  <th className="py-2.5 pr-4 text-right">Score</th>
                  <th className="py-2.5 pr-4 text-right">Accuracy</th>
                  <th className="py-2.5 pr-4">Outcome</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {results.map((r) => (
                  <tr key={r.resultId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      Test {String(r.testNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {r.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {r.score} / 200
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                      {r.accuracyPct}%
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium">
                      <span
                        className={
                          r.qualified
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }
                      >
                        {r.paper === 'CSAT'
                          ? r.qualified
                            ? 'Qualified (≥33%)'
                            : 'Below 33%'
                          : r.qualified
                            ? 'Target Met'
                            : 'Review Weak Topics'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenReview(r)}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                      >
                        View Analytics & Solutions
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 60 MOCK TESTS CATALOG */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              60 Full-Length Mock Test Schedule
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Every test allocates fresh, non-repeating questions for your account across GS Paper I and CSAT Paper II.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['ALL', 'GS', 'CSAT'] as const).map((pf) => (
                <button
                  key={pf}
                  type="button"
                  onClick={() => setPaperFilter(pf)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    paperFilter === pf
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {pf === 'ALL' ? 'Both Papers' : pf === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}
                </button>
              ))}
            </div>

            <select
              value={stageFilter}
              onChange={(e) =>
                setStageFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="w-full sm:w-auto px-3 py-2 sm:py-1.5 text-base sm:text-xs font-medium bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
            >
              <option value="all">All Stages (01–60)</option>
              {TEST_SERIES_STAGES.map((st) => (
                <option key={st.stage} value={st.stage}>
                  {st.range} · {st.preparationStage}
                </option>
              ))}
            </select>
          </div>
        </div>

        {testPapers.length === 0 ? (
          <div className="p-8 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center text-sm text-slate-600 dark:text-slate-300">
            The 60-test schedule has not been published to Firestore yet. An administrator must initialize the catalog in the Admin Control Room.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">Test</th>
                  <th className="py-3 pr-4">Paper</th>
                  <th className="py-3 pr-4">Stage & Difficulty</th>
                  <th className="py-3 pr-4">Format</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredPapers.map((tp) => {
                  const completedResult = resultByAttemptMap.get(`${tp.testNumber}_${tp.paper}`);
                  const ongoing = inProgressMap.get(tp.paperId);
                  const activePass = activePassMap.get(tp.paperId);

                  return (
                    <tr key={tp.paperId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="py-3.5 pr-4 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap tabular-nums">
                        Test {String(tp.testNumber).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tp.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {tp.stageLabel}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span>{tp.difficultyLabel}</span>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {tp.totalQuestions} Qs · {tp.durationMinutes}m · ₹{MOCK_TEST_FEE_INR}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap space-x-2">
                        {ongoing ? (
                          <button
                            type="button"
                            disabled={launchingPaperId === tp.paperId}
                            onClick={() => handleStartTest(tp)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>
                              {launchingPaperId === tp.paperId ? 'Opening...' : 'Resume Exam (Timer Live)'}
                            </span>
                          </button>
                        ) : activePass ? (
                          <button
                            type="button"
                            disabled={launchingPaperId === tp.paperId}
                            onClick={() => handleStartTest(tp)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>
                              {launchingPaperId === tp.paperId ? 'Starting Timer...' : 'Enter Exam (Pass Ready)'}
                            </span>
                          </button>
                        ) : (
                          <>
                            {completedResult && (
                              <button
                                type="button"
                                onClick={() => handleOpenReview(completedResult)}
                                className="px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
                              >
                                {completedResult.score}/200 · Review
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onPayForPaper(tp)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
                            >
                              <Lock className="w-3 h-3" />
                              <span>
                                {completedResult
                                  ? `Retake — ₹${MOCK_TEST_FEE_INR}`
                                  : `Pay ₹${MOCK_TEST_FEE_INR} & Attempt`}
                              </span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
