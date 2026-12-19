import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, FileCheck2, Languages, ShieldCheck } from 'lucide-react';
import {
  CSAT_SYLLABUS,
  GS_SYLLABUS,
  PROGRAMME_FAQS,
  TEST_SERIES_STAGES,
} from '../data/syllabusAndSchedule';
import { INITIAL_VERIFIED_QUESTIONS } from '../data/seedQuestions';
import { type ExamLanguage } from '../types/upsc';
import { type AppView } from './TopBar';

interface PublicPortalProps {
  section: 'home' | 'syllabus';
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  hasActivePass: boolean;
}

export const PublicPortal: React.FC<PublicPortalProps> = ({
  section,
  onNavigate,
  isSignedIn,
  hasActivePass,
}) => {
  const [sampleLang, setSampleLang] = useState<ExamLanguage>('en');
  const [samplePaper, setSamplePaper] = useState<'GS' | 'CSAT'>('GS');
  const [sampleChoice, setSampleChoice] = useState<number | null>(null);
  const [showSampleExplanation, setShowSampleExplanation] = useState(false);

  const sampleQuestion =
    samplePaper === 'GS'
      ? INITIAL_VERIFIED_QUESTIONS[0]
      : INITIAL_VERIFIED_QUESTIONS.find((q) => q.paper === 'CSAT') ?? INITIAL_VERIFIED_QUESTIONS[0];

  const primaryActionLabel = hasActivePass
    ? 'Open Exam Dashboard'
    : isSignedIn
      ? 'Pay ₹199 & Start Mock Test'
      : 'Take a Mock Test — ₹199 Only';

  const handlePrimaryAction = () => {
    if (hasActivePass) {
      onNavigate('dashboard');
    } else {
      onNavigate('payment');
    }
  };

  if (section === 'syllabus') {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Header */}
        <section className="max-w-3xl">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400 tracking-wide">
            UPSC Prelims 2027 · Official Pattern & 60-Test Progression
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 text-balance">
            Syllabus Coverage, Paper Structure & 60-Test Progression
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Built directly on the published UPSC Civil Services Preliminary Examination format. Every test is a full-length 2-hour paper available in both English and Hindi, backed by our non-repeating question allocation engine.
          </p>
        </section>

        {/* Official Two-Paper Pattern */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Paper I — General Studies
              </h2>
              <span className="text-xs font-mono font-medium text-blue-700 dark:text-blue-400">
                Merit deciding
              </span>
            </div>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  100
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Questions</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  200
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Maximum marks</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  2 hrs
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Duration</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  1/3
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Negative marking</p>
              </div>
            </div>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Subject</th>
                    <th className="py-2.5 pr-4">Question Coverage</th>
                    <th className="py-2.5 text-right whitespace-nowrap">Weightage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {GS_SYLLABUS.map((item) => (
                    <tr key={item.subject} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {item.subject}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{item.coverage}</td>
                      <td className="py-3 text-right font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {item.weightageTarget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Paper II — CSAT
              </h2>
              <span className="text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
                Qualifying
              </span>
            </div>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  80
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Questions</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  200
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Maximum marks</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  2 hrs
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Duration</p>
              </div>
              <div>
                <p className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  33%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Qualifying mark</p>
              </div>
            </div>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Section</th>
                    <th className="py-2.5 pr-4">Question Coverage</th>
                    <th className="py-2.5 text-right whitespace-nowrap">Weightage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {CSAT_SYLLABUS.map((item) => (
                    <tr key={item.subject} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {item.subject}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{item.coverage}</td>
                      <td className="py-3 text-right font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {item.weightageTarget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 60-Test Progression Table */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                The 60-Test Programme Architecture
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Target question-bank architecture: 6,000 GS + 4,800 CSAT = 10,800 reviewed questions with semantic fingerprint tracking.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">Test Series</th>
                  <th className="py-3 pr-4">Preparation Stage</th>
                  <th className="py-3 pr-4">Difficulty</th>
                  <th className="py-3">Academic Objective</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {TEST_SERIES_STAGES.map((stage) => (
                  <tr key={stage.stage} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="py-4 pr-4 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap tabular-nums">
                      {stage.range}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {stage.preparationStage}
                    </td>
                    <td className="py-4 pr-4 text-blue-700 dark:text-blue-400 font-medium whitespace-nowrap">
                      {stage.difficulty}
                    </td>
                    <td className="py-4 text-slate-600 dark:text-slate-300">{stage.focusSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main>
      {/* 1. HERO SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                UPSC Civil Services Prelims 2027 · Independent Examination Centre
              </p>
              <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 leading-[1.12] tracking-tight text-balance">
                60 Full-Length Mock Tests Without a Single Repeated Question.
              </h1>
              <p className="mt-4 sm:mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Built strictly around the official UPSC Prelims two-paper format: 100 GS Paper I questions and 80 CSAT questions in a timed, bilingual examination interface backed by our semantic Unique Question Engine.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 dark:bg-blue-600 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{primaryActionLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('syllabus')}
                  className="px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center"
                >
                  View Syllabus & 60-Test Blueprint
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Bilingual English & हिन्दी</span>
              <span aria-hidden="true">·</span>
              <span>Server-Controlled 2-Hour Timer</span>
              <span aria-hidden="true">·</span>
              <span>Manual UPI Verification & Single-Use Code</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[250px] sm:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
              <img
                src="/src/assets/images/hero_upsc_study_1797019369237.jpg"
                alt="UPSC Civil Services aspirant study desk with constitutional reference volumes"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <p className="text-xs font-mono text-slate-300">
                  Prelims 2027 Examination Standard · GS Paper I + CSAT
                </p>
                <p className="mt-1 text-base font-medium text-white">
                  Every question passes factual verification, bilingual review, and semantic duplication checks before publication.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column KPI strip directly below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-slate-200 dark:[&>*:nth-child(odd)]:border-slate-800 lg:[&>*:nth-child(odd)]:border-r-0">
          <div className="p-4 sm:p-6">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              60
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              Full Mock Tests
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Progressive Stages 01–60
            </p>
          </div>
          <div className="p-4 sm:p-6">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              ₹199
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              Per Mock Test Only
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              No upfront lump-sum fee
            </p>
          </div>
          <div className="p-4 sm:p-6">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              2 Papers
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              GS Paper I + CSAT
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              100 GS Qs + 80 CSAT Qs per test
            </p>
          </div>
          <div className="p-4 sm:p-6">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              0
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              Intended Repeated Questions
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Per-student fingerprint tracking
            </p>
          </div>
        </div>
      </section>

      {/* 2. STUDENT JOURNEY & UNIQUE QUESTION ENGINE */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                End-to-End Student Enrolment Workflow
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance">
                Nine Structured Steps from Registration to Rank Analytics
              </h2>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Every mock test pass uses authenticated Google or Microsoft sign-in, PhonePe UPI verification for just ₹199, and a single-use SHA-256 hashed code before entering your live timed exam.
              </p>
              <div className="mt-8 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-slate-100 dark:bg-slate-800">
                <img
                  src="/src/assets/images/exam_centre_desk_1797019369928.jpg"
                  alt="Quiet academic reading hall for UPSC civil services aspirants"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {[
                {
                  num: '01',
                  title: 'Sign in with Google or Microsoft',
                  desc: 'Passwordless identity binding keeps your paid test passes, scores, and non-repeat question log tied to one account.',
                },
                {
                  num: '02',
                  title: 'Pick a Mock Test & Pay ₹199',
                  desc: 'Scan the PhonePe UPI QR (Anupam Joshi) for just ₹199 whenever you are ready to take a test, then submit your UTR.',
                },
                {
                  num: '03',
                  title: 'Manual Bank Verification & Code',
                  desc: 'Our administration verifies the ₹199 UTR and dispatches your single-use activation code bound to that mock test.',
                },
                {
                  num: '04',
                  title: 'Enter Test — Timer Runs Live',
                  desc: 'As soon as you enter the exam simulator, the 2-hour server-anchored countdown timer starts running immediately.',
                },
                {
                  num: '05',
                  title: 'Instant Answer on Wrong Attempts',
                  desc: 'After attempting any question, if your answer is wrong, the right option and full bilingual explanation appear immediately.',
                },
                {
                  num: '06',
                  title: 'Final Scorecard & Weak Topics',
                  desc: 'Instant negative-marking calculation (1/3 penalty), subject accuracy breakdown, and downloadable report.',
                },
              ].map((step) => (
                <div key={step.num} className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {step.num}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE BILINGUAL SAMPLE QUESTION PREVIEW */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Live Bilingual Examination Preview
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
                Experience UPSC-Standard Rigor in English & हिन्दी
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setSamplePaper('GS');
                    setSampleChoice(null);
                    setShowSampleExplanation(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    samplePaper === 'GS'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  GS Paper I
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSamplePaper('CSAT');
                    setSampleChoice(null);
                    setShowSampleExplanation(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    samplePaper === 'CSAT'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  CSAT Paper II
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSampleLang('en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    sampleLang === 'en'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setSampleLang('hi')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    sampleLang === 'hi'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {sampleQuestion.paper} Paper {sampleQuestion.paper === 'GS' ? 'I' : 'II'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{sampleQuestion.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{sampleQuestion.topicTag}</span>
              <span aria-hidden="true">·</span>
              <span>{sampleQuestion.questionType}</span>
            </div>

            {sampleQuestion.passageEn && (
              <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {sampleLang === 'en' ? sampleQuestion.passageEn : sampleQuestion.passageHi}
              </div>
            )}

            <p className="mt-5 text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
              {sampleLang === 'en' ? sampleQuestion.stemEn : sampleQuestion.stemHi}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(sampleLang === 'en' ? sampleQuestion.optionsEn : sampleQuestion.optionsHi).map(
                (opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  const isSelected = sampleChoice === idx;
                  const isCorrect = idx === sampleQuestion.correctIndex;
                  let borderClass =
                    'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-900';
                  if (showSampleExplanation) {
                    if (isCorrect) {
                      borderClass =
                        'border-emerald-600 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/50';
                    } else if (isSelected) {
                      borderClass =
                        'border-red-600 dark:border-red-500 bg-red-50/70 dark:bg-red-950/50';
                    }
                  } else if (isSelected) {
                    borderClass =
                      'border-blue-700 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-950/50';
                  }

                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => {
                        setSampleChoice(idx);
                        setShowSampleExplanation(true);
                      }}
                      className={`text-left p-4 border rounded-lg transition-colors flex items-start gap-3 cursor-pointer ${borderClass}`}
                    >
                      <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5 shrink-0">
                        ({letter})
                      </span>
                      <span className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                        {opt}
                      </span>
                    </button>
                  );
                },
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setSampleChoice(null);
                  setShowSampleExplanation(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap cursor-pointer"
              >
                {showSampleExplanation ? 'Reset Sample Question' : 'Click an Option to Check Answer'}
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Source: {sampleQuestion.sourceCitation}
              </span>
            </div>

            {showSampleExplanation && (
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                {sampleChoice !== null && sampleChoice !== sampleQuestion.correctIndex ? (
                  <p className="font-semibold text-red-700 dark:text-red-400">
                    Wrong Answer (You chose {['A', 'B', 'C', 'D'][sampleChoice]}) — Correct Answer is Option ({['A', 'B', 'C', 'D'][sampleQuestion.correctIndex]})
                  </p>
                ) : (
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Correct Answer: Option ({['A', 'B', 'C', 'D'][sampleQuestion.correctIndex]})
                  </p>
                )}
                <p>
                  {sampleLang === 'en' ? sampleQuestion.explanationEn : sampleQuestion.explanationHi}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. FACULTY / PROGRAMME DIRECTOR & PRICING */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 flex flex-col sm:flex-row gap-6 items-start">
            <img
              src="/src/assets/images/mentor_director_1797019368504.jpg"
              alt="Anupam Joshi — Programme Director, Sankalp UPSC 2027"
              referrerPolicy="no-referrer"
              className="w-36 h-36 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Programme Leadership
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                Anupam Joshi & Academic Editorial Board
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Every mock paper is overseen by our academic verification board supported by the HARI 37-agent research workflow. No draft enters a live examination until its constitutional references, NCERT/Economic Survey citations, bilingual Hindi translation, and distractor traps pass human review.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>Human-approved question bank</span>
                </div>
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>English & हिन्दी parity</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>Server-enforced 2h deadline</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  <span>Downloadable score reports</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-900 dark:bg-slate-950 border border-slate-800 text-white rounded-xl p-8">
            <div className="flex items-baseline justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <p className="text-xs font-medium text-blue-300">Pay-Per-Mock-Test Flexibility</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  UPSC 2027 Single Mock Test Pass
                </h2>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-3xl font-bold text-white tabular-nums">₹199</p>
                <p className="text-xs text-slate-400">Per mock test attempt</p>
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-200">
              {[
                'Pay only ₹199 each time you take a test',
                'Choose any GS Paper I or CSAT Paper II test',
                'Instant right answer & explanation when wrong',
                'Live 2-hour timer running as you enter',
                'Bilingual Hindi and English switching',
                'Fresh, non-repeating questions per student',
                'Subject-wise accuracy & weak-topic report',
                'Refresh-safe server-anchored exam state',
              ].map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="px-6 py-3 text-sm font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                {primaryActionLabel}
              </button>
              <span className="text-xs text-slate-400">
                UPI QR + Manual UTR Verification
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQS & CONTACT */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              Programme FAQs & Support
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Questions about the 60-test non-repeating allocation engine, UPI verification turnaround, or Hindi/English paper switching.
            </p>
            <div className="mt-6 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>Admissions & Verification Desk</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-xs">
                Programme Director: Anupam Joshi
              </p>
              <p className="text-slate-600 dark:text-slate-300 text-xs font-mono">
                diabeteseducation61@gmail.com
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {PROGRAMME_FAQS.map((faq) => (
              <div key={faq.q} className="py-5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {faq.q}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Sankalp UPSC 2027
            </span>
            <span className="mx-2">·</span>
            <span>Not affiliated with or endorsed by UPSC. Independent preparation programme.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('syllabus')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Syllabus
            </button>
            <button
              type="button"
              onClick={() => onNavigate('payment')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Payment Centre
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Exam Dashboard
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
};
