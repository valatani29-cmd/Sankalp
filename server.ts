import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createHttpServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAIL = 'diabeteseducation61@gmail.com';

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });
const adminAuth = getAuth(adminApp);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }
  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Firebase token verification error:', error);
    res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
};

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user?.email_verified || req.user.email !== ADMIN_EMAIL) {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
};

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Sankalp UPSC 2027' });
});

const HYDROGEN_COOLDOWN_MS = 5 * 60 * 1000;
let hydrogenDegradedUntil = 0;

function extractApiError(error: unknown): { status: number; message: string } {
  const errName = error instanceof Error ? error.name : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'AI request failed.');
  let status = 500;
  let message = rawMessage;

  const errorObj = error as { status?: number; code?: number };
  if (typeof errorObj?.status === 'number') status = errorObj.status;
  else if (typeof errorObj?.code === 'number') status = errorObj.code;

  const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed.error?.code) status = parsed.error.code;
      if (parsed.error?.message) message = parsed.error.message;
    } catch {
      // keep raw message
    }
  }

  if (
    status === 503 ||
    status === 504 ||
    status === 502 ||
    errName === 'TimeoutError' ||
    errName === 'AbortError' ||
    /high demand|UNAVAILABLE|overloaded|timed? ?out|abort|ECONNRESET|ETIMEDOUT|fetch failed/i.test(
      message,
    )
  ) {
    return {
      status: 503,
      message:
        'HARI AI engine is temporarily busy due to high demand. Please retry in a few seconds.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(message)) {
    return {
      status: 429,
      message: 'API rate limit reached temporarily. Please wait a moment and try again.',
    };
  }
  if (status === 403 || status === 400 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
    return {
      status,
      message: 'Gemini API key permission or configuration issue. Please check Settings > Secrets.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message };
}

function isRetryableError(error: unknown): boolean {
  const { status } = extractApiError(error);
  return status === 503 || status === 502 || status === 504 || status === 429 || status === 500;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseModelJson<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    const emptyErr = new Error('Empty structured response from AI model.') as Error & { status?: number };
    emptyErr.status = 502;
    throw emptyErr;
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        // fall through
      }
    }
    const parseErr = new Error('Malformed structured response from AI model.') as Error & { status?: number };
    parseErr.status = 502;
    throw parseErr;
  }
}

async function generateJsonWithRetry<T>(
  params: Omit<Parameters<typeof ai.models.generateContent>[0], 'model'>,
): Promise<T> {
  const useHydrogenFirst = Date.now() >= hydrogenDegradedUntil;
  const attempts: Array<{
    model: string;
    timeoutMs: number;
    delayMs: number;
    isHydrogen?: boolean;
  }> = useHydrogenFirst
    ? [
        { model: 'gemini-4-hydrogen', timeoutMs: 12000, delayMs: 0, isHydrogen: true },
        { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, delayMs: 900 },
      ]
    : [
        { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, delayMs: 900 },
      ];

  let lastError: unknown;
  for (const step of attempts) {
    if (step.delayMs > 0) {
      await sleep(step.delayMs);
    }
    try {
      const response = await ai.models.generateContent({
        model: step.model,
        ...params,
        config: {
          ...params.config,
          abortSignal: AbortSignal.timeout(step.timeoutMs),
        },
      });
      return parseModelJson<T>(response.text);
    } catch (err) {
      lastError = err;
      if (step.isHydrogen && isRetryableError(err)) {
        hydrogenDegradedUntil = Date.now() + HYDROGEN_COOLDOWN_MS;
      }
      if (!isRetryableError(err)) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.post('/api/hari/generate-question', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { paper, subject, difficultyStage, questionType, focusTopic, existingTopics } = req.body as {
      paper?: 'GS' | 'CSAT';
      subject?: string;
      difficultyStage?: number;
      questionType?: string;
      focusTopic?: string;
      existingTopics?: string[];
    };

    const safePaper = paper === 'CSAT' ? 'CSAT' : 'GS';
    const safeSubject = typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 80) : 'Polity';
    const safeStage = typeof difficultyStage === 'number' && difficultyStage >= 1 && difficultyStage <= 6 ? difficultyStage : 3;
    const safeType = typeof questionType === 'string' && questionType.trim() ? questionType.trim().slice(0, 60) : 'Statement-based';
    const safeTopic = typeof focusTopic === 'string' ? focusTopic.trim().slice(0, 140) : '';
    const avoidList = Array.isArray(existingTopics) ? existingTopics.slice(0, 25).join('; ') : '';

    const stageDescriptors: Record<number, string> = {
      1: 'Foundation assessment (UPSC standard conceptual clarity)',
      2: 'Concept strengthening (Moderate-Hard multi-statement elimination)',
      3: 'Advanced preparation (Hard analytical application)',
      4: 'Intensive practice (Very Hard nuanced exceptions and pairs)',
      5: 'Elimination mastery (UPSC-level traps: How many of the above statements)',
      6: 'Final examination simulation (Real UPSC Prelims exam standard)',
    };

    const prompt = [
      `You are HARI, Master Orchestrator coordinating Specialist Agents 01-20 for UPSC Civil Services Prelims 2027.`,
      `Draft ONE original, non-repeating ${safePaper === 'GS' ? 'General Studies Paper I' : 'CSAT Paper II'} multiple-choice question in BOTH English and authentic Hindi (Devanagari).`,
      `Subject/Section: ${safeSubject}`,
      `Question Format: ${safeType}`,
      `Difficulty Stage ${safeStage}/6: ${stageDescriptors[safeStage]}`,
      safeTopic ? `Specific Focus Topic: ${safeTopic}` : '',
      avoidList ? `Avoid repeating concepts from these existing bank topics: ${avoidList}` : '',
      `Requirements:`,
      `- Strictly 4 options in English and 4 corresponding options in Hindi.`,
      `- UPSC Prelims authenticity (statement-pair / assertion / constitutional / analytical rigor; no trivial coaching fluff).`,
      `- Provide clear explanation covering why the correct option is right AND why the remaining options are incorrect.`,
      `- Cite an authoritative source (e.g., Constitution of India, NCERT Class XI/XII, Economic Survey, PIB, RBI Annual Report, IPCC, or Standard CSAT Reasoning).`,
      `- Return a concise semantic topicTag and a canonical lowercase semantic fingerprint slug (e.g., "polity-money-bill-art110-rajya-sabha").`,
    ]
      .filter(Boolean)
      .join('\n');

    const parsed = await generateJsonWithRetry<Record<string, unknown>>({
      contents: prompt,
      config: {
        systemInstruction:
          'You are HARI (UPSC 2027 Question Engineering Orchestrator). Produce high-rigor bilingual UPSC Prelims questions that strictly avoid duplication and always await human review before live publication.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTag: { type: Type.STRING },
            fingerprintSlug: { type: Type.STRING },
            passageEn: { type: Type.STRING },
            passageHi: { type: Type.STRING },
            stemEn: { type: Type.STRING },
            stemHi: { type: Type.STRING },
            optionsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
            optionsHi: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctIndex: { type: Type.INTEGER },
            explanationEn: { type: Type.STRING },
            explanationHi: { type: Type.STRING },
            sourceCitation: { type: Type.STRING },
          },
          required: [
            'topicTag',
            'fingerprintSlug',
            'stemEn',
            'stemHi',
            'optionsEn',
            'optionsHi',
            'correctIndex',
            'explanationEn',
            'explanationHi',
            'sourceCitation',
          ],
        },
      },
    });

    res.json({ question: parsed });
  } catch (error) {
    console.error('HARI generate-question error:', error);
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/hari/verify-question', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { stemEn, optionsEn, correctIndex, explanationEn, sourceCitation, existingTopicTags } = req.body as {
      stemEn: string;
      optionsEn: string[];
      correctIndex: number;
      explanationEn: string;
      sourceCitation: string;
      existingTopicTags?: string[];
    };

    const prompt = [
      `Run HARI Research & Verification Agents (09-14) and Exam Quality Agents (15-20) on this draft UPSC Prelims question:`,
      `Stem: ${stemEn}`,
      `Options: ${JSON.stringify(optionsEn)}`,
      `Proposed Correct Index (0-3): ${correctIndex}`,
      `Explanation: ${explanationEn}`,
      `Citation: ${sourceCitation}`,
      `Existing bank topic tags to check semantic overlap against: ${(existingTopicTags ?? []).slice(0, 40).join(', ')}`,
      `Evaluate factual soundness, distractor balance, ambiguity, and semantic duplication risk.`,
    ].join('\n');

    const parsed = await generateJsonWithRetry<Record<string, unknown>>({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            factualVerification: { type: Type.STRING },
            distractorQuality: { type: Type.STRING },
            duplicationRisk: { type: Type.STRING },
            recommendedVerdict: { type: Type.STRING },
            reviewNotes: { type: Type.STRING },
          },
          required: ['factualVerification', 'distractorQuality', 'duplicationRisk', 'recommendedVerdict', 'reviewNotes'],
        },
      },
    });

    res.json({ audit: parsed });
  } catch (error) {
    console.error('HARI verify-question error:', error);
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/hari/analyze-performance', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    const { paper, testNumber, score, maxMarks, correctCount, incorrectCount, unattemptedCount, subjectBreakdown, weakTopics } =
      req.body as {
        paper: string;
        testNumber: number;
        score: number;
        maxMarks: number;
        correctCount: number;
        incorrectCount: number;
        unattemptedCount: number;
        subjectBreakdown: Record<string, { accuracy: number; correct: number; total: number }>;
        weakTopics: string[];
      };

    const prompt = [
      `Run HARI Student Assessment Agents (21-25) for a UPSC Prelims 2027 aspirant.`,
      `Mock Test #${testNumber} (${paper})`,
      `Score: ${score} / ${maxMarks}`,
      `Correct: ${correctCount}, Incorrect: ${incorrectCount}, Unattempted: ${unattemptedCount}`,
      `Subject Breakdown: ${JSON.stringify(subjectBreakdown)}`,
      `Weak Topics: ${(weakTopics ?? []).join(', ')}`,
      `Provide concise, actionable feedback: 1) Attempt strategy & negative marking discipline, 2) Top 3 priority revision topics with specific NCERT/standard sources, 3) Target milestone for the next 5 mock tests.`,
    ].join('\n');

    const parsed = await generateJsonWithRetry<Record<string, unknown>>({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            attemptDiagnosis: { type: Type.STRING },
            revisionPriorities: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextStageTarget: { type: Type.STRING },
          },
          required: ['attemptDiagnosis', 'revisionPriorities', 'nextStageTarget'],
        },
      },
    });

    res.json({ analysis: parsed });
  } catch (error) {
    console.error('HARI analyze-performance error:', error);
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = 3000;
  const httpServer = createHttpServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: false,
        hmr: false,
        watch: hmrDisabled ? null : undefined,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', async (req, res, next) => {
      try {
        const result = await vite.transformRequest(req.originalUrl);
        if (!result) {
          next();
          return;
        }
        const code = result.code.replace(
          /\btransport\.connect\(createHMRHandler\([^)]*\)\);?/g,
          '/* HMR disabled */',
        );
        res
          .status(200)
          .set({
            'Content-Type': 'text/javascript',
            'Cache-Control': 'no-cache',
          })
          .send(code);
      } catch {
        next();
      }
    });

    app.get('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req, res) => {
      res
        .status(200)
        .set({
          'Content-Type': 'text/javascript',
          'Cache-Control': 'no-store',
        })
        .send('export default function registerDevSW() {}\n');
    });

    app.get(['/dev-sw.js', '/sw.js'], (_req, res) => {
      res
        .status(200)
        .set({
          'Content-Type': 'text/javascript',
          'Cache-Control': 'no-store',
        })
        .send(
          `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.claim())
  );
});
`,
        );
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Sankalp UPSC 2027 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
