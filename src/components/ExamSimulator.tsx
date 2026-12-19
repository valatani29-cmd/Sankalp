import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Languages,
  LayoutGrid,
  Moon,
  RotateCcw,
  Send,
  Sun,
  XCircle,
} from 'lucide-react';
import {
  type BankQuestion,
  type ExamLanguage,
  type QuestionResponseEntry,
  type StudentProfile,
  type TestAttemptRecord,
  type TestResultRecord,
} from '../types/upsc';
import { saveAttemptProgress, submitTestAttempt } from '../services/firestoreService';
import { AdaptiveModal } from './AdaptiveModal';

interface ExamSimulatorProps {
  student: StudentProfile;
  attempt: TestAttemptRecord;
  questions: BankQuestion[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSubmitted: (result: TestResultRecord) => void;
  onExitToDashboard: () => void;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export const ExamSimulator: React.FC<ExamSimulatorProps> = ({
  student,
  attempt,
  questions,
  theme,
  onToggleTheme,
  onSubmitted,
  onExitToDashboard,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [language, setLanguage] = useState<ExamLanguage>(attempt.language || 'en');
  const [responses, setResponses] = useState<Record<string, QuestionResponseEntry>>(
    attempt.responses || {},
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const mountFallbackRef = useRef(Date.now());
  const startedMs = useMemo(
    () => attempt.startedAt?.toMillis?.() ?? mountFallbackRef.current,
    [attempt.startedAt],
  );
  const deadlineMs = startedMs + attempt.durationSeconds * 1000;

  const [remainingSec, setRemainingSec] = useState<number>(() =>
    Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000)),
  );

  const responsesRef = useRef(responses);
  responsesRef.current = responses;
  const languageRef = useRef(language);
  languageRef.current = language;
  const dirtyRef = useRef(false);
  const autoSubmittedRef = useRef(false);

  const currentQuestion = questions[currentIndex] ?? questions[0];

  const handleFinalSubmit = useCallback(
    async (isExpired = false) => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const result = await submitTestAttempt({
          student,
          attempt,
          questions,
          responses: responsesRef.current,
          language: languageRef.current,
          isExpired,
        });
        onSubmitted(result);
      } catch (error) {
        setSaveNote(error instanceof Error ? error.message : 'Submission error. Please retry.');
        setSubmitting(false);
      }
    },
    [attempt, onSubmitted, questions, student, submitting],
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      const rem = Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
      setRemainingSec(rem);

      if (currentQuestion) {
        setResponses((prev) => {
          const existing = prev[currentQuestion.questionId] ?? {
            selectedIndex: null,
            markedForReview: false,
            timeSpentSec: 0,
          };
          return {
            ...prev,
            [currentQuestion.questionId]: {
              ...existing,
              timeSpentSec: existing.timeSpentSec + 1,
            },
          };
        });
      }

      if (rem <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        handleFinalSubmit(true);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentQuestion, deadlineMs, handleFinalSubmit]);

  useEffect(() => {
    const syncTimer = window.setInterval(() => {
      if (!dirtyRef.current || submitting) return;
      dirtyRef.current = false;
      saveAttemptProgress({
        attemptId: attempt.attemptId,
        responses: responsesRef.current,
        language: languageRef.current,
      }).catch(() => {
        dirtyRef.current = true;
      });
    }, 25000);
    return () => window.clearInterval(syncTimer);
  }, [attempt.attemptId, submitting]);

  const persistCheckpoint = async (
    nextResponses: Record<string, QuestionResponseEntry>,
    nextLang: ExamLanguage = language,
  ) => {
    dirtyRef.current = false;
    try {
      await saveAttemptProgress({
        attemptId: attempt.attemptId,
        responses: nextResponses,
        language: nextLang,
      });
      setSaveNote('Saved');
      window.setTimeout(() => setSaveNote(null), 1500);
    } catch {
      dirtyRef.current = true;
    }
  };

  const selectOption = (optIdx: number) => {
    if (!currentQuestion) return;
    const existing = responsesRef.current[currentQuestion.questionId];
    // Lock option once attempted so instant answer reveal remains fair
    if (existing?.selectedIndex !== null && existing?.selectedIndex !== undefined) {
      return;
    }
    const curr = existing ?? {
      selectedIndex: null,
      markedForReview: false,
      timeSpentSec: 0,
    };
    const next: Record<string, QuestionResponseEntry> = {
      ...responsesRef.current,
      [currentQuestion.questionId]: {
        ...curr,
        selectedIndex: optIdx,
      },
    };
    responsesRef.current = next;
    setResponses(next);
    dirtyRef.current = true;
    void persistCheckpoint(next);
  };

  const handleSaveAndNext = async () => {
    await persistCheckpoint(responsesRef.current);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleClearResponse = async () => {
    if (!currentQuestion) return;
    const existing = responsesRef.current[currentQuestion.questionId];
    if (existing?.selectedIndex !== null && existing?.selectedIndex !== undefined) {
      return;
    }
    const next = {
      ...responsesRef.current,
      [currentQuestion.questionId]: {
        ...(existing ?? { timeSpentSec: 0 }),
        selectedIndex: null,
        markedForReview: false,
      },
    };
    setResponses(next);
    await persistCheckpoint(next);
  };

  const handleMarkForReview = async () => {
    if (!currentQuestion) return;
    const curr = responsesRef.current[currentQuestion.questionId] ?? {
      selectedIndex: null,
      markedForReview: false,
      timeSpentSec: 0,
    };
    const next = {
      ...responsesRef.current,
      [currentQuestion.questionId]: {
        ...curr,
        markedForReview: !curr.markedForReview,
      },
    };
    setResponses(next);
    await persistCheckpoint(next);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleLanguageSwitch = async (nextLang: ExamLanguage) => {
    setLanguage(nextLang);
    await persistCheckpoint(responsesRef.current, nextLang);
  };

  const counts = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let incorrect = 0;
    let marked = 0;
    let answeredAndMarked = 0;
    let unvisitedOrUnanswered = 0;

    for (const q of questions) {
      const r = responses[q.questionId];
      const hasAns = r?.selectedIndex !== null && r?.selectedIndex !== undefined;
      const isMarked = Boolean(r?.markedForReview);
      if (hasAns) {
        if (r.selectedIndex === q.correctIndex) correct += 1;
        else incorrect += 1;
      }
      if (hasAns && isMarked) answeredAndMarked += 1;
      else if (hasAns) answered += 1;
      else if (isMarked) marked += 1;
      else unvisitedOrUnanswered += 1;
    }

    return { answered, correct, incorrect, marked, answeredAndMarked, unvisitedOrUnanswered };
  }, [questions, responses]);

  if (!currentQuestion) {
    return (
      <div className="max-w-xl mx-auto my-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          No questions loaded for this examination session.
        </p>
        <button
          type="button"
          onClick={onExitToDashboard}
          className="mt-4 px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const activeEntry = responses[currentQuestion.questionId];
  const isUrgent = remainingSec <= 600;

  const renderPaletteContent = (closeAfterPick: boolean) => (
    <div className="space-y-5">
      {!closeAfterPick && (
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Question Navigation Palette
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Jump directly to any question. All responses remain saved across browser refresh.
          </p>
        </div>
      )}

      {/* Dual-coded Legend (Symbol + Count + Text) */}
      <div className="grid grid-cols-2 gap-2.5 text-xs border-y border-slate-100 dark:border-slate-800 py-3.5">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-emerald-700 text-white font-mono text-[11px] flex items-center justify-center shrink-0">
            ✓
          </span>
          <span className="text-slate-700 dark:text-slate-300 tabular-nums">
            Correct ({counts.correct})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-red-600 text-white font-mono text-[11px] flex items-center justify-center shrink-0">
            ✗
          </span>
          <span className="text-slate-700 dark:text-slate-300 tabular-nums">
            Wrong ({counts.incorrect})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-amber-600 text-white font-mono text-[11px] flex items-center justify-center shrink-0">
            ★
          </span>
          <span className="text-slate-700 dark:text-slate-300 tabular-nums">
            Review ({counts.marked})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[11px] flex items-center justify-center shrink-0">
            —
          </span>
          <span className="text-slate-700 dark:text-slate-300 tabular-nums">
            Blank ({counts.unvisitedOrUnanswered})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-[42dvh] lg:max-h-[340px] overflow-y-auto pr-1">
        {questions.map((q, idx) => {
          const r = responses[q.questionId];
          const hasAns = r?.selectedIndex !== null && r?.selectedIndex !== undefined;
          const isCorrect = hasAns && r.selectedIndex === q.correctIndex;
          const isMarked = Boolean(r?.markedForReview);
          const isCurrent = idx === currentIndex;

          let style =
            'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700';
          let badge = '';
          if (hasAns) {
            style = isCorrect
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : 'bg-red-600 border-red-600 text-white';
            badge = isMarked ? '★' : isCorrect ? '✓' : '✗';
          } else if (isMarked) {
            style = 'bg-amber-600 border-amber-600 text-white';
            badge = '★';
          }

          return (
            <button
              key={q.questionId}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                if (closeAfterPick) setPaletteOpen(false);
              }}
              className={`h-11 sm:h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums flex items-center justify-center gap-0.5 cursor-pointer ${style} ${
                isCurrent
                  ? 'ring-2 ring-offset-1 dark:ring-offset-slate-900 ring-blue-700 dark:ring-blue-400'
                  : ''
              }`}
            >
              <span>{idx + 1}</span>
              {badge && <span className="text-[10px]">{badge}</span>}
            </button>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <button
          type="button"
          onClick={() => {
            if (closeAfterPick) setPaletteOpen(false);
            onExitToDashboard();
          }}
          className="hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 cursor-pointer py-1"
        >
          Pause & Return Later
        </button>
        <span className="font-mono tabular-nums">
          {counts.answered + counts.answeredAndMarked}/{questions.length} answered
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh pb-[env(safe-area-inset-bottom)] bg-slate-100 dark:bg-slate-950 flex flex-col transition-colors duration-200">
      {/* Exam Header */}
      <header className="bg-slate-900 dark:bg-slate-900 text-white border-b border-slate-800 pt-[env(safe-area-inset-top)] px-3.5 sm:px-6 sticky top-0 z-30">
        <div className="min-h-14 sm:min-h-16 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-semibold truncate">
              Test {String(attempt.testNumber).padStart(2, '0')} ·{' '}
              {attempt.paper === 'GS' ? 'GS Paper I' : 'CSAT Paper II'}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              {student.displayName} · {questions.length} Qs
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {saveNote && (
              <span className="text-xs text-emerald-400 hidden sm:inline">{saveNote}</span>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <div className="flex items-center gap-0.5 p-0.5 bg-slate-800 rounded-lg border border-slate-700">
              <Languages className="w-3.5 h-3.5 text-slate-400 ml-1.5 hidden sm:inline" />
              <button
                type="button"
                onClick={() => handleLanguageSwitch('en')}
                className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md cursor-pointer ${
                  language === 'en' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('hi')}
                className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md cursor-pointer ${
                  language === 'hi' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <div
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border font-mono text-xs sm:text-sm font-semibold tabular-nums ${
                isUrgent
                  ? 'bg-red-950 border-red-600 text-red-200'
                  : 'bg-slate-800 border-slate-700 text-white'
              }`}
              title="Server-anchored countdown timer running since test entry"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isUrgent ? 'bg-red-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline text-[11px] font-sans font-medium text-slate-300">
                Time Left
              </span>
              <span>{formatClock(remainingSec)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Submit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Question Canvas */}
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between min-h-0 lg:min-h-[560px]">
          <div>
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  Q.{String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(questions.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-blue-700 dark:text-blue-400">
                  {currentQuestion.subject}
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden sm:inline">{currentQuestion.questionType}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {attempt.paper === 'GS' ? '+2.0 / −0.67' : '+2.5 / −0.83'}
                </span>
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  <span>
                    {counts.answered + counts.answeredAndMarked}/{questions.length}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              {currentQuestion.passageEn && (
                <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {language === 'en'
                    ? currentQuestion.passageEn
                    : currentQuestion.passageHi || currentQuestion.passageEn}
                </div>
              )}

              <p className="text-[15px] sm:text-[17px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                {language === 'en' ? currentQuestion.stemEn : currentQuestion.stemHi}
              </p>

              <div className="space-y-2.5 sm:space-y-3">
                {(language === 'en' ? currentQuestion.optionsEn : currentQuestion.optionsHi).map(
                  (opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    const hasAttempted =
                      activeEntry?.selectedIndex !== null &&
                      activeEntry?.selectedIndex !== undefined;
                    const isSelected = activeEntry?.selectedIndex === idx;
                    const isRightOption = idx === currentQuestion.correctIndex;

                    let cardClass =
                      'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-900 cursor-pointer';
                    let badgeClass =
                      'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300';

                    if (hasAttempted) {
                      if (isRightOption) {
                        cardClass =
                          'border-emerald-600 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/50 cursor-default';
                        badgeClass = 'border-emerald-600 bg-emerald-600 text-white';
                      } else if (isSelected) {
                        cardClass =
                          'border-red-600 dark:border-red-500 bg-red-50/80 dark:bg-red-950/50 cursor-default';
                        badgeClass = 'border-red-600 bg-red-600 text-white';
                      } else {
                        cardClass =
                          'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 opacity-75 cursor-default';
                      }
                    } else if (isSelected) {
                      cardClass =
                        'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 cursor-pointer';
                      badgeClass =
                        'border-blue-700 dark:border-blue-500 bg-blue-700 dark:bg-blue-600 text-white';
                    }

                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={hasAttempted}
                        onClick={() => selectOption(idx)}
                        className={`w-full min-h-[48px] text-left p-3.5 sm:p-4 border rounded-lg transition-colors flex items-start gap-3 ${cardClass}`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border flex items-center justify-center font-mono text-xs font-semibold shrink-0 mt-0.5 ${badgeClass}`}
                        >
                          {letter}
                        </span>
                        <span className="flex-1 text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 leading-relaxed">
                          {opt}
                        </span>
                        {hasAttempted && isRightOption && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {hasAttempted && isSelected && !isRightOption && (
                          <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  },
                )}
              </div>

              {/* Instant Answer & Explanation Feedback after attempting */}
              {activeEntry?.selectedIndex !== null &&
                activeEntry?.selectedIndex !== undefined &&
                (() => {
                  const isCorrect = activeEntry.selectedIndex === currentQuestion.correctIndex;
                  const correctLetter = ['A', 'B', 'C', 'D'][currentQuestion.correctIndex];
                  const correctOptionText = (
                    language === 'en' ? currentQuestion.optionsEn : currentQuestion.optionsHi
                  )[currentQuestion.correctIndex];
                  const chosenLetter = ['A', 'B', 'C', 'D'][activeEntry.selectedIndex];

                  return (
                    <div
                      className={`p-4 sm:p-5 rounded-xl border space-y-2.5 ${
                        isCorrect
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
                          : 'bg-red-50/80 dark:bg-red-950/40 border-red-300 dark:border-red-700'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1 min-w-0">
                          <p
                            className={`text-sm font-bold ${
                              isCorrect
                                ? 'text-emerald-900 dark:text-emerald-200'
                                : 'text-red-900 dark:text-red-200'
                            }`}
                          >
                            {isCorrect
                              ? language === 'en'
                                ? `Correct! Option (${correctLetter}) is right.`
                                : `सही उत्तर! विकल्प (${correctLetter}) सही है।`
                              : language === 'en'
                                ? `Wrong Answer (You chose ${chosenLetter}) — Correct Answer is Option (${correctLetter})`
                                : `गलत उत्तर (आपने ${chosenLetter} चुना) — सही उत्तर विकल्प (${correctLetter}) है`}
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-emerald-900 dark:text-emerald-300">
                            {language === 'en' ? 'Correct Answer:' : 'सही उत्तर:'} ({correctLetter}){' '}
                            {correctOptionText}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-black/10 dark:border-white/10 space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {language === 'en' ? 'Explanation:' : 'व्याख्या:'}
                        </p>
                        <p>
                          {language === 'en'
                            ? currentQuestion.explanationEn
                            : currentQuestion.explanationHi}
                        </p>
                        <p className="text-xs font-mono text-slate-600 dark:text-slate-400 pt-1">
                          Source: {currentQuestion.sourceCitation}
                        </p>
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>

          {/* Action Bar */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="min-h-[42px] sm:min-h-0 px-3 sm:px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={
                  activeEntry?.selectedIndex !== null && activeEntry?.selectedIndex !== undefined
                }
                onClick={handleClearResponse}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                title={
                  activeEntry?.selectedIndex !== null && activeEntry?.selectedIndex !== undefined
                    ? 'Answer locked after attempt'
                    : 'Clear response'
                }
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {activeEntry?.selectedIndex !== null && activeEntry?.selectedIndex !== undefined
                    ? 'Locked'
                    : 'Clear'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleMarkForReview}
                className={`min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 text-xs font-semibold border rounded-lg cursor-pointer ${
                  activeEntry?.markedForReview
                    ? 'bg-amber-600 border-amber-600 text-white'
                    : 'bg-white dark:bg-slate-800 border-amber-400 dark:border-amber-600 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50'
                }`}
              >
                <Flag className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {activeEntry?.markedForReview ? 'Marked' : 'Review'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSaveAndNext}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{currentIndex === questions.length - 1 ? 'Save Response' : 'Save & Next'}</span>
            </button>
          </div>
        </section>

        {/* Desktop Right Question Navigation Palette */}
        <aside className="hidden lg:block lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          {renderPaletteContent(false)}
        </aside>
      </div>

      {/* Mobile Question Palette Adaptive Modal */}
      <AdaptiveModal
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        title="Question Navigation Palette"
        subtitle="Tap any number to jump straight to that question."
        maxWidthClass="sm:max-w-lg"
      >
        {renderPaletteContent(true)}
      </AdaptiveModal>

      {/* Submit Confirmation Adaptive Modal */}
      <AdaptiveModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        disableClose={submitting}
        title="Submit Examination for Evaluation?"
        subtitle="Once submitted, answers cannot be altered and your official UPSC Prelims scorecard will be generated."
        maxWidthClass="sm:max-w-md"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-center">
            <div>
              <p className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {counts.correct}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Correct</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-red-700 dark:text-red-400 tabular-nums">
                {counts.incorrect}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Wrong</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                {counts.unvisitedOrUnanswered}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Unattempted</p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmOpen(false)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Resume Exam
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleFinalSubmit(false)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Evaluating...' : 'Confirm & Submit'}
            </button>
          </div>
        </div>
      </AdaptiveModal>
    </div>
  );
};
