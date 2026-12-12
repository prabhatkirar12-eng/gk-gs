import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { LectureManifestEntry } from './src/types/lecture';
import { resolveLectureForParsedQuestion } from './src/utils/pyqLectureMapper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_MANIFEST: LectureManifestEntry[] = (() => {
  try {
    const manifestPath = path.resolve(__dirname, 'src/data/manifest.json');
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LectureManifestEntry[]) : [];
  } catch {
    return [];
  }
})();

type AskMode = 'explain' | 'connect' | 'mcq' | 'trick' | 'custom';

interface HistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface SlideContextPayload {
  lectureNumber?: number;
  hindiTitle?: string;
  subject?: string;
  hindiSubject?: string;
  slideNumber?: number;
  topic?: string;
  title?: string;
  subtitle?: string;
  points?: string[];
  keyHighlight?: string;
  examTip?: string;
}

interface AskAiRequestBody {
  question?: unknown;
  mode?: unknown;
  history?: unknown;
  slideContext?: unknown;
}

interface ParsePdfRequestBody {
  fileName?: unknown;
  mimeType?: unknown;
  base64Data?: unknown;
  rawText?: unknown;
  targetLectureNumber?: unknown;
  mappingMode?: unknown;
  lecturesSummary?: unknown;
}

interface GeneratePostmortemRequestBody {
  lectureNumber?: unknown;
  subject?: unknown;
  hindiTitle?: unknown;
  topicsCovered?: unknown;
  existingCount?: unknown;
}

const VALID_MODES = new Set<AskMode>(['explain', 'connect', 'mcq', 'trick', 'custom']);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSlideContext(raw: unknown): SlideContextPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const points = Array.isArray(obj.points)
    ? obj.points
        .filter((p): p is string => typeof p === 'string')
        .map((p) => p.trim().slice(0, 500))
        .slice(0, 14)
    : undefined;

  return {
    lectureNumber:
      typeof obj.lectureNumber === 'number' && Number.isFinite(obj.lectureNumber)
        ? obj.lectureNumber
        : undefined,
    hindiTitle: sanitizeString(obj.hindiTitle, 240) || undefined,
    subject: sanitizeString(obj.subject, 80) || undefined,
    hindiSubject: sanitizeString(obj.hindiSubject, 120) || undefined,
    slideNumber:
      typeof obj.slideNumber === 'number' && Number.isFinite(obj.slideNumber)
        ? obj.slideNumber
        : undefined,
    topic: sanitizeString(obj.topic, 180) || undefined,
    title: sanitizeString(obj.title, 240) || undefined,
    subtitle: sanitizeString(obj.subtitle, 240) || undefined,
    points,
    keyHighlight: sanitizeString(obj.keyHighlight, 400) || undefined,
    examTip: sanitizeString(obj.examTip, 400) || undefined,
  };
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const rawTurns: HistoryTurn[] = [];
  for (const item of raw.slice(-10)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const role = rec.role === 'model' ? 'model' : rec.role === 'user' ? 'user' : null;
    const text = sanitizeString(rec.text, 2200);
    if (role && text) {
      rawTurns.push({ role, text });
    }
  }

  const balanced: HistoryTurn[] = [];
  for (const turn of rawTurns) {
    if (balanced.length === 0) {
      if (turn.role === 'user') balanced.push(turn);
    } else {
      const prev = balanced[balanced.length - 1];
      if (prev.role !== turn.role) {
        balanced.push(turn);
      }
    }
  }
  if (balanced.length > 0 && balanced[balanced.length - 1].role === 'user') {
    balanced.pop();
  }
  return balanced.slice(-8);
}

function formatSlideContextBlock(ctx: SlideContextPayload): string {
  const lines: string[] = ['[अभी की स्लाइड का संदर्भ]'];
  if (ctx.lectureNumber) {
    lines.push(
      `लेक्चर: ${ctx.lectureNumber}${ctx.hindiTitle ? ` — ${ctx.hindiTitle}` : ''}${
        ctx.hindiSubject ? ` (${ctx.hindiSubject})` : ''
      }`
    );
  }
  if (ctx.slideNumber || ctx.title) {
    lines.push(
      `स्लाइड ${ctx.slideNumber ?? ''}: ${ctx.title ?? ''}${
        ctx.topic ? ` | विषय: ${ctx.topic}` : ''
      }`
    );
  }
  if (ctx.subtitle) lines.push(`उपशीर्षक: ${ctx.subtitle}`);
  if (ctx.points && ctx.points.length > 0) {
    lines.push('मुख्य बिंदु:');
    ctx.points.forEach((p, idx) => {
      lines.push(`${idx + 1}. ${p}`);
    });
  }
  if (ctx.keyHighlight) lines.push(`सबसे ज़रूरी बात: ${ctx.keyHighlight}`);
  if (ctx.examTip) lines.push(`परीक्षा ट्रिक: ${ctx.examTip}`);
  return lines.join('\n');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(err: unknown): number {
  const errorObj = err as { status?: number; message?: string };
  if (typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600) {
    return errorObj.status;
  }
  if (typeof errorObj?.message === 'string' && errorObj.message.startsWith('{')) {
    try {
      const parsed = JSON.parse(errorObj.message) as { error?: { code?: number } };
      if (typeof parsed?.error?.code === 'number') return parsed.error.code;
    } catch {
      // ignore
    }
  }
  return 500;
}

type GeminiContentPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

async function generateWithResilience(
  ai: GoogleGenAI,
  contents: { role: 'user' | 'model'; parts: GeminiContentPart[] }[],
  systemInstruction: string,
  jsonMode = false
) {
  const attempts: { model: string; useLowThinking: boolean; delayBeforeMs: number }[] = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayBeforeMs: 650 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayBeforeMs: 400 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayBeforeMs > 0) {
      await sleep(attempt.delayBeforeMs);
    }
    try {
      return await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction,
          ...(jsonMode
            ? {
                responseMimeType: 'application/json',
                maxOutputTokens: 16384,
              }
            : {}),
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
    } catch (err) {
      lastError = err;
      const status = getErrorStatus(err);
      if (status !== 503 && status !== 429 && status !== 500) {
        throw err;
      }
    }
  }
  throw lastError;
}

function recoverObjectsFromTruncatedArray(text: string): unknown[] {
  const startArr = text.indexOf('[');
  if (startArr === -1) return [];
  const recovered: unknown[] = [];
  let inString = false;
  let escaped = false;
  let depth = 0;
  let objStart = -1;

  for (let i = startArr + 1; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      if (depth > 0) {
        depth -= 1;
        if (depth === 0 && objStart !== -1) {
          const snippet = text.slice(objStart, i + 1);
          try {
            recovered.push(JSON.parse(snippet));
          } catch {
            // skip malformed object
          }
          objStart = -1;
        }
      }
    }
  }

  return recovered;
}

function extractJsonArraySafe(rawText: string): unknown[] {
  const trimmed = rawText.trim();
  const fenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try {
    const parsed = JSON.parse(fenced);
    if (Array.isArray(parsed)) return parsed;
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { questions?: unknown[] }).questions)
    ) {
      return (parsed as { questions: unknown[] }).questions;
    }
  } catch {
    const firstBracket = fenced.indexOf('[');
    const lastBracket = fenced.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      try {
        const sliced = JSON.parse(fenced.slice(firstBracket, lastBracket + 1));
        if (Array.isArray(sliced)) return sliced;
      } catch {
        // fall through to truncated recovery
      }
    }
  }
  return recoverObjectsFromTruncatedArray(fenced);
}

function normalizeParsedPostmortemList(
  items: unknown[],
  fallbackLectureNumber: number,
  sourceType: 'pdf' | 'ai',
  sourceLabel: string,
  pinToSingleLecture = false
) {
  const labels = ['A', 'B', 'C', 'D', 'E'];
  const normalized: {
    id: string;
    lectureNumber: number;
    subject: string;
    source: 'pdf' | 'ai';
    sourceLabel: string;
    topic: string;
    question: string;
    options: { label: string; text: string; isCorrect: boolean; relatedNote: string; relatedTopic?: string }[];
    correctAnswerSummary: string;
    mainExplanation: string;
    examTag: string;
  }[] = [];

  items.forEach((raw, idx) => {
    if (!raw || typeof raw !== 'object') return;
    const obj = raw as Record<string, unknown>;
    const question = sanitizeString(obj.question, 600);
    if (!question) return;

    const aiLectureNumber =
      typeof obj.lectureNumber === 'number' &&
      Number.isInteger(obj.lectureNumber) &&
      obj.lectureNumber >= 1 &&
      obj.lectureNumber <= 34
        ? obj.lectureNumber
        : undefined;

    const rawOpts = Array.isArray(obj.options) ? obj.options : [];
    const options = rawOpts
      .slice(0, 5)
      .map((opt, optIdx) => {
        const rec = (opt && typeof opt === 'object' ? opt : {}) as Record<string, unknown>;
        return {
          label: labels[optIdx] ?? String.fromCharCode(65 + optIdx),
          text: sanitizeString(rec.text, 220) || `विकल्प ${labels[optIdx] ?? optIdx + 1}`,
          isCorrect: Boolean(rec.isCorrect),
          relatedNote:
            sanitizeString(rec.relatedNote, 360) ||
            'यह विकल्प इसी विषय के दूसरे जुड़े तथ्य से संबंधित है।',
          relatedTopic: sanitizeString(rec.relatedTopic, 100) || undefined,
        };
      });

    if (options.length < 4) return;
    // Guarantee exactly 1 correct option
    if (!options.some((o) => o.isCorrect)) {
      options[0].isCorrect = true;
    } else {
      let seenCorrect = false;
      for (const o of options) {
        if (o.isCorrect) {
          if (seenCorrect) o.isCorrect = false;
          seenCorrect = true;
        }
      }
    }

    const correctOpt = options.find((o) => o.isCorrect) ?? options[0];
    const topicText = sanitizeString(obj.topic, 160);
    const answerSummaryText = sanitizeString(obj.correctAnswerSummary, 240) || correctOpt.text;

    const resolved =
      sourceType === 'pdf' && SERVER_MANIFEST.length > 0
        ? resolveLectureForParsedQuestion({
            question,
            answer: answerSummaryText,
            topicHint: topicText,
            aiLectureNumber,
            manifest: SERVER_MANIFEST,
            fallbackLectureNumber,
            pinToSingleLecture,
          })
        : {
            lectureNumber: aiLectureNumber ?? fallbackLectureNumber,
            subject:
              SERVER_MANIFEST.find(
                (m) => m.lectureNumber === (aiLectureNumber ?? fallbackLectureNumber)
              )?.subject ?? 'Polity',
            matchedTopic: topicText,
          };

    normalized.push({
      id: `${sourceType}-${Date.now()}-${idx}`,
      lectureNumber: resolved.lectureNumber,
      subject: resolved.subject,
      source: sourceType,
      sourceLabel,
      topic: topicText || resolved.matchedTopic || 'मुख्य विषय',
      question,
      options,
      correctAnswerSummary: answerSummaryText,
      mainExplanation:
        sanitizeString(obj.mainExplanation, 500) || correctOpt.relatedNote,
      examTag:
        sanitizeString(obj.examTag, 80) ||
        (sourceType === 'pdf' ? 'आपकी PYQ PDF से' : 'AI पोस्टमार्टम PYQ'),
    });
  });

  return normalized;
}

function handleApiError(res: Response, err: unknown, routeTag: string) {
  const errorObj = err as { status?: number; message?: string };
  let status =
    typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
      ? errorObj.status
      : 500;
  let safeMessage =
    typeof errorObj?.message === 'string' && errorObj.message.length > 0
      ? errorObj.message
      : 'AI अनुरोध पूरा करने में दिक्कत आई।';

  if (safeMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(safeMessage) as {
        error?: { code?: number; message?: string };
      };
      if (typeof parsed?.error?.code === 'number') {
        status = parsed.error.code;
      }
      if (parsed?.error?.message) {
        safeMessage = parsed.error.message;
      }
    } catch {
      // keep original string
    }
  }

  if (status === 503 || status === 429) {
    safeMessage = `${safeMessage} कृपया कुछ सेकंड बाद फिर से कोशिश करें।`;
  }

  console.error(`[${routeTag}] Error:`, safeMessage);
  res.status(status).json({ error: safeMessage });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/ask-ai', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as AskAiRequestBody;
      const question = sanitizeString(body.question, 1500);
      if (!question) {
        res.status(400).json({ error: 'कृपया अपना सवाल लिखें।' });
        return;
      }

      const rawMode = typeof body.mode === 'string' ? body.mode : 'custom';
      const mode: AskMode = VALID_MODES.has(rawMode as AskMode)
        ? (rawMode as AskMode)
        : 'custom';
      const history = sanitizeHistory(body.history);
      const slideContext = sanitizeSlideContext(body.slideContext);

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'GEMINI_API_KEY सेट नहीं है। कृपया AI Studio Secrets में GEMINI_API_KEY जोड़ें।',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const modeDirective: Record<AskMode, string> = {
        explain:
          'इस स्लाइड या टॉपिक को एकदम आसान, रोज़मर्रा की बोलचाल वाली हिंदी में समझाएँ — कठिन संस्कृतनिष्ठ शब्दों से बचें और आसान उदाहरण दें।',
        connect:
          'यह टॉपिक दूसरे विषयों और पुराने पेपर के सवालों से कैसे जुड़ता है, आसान हिंदी में बताएँ।',
        mcq: 'इस टॉपिक पर SSC/RRB NTPC स्तर का 1 Postmortem स्टाइल PYQ बनाएँ: 5 विकल्प (A, B, C, D, E) दें और नीचे बताएँ कि सही विकल्प क्यों सही है और बाकी 4 विकल्प किससे जुड़े हैं।',
        trick:
          'इस टॉपिक की बातें, साल या नाम याद रखने की आसान हिंदी ट्रिक बताएँ।',
        custom:
          'विद्यार्थी के सवाल का जवाब एकदम आसान, साफ़ और बोलचाल वाली देवनागरी हिंदी में दें।',
      };

      const contextText = slideContext ? formatSlideContextBlock(slideContext) : '';
      const userPrompt = contextText
        ? `${contextText}\n\n[निर्देश]: ${modeDirective[mode]}\n[सवाल]: ${question}`
        : `[निर्देश]: ${modeDirective[mode]}\n[सवाल]: ${question}`;

      const contents = [
        ...history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: userPrompt }],
        },
      ];

      const systemInstruction = [
        'आप SSC और Railway RRB NTPC (2026-27) के लिए एक दोस्ताना हिंदी शिक्षक हैं।',
        'हमेशा आसान, बोलचाल वाली देवनागरी हिंदी का इस्तेमाल करें (कठिन और भारी संस्कृतनिष्ठ शब्दों की जगह रोज़मर्रा के आसान शब्द लिखें; ज़रूरी शब्द जैसे GDP, RBI, Article, Kinetic Energy ब्रैकेट में लिख सकते हैं)।',
        'जवाब छोटा, साफ़ और पॉइंट-वाइज़ (~150-240 शब्द) रखें ताकि छात्र तुरंत समझ जाएँ।',
      ].join(' ');

      const response = await generateWithResilience(ai, contents, systemInstruction, false);
      const answer = response.text?.trim() ?? '';
      if (!answer) {
        res.status(502).json({ error: 'AI से जवाब नहीं मिल पाया। कृपया दोबारा कोशिश करें।' });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      handleApiError(res, err, '/api/ask-ai');
    }
  });

  app.post('/api/parse-pyq-pdf', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as ParsePdfRequestBody;
      const fileName = sanitizeString(body.fileName, 160) || 'uploaded-pyq.pdf';
      const mimeType = sanitizeString(body.mimeType, 80) || 'application/pdf';
      const base64Data = typeof body.base64Data === 'string' ? body.base64Data.trim() : '';
      const rawText = sanitizeString(body.rawText, 90000);
      const targetLectureNumber =
        typeof body.targetLectureNumber === 'number' &&
        Number.isInteger(body.targetLectureNumber) &&
        body.targetLectureNumber >= 1 &&
        body.targetLectureNumber <= 34
          ? body.targetLectureNumber
          : 1;
      const pinToSingleLecture = body.mappingMode === 'pin';

      const clientSummary = Array.isArray(body.lecturesSummary)
        ? body.lecturesSummary.slice(0, 34)
        : [];
      const directoryEntries =
        SERVER_MANIFEST.length > 0 ? SERVER_MANIFEST : clientSummary;

      if (!base64Data && !rawText) {
        res.status(400).json({ error: 'कृपया PYQ PDF फ़ाइल या सवालों का टेक्स्ट भेजें।' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'PDF से AI पोस्टमार्टम बनाने के लिए GEMINI_API_KEY सेट होना ज़रूरी है।',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const lectureDirectoryText = directoryEntries
        .map((item) => {
          const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const topics = Array.isArray(rec.topicsCovered)
            ? rec.topicsCovered
                .filter((t): t is string => typeof t === 'string')
                .slice(0, 4)
                .join('; ')
            : '';
          return `Lec ${rec.lectureNumber}: [${rec.subject}] ${rec.hindiTitle}${
            topics ? ` | Topics: ${topics}` : ''
          }`;
        })
        .join('\n');

      const mappingDirective = pinToSingleLecture
        ? `उपयोगकर्ता ने इन सभी प्रश्नों को मुख्य रूप से लेक्चर ${targetLectureNumber} में रखने को चुना है — इसलिए "lectureNumber": ${targetLectureNumber} रखें।`
        : 'हर एक प्रश्न के विषय और टॉपिक को ध्यान से पढ़कर नीचे दिए गए 34 लेक्चर (Lec 1 से Lec 34) में से सबसे सटीक "lectureNumber" (1 से 34) और "subject" चुनें। ध्यान रखें: Lec 1–6 Polity, Lec 7–12 Geography, Lec 13–24 History, Lec 25–28 Economics, Lec 29–32 Static GK, Lec 33 Biology, Lec 34 Chemistry है।';

      const prompt = [
        `इस अपलोड की गई PYQ सामग्री ("${fileName}") का गहराई से विश्लेषण करें और इसमें मौजूद सभी महत्वपूर्ण परीक्षा प्रश्न (अधिकतम 40 स्पष्ट PYQ प्रश्न) निकालें।`,
        mappingDirective,
        'हर प्रश्न को **Postmortem Style** में **5 विकल्प (A, B, C, D, E)** के साथ बनाएँ: ठीक 1 विकल्प सही (isCorrect: true) हो और बाकी 4 विकल्प (isCorrect: false) वास्तविक संबंधित विकल्प हों।',
        'यदि PDF में प्रश्न के पहले से 4 विकल्प (A-D) दिए हैं तो उन्हें रखें और 1 वास्तविक परीक्षा-संबंधी 5वाँ विकल्प (E) जोड़ें; यदि विकल्प नहीं दिए हैं तो उत्तर के साथ 4 सार्थक जुड़े हुए विकल्प बनाएँ।',
        'सबसे ज़रूरी नियम: हर विकल्प (सही और बाकी 4 गलत दोनों) के लिए "relatedNote" आसान बोलचाल की हिंदी (1-2 छोटे वाक्य) में लिखें — सही विकल्प में बताएं यह क्यों सही है, और बाकी 4 विकल्पों में साफ लिखें कि यह विकल्प किस विषय/व्यक्ति/घटना/नियम से जुड़ा है।',
        'केवल वैध JSON Array लौटाएँ।',
        '',
        '34 लेक्चर निर्देशिका (Lec 1 से Lec 34):',
        lectureDirectoryText || `Default Lecture: ${targetLectureNumber}`,
        '',
        'JSON स्कीमा (Array of Objects):',
        '[{ "lectureNumber": 1, "subject": "Polity", "topic": "...", "question": "...", "examTag": "RRB NTPC / SSC PYQ", "correctAnswerSummary": "...", "mainExplanation": "...", "options": [{ "label": "A", "text": "...", "isCorrect": true, "relatedNote": "...", "relatedTopic": "..." }] }]',
        ...(rawText ? ['', 'पेस्ट किया गया या निकाला गया पाठ:', rawText] : []),
      ].join('\n');

      const parts: GeminiContentPart[] = [];
      if (base64Data && mimeType === 'application/pdf') {
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: base64Data,
          },
        });
      }
      parts.push({ text: prompt });

      const systemInstruction =
        'आप एक विशेषज्ञ भारतीय प्रतियोगी परीक्षा (SSC/RRB NTPC) PYQ विश्लेषक हैं। हमेशा सरल बोलचाल की देवनागरी हिंदी में सटीक लेक्चर-मैप्ड 5-विकल्प Postmortem JSON Array लौटाएँ।';

      const response = await generateWithResilience(
        ai,
        [{ role: 'user', parts }],
        systemInstruction,
        true
      );

      const rawItems = extractJsonArraySafe(response.text ?? '');
      const questions = normalizeParsedPostmortemList(
        rawItems,
        targetLectureNumber,
        'pdf',
        `PDF: ${fileName}`,
        pinToSingleLecture
      );

      if (questions.length === 0) {
        res.status(422).json({
          error:
            'इस PDF से स्पष्ट PYQ प्रश्न नहीं निकल पाए। कृपया टेक्स्ट-आधारित PYQ PDF या सवालों का पाठ अपलोड करें।',
        });
        return;
      }

      res.json({ questions });
    } catch (err: unknown) {
      handleApiError(res, err, '/api/parse-pyq-pdf');
    }
  });

  app.post('/api/pyq-postmortem', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as GeneratePostmortemRequestBody;
      const lectureNumber =
        typeof body.lectureNumber === 'number' &&
        Number.isInteger(body.lectureNumber) &&
        body.lectureNumber >= 1 &&
        body.lectureNumber <= 34
          ? body.lectureNumber
          : 1;
      const subject = sanitizeString(body.subject, 60) || 'Science';
      const hindiTitle = sanitizeString(body.hindiTitle, 240) || `लेक्चर ${lectureNumber}`;
      const topics = Array.isArray(body.topicsCovered)
        ? body.topicsCovered.filter((t): t is string => typeof t === 'string').slice(0, 8)
        : [];

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY सेट नहीं है। कृपया AI Studio Secrets में GEMINI_API_KEY जोड़ें।',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const prompt = [
        `लेक्चर ${lectureNumber} (${subject}: ${hindiTitle}) पर आधारित 4 उच्च-गुणवत्ता वाले RRB NTPC / SSC PYQ **पोस्टमार्टम स्टाइल** में बनाएँ।`,
        topics.length > 0 ? `मुख्य टॉपिक: ${topics.join(' | ')}` : '',
        'हर सवाल में **5 विकल्प (A, B, C, D, E)** दें: ठीक 1 सही उत्तर (isCorrect: true) और 4 अन्य वास्तविक संबंधित विकल्प (isCorrect: false)।',
        'हर विकल्प के लिए "relatedNote" एकदम आसान बोलचाल की हिंदी में लिखें ताकि छात्र को पता चले कि सही उत्तर क्यों सही है और बाकी 4 विकल्प किस-किस टॉपिक/तथ्य से जुड़े हैं।',
        'केवल JSON Array लौटाएँ:',
        '[{ "lectureNumber": ' +
          lectureNumber +
          ', "subject": "' +
          subject +
          '", "topic": "...", "question": "...", "examTag": "RRB NTPC PYQ Postmortem", "correctAnswerSummary": "...", "mainExplanation": "...", "options": [{ "label": "A", "text": "...", "isCorrect": true, "relatedNote": "...", "relatedTopic": "..." }] }]',
      ].join('\n');

      const response = await generateWithResilience(
        ai,
        [{ role: 'user', parts: [{ text: prompt }] }],
        'आप SSC और RRB NTPC परीक्षा के लिए आसान हिंदी में 5-विकल्प Postmortem PYQ तैयार करने वाले शिक्षक हैं। हमेशा वैध JSON Array लौटाएँ।',
        true
      );

      const rawItems = extractJsonArraySafe(response.text ?? '');
      const questions = normalizeParsedPostmortemList(
        rawItems,
        lectureNumber,
        'ai',
        `AI पोस्टमार्टम · लेक्चर ${String(lectureNumber).padStart(2, '0')}`
      );

      if (questions.length === 0) {
        res.status(502).json({ error: 'AI से नए पोस्टमार्टम सवाल नहीं बन पाए। कृपया पुनः प्रयास करें।' });
        return;
      }

      res.json({ questions });
    } catch (err: unknown) {
      handleApiError(res, err, '/api/pyq-postmortem');
    }
  });

  // Dedicated v1beta Gemini client for Text-to-Speech (required for speechMetadata & speechConfig)
  const ttsApiKey = process.env.GEMINI_API_KEY?.trim();
  const ttsAi =
    ttsApiKey && ttsApiKey !== 'MY_GEMINI_API_KEY'
      ? new GoogleGenAI({
          apiKey: ttsApiKey,
          apiVersion: 'v1beta',
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        })
      : null;

  app.post('/api/slide-storyteller/script', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { slideContext?: unknown };
      const rawCtx =
        body.slideContext && typeof body.slideContext === 'object' && !Array.isArray(body.slideContext)
          ? (body.slideContext as Record<string, unknown>)
          : null;
      const slideContext = sanitizeSlideContext(rawCtx);

      if (!slideContext || !slideContext.title) {
        res.status(400).json({ error: 'कहानी सुनाने के लिए स्लाइड की जानकारी अधूरी है।' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY सेट नहीं है। कृपया AI Studio Secrets में GEMINI_API_KEY जोड़ें।',
        });
        return;
      }

      const extraSections: string[] = [];
      if (rawCtx && Array.isArray(rawCtx.timeline)) {
        const events = rawCtx.timeline
          .slice(0, 12)
          .map((ev) => {
            const rec = (ev && typeof ev === 'object' ? ev : {}) as Record<string, unknown>;
            return `${sanitizeString(rec.date, 60)}: ${sanitizeString(rec.title, 120)} — ${sanitizeString(rec.detail, 240)}`;
          })
          .filter(Boolean);
        if (events.length > 0) {
          extraSections.push('समयरेखा घटनाएँ:\n' + events.join('\n'));
        }
      }
      if (rawCtx && Array.isArray(rawCtx.personalities)) {
        const people = rawCtx.personalities
          .slice(0, 10)
          .map((p) => {
            const rec = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
            return `${sanitizeString(rec.name, 80)} (${sanitizeString(rec.role, 80)}): ${sanitizeString(rec.contribution, 240)}`;
          })
          .filter(Boolean);
        if (people.length > 0) {
          extraSections.push('प्रमुख व्यक्तित्व:\n' + people.join('\n'));
        }
      }
      if (rawCtx && rawCtx.table && typeof rawCtx.table === 'object') {
        const tbl = rawCtx.table as Record<string, unknown>;
        const headers = Array.isArray(tbl.headers)
          ? tbl.headers.map((h) => sanitizeString(h, 60)).join(' | ')
          : '';
        const rows = Array.isArray(tbl.rows)
          ? tbl.rows
              .slice(0, 10)
              .map((r) => (Array.isArray(r) ? r.map((c) => sanitizeString(c, 120)).join(' — ') : ''))
              .filter(Boolean)
          : [];
        if (rows.length > 0) {
          extraSections.push(`तुलना तालिका (${headers}):\n` + rows.join('\n'));
        }
      }
      if (rawCtx && Array.isArray(rawCtx.pyqs)) {
        const pyqItems = rawCtx.pyqs
          .slice(0, 8)
          .map((q, idx) => {
            const rec = (q && typeof q === 'object' ? q : {}) as Record<string, unknown>;
            const question = sanitizeString(rec.question, 240);
            const answer = sanitizeString(rec.answer, 140);
            const explanation = sanitizeString(rec.explanation, 240);
            return question ? `प्रश्न ${idx + 1}: ${question} | उत्तर: ${answer} (${explanation})` : '';
          })
          .filter(Boolean);
        if (pyqItems.length > 0) {
          extraSections.push('परीक्षा प्रश्न (PYQ):\n' + pyqItems.join('\n'));
        }
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const fullSlideBlock = [
        formatSlideContextBlock(slideContext),
        ...extraSections,
      ].join('\n\n');

      const prompt = [
        fullSlideBlock,
        '',
        'इस पूरी स्लाइड के हर एक बिंदु (points, तालिका, समयरेखा, मुख्य बात और परीक्षा ट्रिक) को शामिल करते हुए एक भारतीय महिला शिक्षिका के रूप में दिलचस्प, सरल बोलचाल की हिंदी में "कहानी-अंदाज़ व्याख्या (Storyteller Narration)" तैयार करें।',
        'नियम:',
        '1. स्लाइड का एक भी मुख्य बिंदु या वर्ष/अनुच्छेद/नाम छूटने न पाए — सभी बिंदुओं को एक जुड़ी हुई कहानी की तरह क्रम से सुनाएँ।',
        '2. भाषा बिल्कुल आसान, आत्मीय और भारतीय हिंदी बोलचाल जैसी हो ("नमस्ते विद्यार्थियों", "अब ध्यान से सुनिए", "इसे ऐसे याद रखिए...")। कोई कठिन संस्कृतनिष्ठ शब्द न रखें।',
        '3. बोलने में स्वाभाविक विराम (पूर्ण विराम और अल्पविराम) रखें ताकि महिला आवाज़ में सुनने पर बिल्कुल प्राकृतिक लगे। लंबाई लगभग 150 से 260 शब्द रखें।',
        '4. केवल वैध JSON ऑब्जेक्ट लौटाएँ:',
        '{ "storyScript": "...", "memoryHook": "1-2 पंक्तियों में याद रखने का छोटा सूत्र" }',
      ].join('\n');

      const response = await generateWithResilience(
        ai,
        [{ role: 'user', parts: [{ text: prompt }] }],
        'आप एक अनुभवी, आत्मीय भारतीय महिला GK/GS शिक्षिका (Storyteller) हैं जो विद्यार्थियों को कठिन तथ्य कहानी और ट्रिक के रूप में आसान हिंदी में याद कराती हैं। हमेशा वैध JSON लौटाएँ।',
        true
      );

      const rawText = (response.text ?? '').trim();
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
      let storyScript = '';
      let memoryHook = '';
      try {
        const parsed = JSON.parse(cleaned) as { storyScript?: unknown; memoryHook?: unknown };
        storyScript = sanitizeString(parsed.storyScript, 3200);
        memoryHook = sanitizeString(parsed.memoryHook, 320);
      } catch {
        storyScript = sanitizeString(cleaned, 3200);
      }

      if (!storyScript) {
        res.status(502).json({ error: 'स्टोरीटेलर स्क्रिप्ट तैयार नहीं हो सकी। कृपया पुनः प्रयास करें।' });
        return;
      }

      res.json({ storyScript, memoryHook });
    } catch (err: unknown) {
      handleApiError(res, err, '/api/slide-storyteller/script');
    }
  });

  app.post('/api/slide-storyteller/audio', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { text?: unknown };
      const text = sanitizeString(body.text, 3400);
      if (!text) {
        res.status(400).json({ error: 'आवाज़ बनाने के लिए पाठ खाली है।' });
        return;
      }

      const activeKey = process.env.GEMINI_API_KEY?.trim();
      if (!activeKey || activeKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY सेट नहीं है। कृपया AI Studio Secrets में GEMINI_API_KEY जोड़ें।',
        });
        return;
      }

      const client =
        ttsAi ??
        new GoogleGenAI({
          apiKey: activeKey,
          apiVersion: 'v1beta',
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

      const ttsAttempts: { model: string; delayBeforeMs: number }[] = [
        { model: 'gemini-3.8-flash-lite-tts', delayBeforeMs: 0 },
        { model: 'gemini-3.8-flash-lite-tts', delayBeforeMs: 650 },
        { model: 'gemini-3.8-flash-tts', delayBeforeMs: 400 },
      ];

      let base64Audio: string | undefined;
      let lastError: unknown;
      for (const attempt of ttsAttempts) {
        if (attempt.delayBeforeMs > 0) {
          await sleep(attempt.delayBeforeMs);
        }
        try {
          const ttsRes = await client.models.generateContent({
            model: attempt.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style:
                        'Warm, gentle Indian female teacher speaking clear Hindi with a natural Indian Hindi accent, expressive storytelling rhythm, and encouraging classroom tone',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          });

          const data = ttsRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (data) {
            base64Audio = data;
            break;
          }
        } catch (err) {
          lastError = err;
          const status = getErrorStatus(err);
          if (status !== 503 && status !== 429 && status !== 500 && status !== 404) {
            throw err;
          }
        }
      }

      if (!base64Audio) {
        if (lastError) throw lastError;
        res.status(502).json({ error: 'हिंदी महिला आवाज़ ऑडियो तैयार नहीं हो पाया।' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err: unknown) {
      handleApiError(res, err, '/api/slide-storyteller/audio');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
