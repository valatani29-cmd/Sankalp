export interface SyllabusTopic {
  subject: string;
  coverage: string;
  weightageTarget: string;
}

export const GS_SYLLABUS: SyllabusTopic[] = [
  {
    subject: 'Current Affairs',
    coverage: 'National and international events of significance, policy briefings, treaties, and indices',
    weightageTarget: '18–22 questions / test',
  },
  {
    subject: 'History',
    coverage: 'Ancient, Medieval, Modern Indian History, Art & Culture, and the Freedom Movement',
    weightageTarget: '14–16 questions / test',
  },
  {
    subject: 'Geography',
    coverage: 'Indian and World Physical, Social, and Economic Geography, rivers, monsoons, and mapping',
    weightageTarget: '12–15 questions / test',
  },
  {
    subject: 'Polity',
    coverage: 'Constitution of India, Parliament, Judiciary, Federalism, Panchayati Raj, and Governance',
    weightageTarget: '15–18 questions / test',
  },
  {
    subject: 'Economy',
    coverage: 'Sustainable development, inclusion, fiscal policy, RBI monetary tools, poverty, and schemes',
    weightageTarget: '13–16 questions / test',
  },
  {
    subject: 'Environment',
    coverage: 'Ecology, biodiversity conservation, protected areas, climate treaties, and EIA',
    weightageTarget: '12–15 questions / test',
  },
  {
    subject: 'General Science',
    coverage: 'Physics, Chemistry, Biology, Space missions, Biotechnology, and emerging Defence tech',
    weightageTarget: '10–12 questions / test',
  },
];

export const CSAT_SYLLABUS: SyllabusTopic[] = [
  {
    subject: 'Comprehension',
    coverage: 'Passage-based logical inference, corollary, and central assumption reasoning',
    weightageTarget: '26–28 questions / test',
  },
  {
    subject: 'Logical Reasoning',
    coverage: 'Arguments, conclusions, syllogisms, statements, and hidden assumptions',
    weightageTarget: '10–12 questions / test',
  },
  {
    subject: 'Analytical Ability',
    coverage: 'Sequences, arrangements, visual patterns, and structured deductions',
    weightageTarget: '10–12 questions / test',
  },
  {
    subject: 'Decision Making',
    coverage: 'Administrative situational judgment and ethical trade-off evaluation',
    weightageTarget: '4–6 questions / test',
  },
  {
    subject: 'General Mental Ability',
    coverage: 'Clock, calendar, blood relations, direction sense, and coding aptitude',
    weightageTarget: '8–10 questions / test',
  },
  {
    subject: 'Numeracy',
    coverage: 'Class X mathematics: number system, permutations, probability, ratios, and percentages',
    weightageTarget: '12–14 questions / test',
  },
  {
    subject: 'Data Interpretation',
    coverage: 'Comparative tables, multi-series charts, bar graphs, and growth sufficiency',
    weightageTarget: '6–8 questions / test',
  },
];

export interface TestSeriesStage {
  stage: number;
  range: string;
  startTest: number;
  endTest: number;
  preparationStage: string;
  difficulty: string;
  focusSummary: string;
}

export const TEST_SERIES_STAGES: TestSeriesStage[] = [
  {
    stage: 1,
    range: 'Tests 01–10',
    startTest: 1,
    endTest: 10,
    preparationStage: 'Foundation assessment',
    difficulty: 'UPSC standard',
    focusSummary: 'Core NCERT & Constitutional fundamentals with baseline pacing calibration.',
  },
  {
    stage: 2,
    range: 'Tests 11–20',
    startTest: 11,
    endTest: 20,
    preparationStage: 'Concept strengthening',
    difficulty: 'Moderate–Hard',
    focusSummary: 'Inter-disciplinary links across Polity, Economy, and Environment.',
  },
  {
    stage: 3,
    range: 'Tests 21–30',
    startTest: 21,
    endTest: 30,
    preparationStage: 'Advanced preparation',
    difficulty: 'Hard',
    focusSummary: 'Multi-statement analytical reasoning and Current Affairs synthesis.',
  },
  {
    stage: 4,
    range: 'Tests 31–40',
    startTest: 31,
    endTest: 40,
    preparationStage: 'Intensive practice',
    difficulty: 'Very Hard',
    focusSummary: 'Nuanced exceptions, treaty provisions, and high-precision CSAT passages.',
  },
  {
    stage: 5,
    range: 'Tests 41–50',
    startTest: 41,
    endTest: 50,
    preparationStage: 'Elimination mastery',
    difficulty: 'UPSC-level traps',
    focusSummary: 'How-many-pairs patterns, assertion traps, and negative-marking discipline.',
  },
  {
    stage: 6,
    range: 'Tests 51–60',
    startTest: 51,
    endTest: 60,
    preparationStage: 'Final examination simulation',
    difficulty: 'Real-exam standard',
    focusSummary: 'Full-dress Prelims 2027 simulation matching morning GS and afternoon CSAT.',
  },
];

export interface AgentDivision {
  range: string;
  division: string;
  responsibilities: string;
  agents: string[];
}

export const HARI_AGENT_DIVISIONS: AgentDivision[] = [
  {
    range: 'Agents 01–08',
    division: 'Question Creation',
    responsibilities:
      'GS, CSAT, current affairs, conceptual questions, statement questions, matching, chronology, and case-based items.',
    agents: [
      '01 GS Core Drafter',
      '02 CSAT Passage Architect',
      '03 Current Affairs Synthesizer',
      '04 Conceptual Depth Writer',
      '05 Multi-Statement Setter',
      '06 Pair-Matching Specialist',
      '07 Historical Chronology Setter',
      '08 Case & Decision Framer',
    ],
  },
  {
    range: 'Agents 09–14',
    division: 'Research & Verification',
    responsibilities:
      'Official sources, fact checking, constitutional verification, data verification, citations, and answer validation.',
    agents: [
      '09 Official Gazette Checker',
      '10 Factual Cross-Verifier',
      '11 Constitutional Article Auditor',
      '12 Economic Survey & RBI Auditor',
      '13 Citation Attributor',
      '14 Answer Key Validator',
    ],
  },
  {
    range: 'Agents 15–20',
    division: 'Exam Quality',
    responsibilities:
      'UPSC difficulty calibration, distractors, elimination traps, semantic duplication detection, syllabus mapping, and bilingual review.',
    agents: [
      '15 UPSC Rigor Calibrator',
      '16 Distractor Balance Reviewer',
      '17 Elimination Trap Designer',
      '18 Semantic Fingerprint Guard',
      '19 Syllabus Matrix Mapper',
      '20 English-Hindi Bilingual Reviewer',
    ],
  },
  {
    range: 'Agents 21–25',
    division: 'Student Assessment',
    responsibilities:
      'GS/CSAT scoring, negative marking precision, weak-area detection, longitudinal trends, and personalised revision reports.',
    agents: [
      '21 GS Merit Evaluator',
      '22 CSAT 33% Qualifier',
      '23 Weak-Topic Diagnostician',
      '24 Longitudinal Trend Analyst',
      '25 Revision Plan Author',
    ],
  },
  {
    range: 'Agents 26–31',
    division: 'Platform Operations',
    responsibilities:
      'Registration, OAuth identity binding, UPI payment review queue, hashed email activation codes, entitlements, and exam timer security.',
    agents: [
      '26 Student Onboarding Guard',
      '27 OAuth Identity Binder',
      '28 UTR Payment Queue Manager',
      '29 Activation Code Dispatcher',
      '30 60-Test Entitlement Enforcer',
      '31 Exam Deadline & Integrity Monitor',
    ],
  },
  {
    range: 'Agents 32–37',
    division: 'Administration & Infrastructure',
    responsibilities:
      'Admin audit reports, database integrity, API security, rate-limiting, deployment checks, and continuous monitoring.',
    agents: [
      '32 Admin Cohort Reporter',
      '33 Schema & Index Steward',
      '34 Server API Gatekeeper',
      '35 Cybersecurity & Rules Auditor',
      '36 Cloud Release Coordinator',
      '37 Backup & Continuity Monitor',
    ],
  },
];

export const PROGRAMME_FAQS = [
  {
    q: 'How does the ₹199 pay-per-mock-test pass work?',
    a: 'Instead of paying a large one-time bundle fee, you pay only ₹199 each time you want to take a mock test (GS Paper I or CSAT Paper II). After UTR verification, you redeem a single-use code that unlocks 1 test pass. The pass is consumed only when you enter the test.',
  },
  {
    q: 'Do I get the right answer and explanation if I get a question wrong?',
    a: 'Yes. Immediately after you attempt a question inside the exam simulator, if your chosen answer is wrong, the portal reveals the correct option along with a full bilingual explanation (English & Hindi) and source citation so you learn from every mistake right away.',
  },
  {
    q: 'When does the 2-hour examination timer start?',
    a: 'The 2-hour countdown timer begins running the moment you enter the mock test and stays anchored to the server timestamp. It keeps running continuously and survives browser refreshes without resetting.',
  },
  {
    q: 'How does the Unique Question Engine guarantee zero repeated questions?',
    a: 'Every verified question carries a unique Question ID, semantic topic tag, and canonical concept fingerprint. Whenever you launch a new test, the allocation engine checks all questions and concept fingerprints you have previously attempted and exclusively allocates unseen items.',
  },
  {
    q: 'Why is payment verified manually after scanning the PhonePe UPI QR?',
    a: 'A screenshot alone is never proof of settled funds. Our team reconciles your 12-digit UTR/reference number directly against the receiving Anupam Joshi UPI bank statement before generating your single-use hashed activation code.',
  },
  {
    q: 'Is this programme affiliated with UPSC?',
    a: 'No. Sankalp UPSC 2027 is an independent examination preparation programme built around the published UPSC Prelims format. Always verify the official 2027 UPSC notification when released.',
  },
];

export function getStageForTestNumber(testNumber: number): TestSeriesStage {
  return (
    TEST_SERIES_STAGES.find((s) => testNumber >= s.startTest && testNumber <= s.endTest) ??
    TEST_SERIES_STAGES[0]
  );
}

export function build60TestCatalogBlueprint(): Array<{
  paperId: string;
  testNumber: number;
  paper: 'GS' | 'CSAT';
  title: string;
  stageLabel: string;
  difficultyLabel: string;
  totalQuestions: number;
  durationMinutes: number;
  maxMarks: number;
}> {
  const items: Array<{
    paperId: string;
    testNumber: number;
    paper: 'GS' | 'CSAT';
    title: string;
    stageLabel: string;
    difficultyLabel: string;
    totalQuestions: number;
    durationMinutes: number;
    maxMarks: number;
  }> = [];

  for (let n = 1; n <= 60; n++) {
    const stage = getStageForTestNumber(n);
    const padded = String(n).padStart(2, '0');
    items.push({
      paperId: `mock_${padded}_gs`,
      testNumber: n,
      paper: 'GS',
      title: `Mock Test ${padded} — General Studies Paper I`,
      stageLabel: stage.preparationStage,
      difficultyLabel: stage.difficulty,
      totalQuestions: 100,
      durationMinutes: 120,
      maxMarks: 200,
    });
    items.push({
      paperId: `mock_${padded}_csat`,
      testNumber: n,
      paper: 'CSAT',
      title: `Mock Test ${padded} — CSAT Paper II`,
      stageLabel: stage.preparationStage,
      difficultyLabel: stage.difficulty,
      totalQuestions: 80,
      durationMinutes: 120,
      maxMarks: 200,
    });
  }
  return items;
}
