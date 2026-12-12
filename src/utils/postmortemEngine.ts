import type {
  LectureDeck,
  PostmortemOption,
  PostmortemPyqQuestion,
  PyqPracticeAttempt,
  SubjectCategory,
  UploadedPdfSource,
} from '../types/lecture';
import { simplifyHindiText } from './easyHindi';

const LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

interface FactCandidate {
  shortText: string;
  relatedNote: string;
  topic: string;
}

const FALLBACK_FACTS_BY_SUBJECT: Record<SubjectCategory, FactCandidate[]> = {
  Science: [
    {
      shortText: 'बॉयल्स नियम (नियत तापमान पर P ∝ 1/V)',
      relatedNote: 'यह गैस नियम तापमान स्थिर रहने पर दबाव और आयतन के उल्टे रिश्ते से जुड़ा है।',
      topic: 'गैस नियम',
    },
    {
      shortText: 'चार्ल्स नियम (नियत दबाव पर V ∝ T)',
      relatedNote: 'यह नियम दबाव स्थिर रहने पर गैस के आयतन और तापमान के सीधे रिश्ते से जुड़ा है।',
      topic: 'गैस नियम',
    },
    {
      shortText: 'माइटोकॉन्ड्रिया (कोशिका का पावरहाउस)',
      relatedNote: 'यह जीव विज्ञान में कोशिका के अंदर ATP ऊर्जा बनाने वाले हिस्से से जुड़ा है।',
      topic: 'कोशिका विज्ञान',
    },
    {
      shortText: 'जाइलम ऊतक (जड़ से पानी ऊपर ले जाना)',
      relatedNote: 'यह पौधों में जड़ों से पत्तियों तक पानी और खनिज पहुँचाने वाले हिस्से से जुड़ा है।',
      topic: 'पादप ऊतक',
    },
    {
      shortText: 'थर्माइट अभिक्रिया (Fe₂O₃ + 2Al → 2Fe + Al₂O₃)',
      relatedNote: 'यह रेलवे की पटरी जोड़ने में इस्तेमाल होने वाली एल्युमिनियम-आयरन प्रक्रिया से जुड़ा है।',
      topic: 'धातु और अभिक्रिया',
    },
  ],
  'Static GK': [
    {
      shortText: 'भरतनाट्यम (तमिलनाडु का शास्त्रीय नृत्य)',
      relatedNote: 'यह दक्षिण भारत के तमिलनाडु राज्य के सबसे पुराने शास्त्रीय नृत्य से जुड़ा है।',
      topic: 'शास्त्रीय नृत्य',
    },
    {
      shortText: 'मधुबनी चित्रकला (मिथिला, बिहार)',
      relatedNote: 'यह बिहार के मिथिला क्षेत्र की पारंपरिक लोक चित्रकला से जुड़ा है।',
      topic: 'लोक चित्रकला',
    },
    {
      shortText: 'तत वाद्ययंत्र (तार से बजने वाले — सितार, सरोद)',
      relatedNote: 'यह तारों के कंपन से बजने वाले संगीत वाद्ययंत्रों की श्रेणी से जुड़ा है।',
      topic: 'वाद्ययंत्र',
    },
    {
      shortText: 'नागर शैली (उत्तर भारत के मंदिर)',
      relatedNote: 'यह उत्तर भारत में शिखर वाले मंदिर बनाने की प्रमुख शैली से जुड़ा है।',
      topic: 'मंदिर वास्तुकला',
    },
    {
      shortText: 'पुरंदर दास (कर्नाटक संगीत के पितामह)',
      relatedNote: 'यह दक्षिण भारतीय कर्नाटक शास्त्रीय संगीत के जनक से जुड़ा है।',
      topic: 'भारतीय संगीत',
    },
  ],
  Economics: [
    {
      shortText: 'योजना आयोग (15 मार्च 1950)',
      relatedNote: 'यह पंचवर्षीय योजनाएँ बनाने वाली पुरानी संस्था (अब नीति आयोग) से जुड़ा है।',
      topic: 'योजना और नीति',
    },
    {
      shortText: 'रेपो रेट (RBI द्वारा बैंकों को अल्पकालिक कर्ज)',
      relatedNote: 'यह RBI की मौद्रिक नीति में बैंकों को छोटे समय के लिए दिए जाने वाले कर्ज की ब्याज दर से जुड़ा है।',
      topic: 'RBI मौद्रिक नीति',
    },
    {
      shortText: 'महालनोबिस मॉडल (दूसरी पंचवर्षीय योजना 1956–61)',
      relatedNote: 'यह भारी उद्योगों को बढ़ावा देने वाली दूसरी पंचवर्षीय योजना से जुड़ा है।',
      topic: 'पंचवर्षीय योजनाएँ',
    },
    {
      shortText: 'तेंदुलकर समिति (2009 गरीबी आकलन)',
      relatedNote: 'यह भारत में गरीबी रेखा तय करने वाली प्रमुख समिति से जुड़ा है।',
      topic: 'गरीबी और बेरोजगारी',
    },
    {
      shortText: 'GST परिषद (अनुच्छेद 279A)',
      relatedNote: 'यह भारत में अप्रत्यक्ष कर (GST) की दरें तय करने वाली संवैधानिक संस्था से जुड़ा है।',
      topic: 'कर प्रणाली',
    },
  ],
  History: [
    {
      shortText: 'प्लासी का युद्ध (1757, रॉबर्ट क्लाइव बनाम सिराजुद्दौला)',
      relatedNote: 'यह बंगाल में अंग्रेज़ों की राजनीतिक पकड़ की शुरुआत करने वाले 1757 के युद्ध से जुड़ा है।',
      topic: 'ब्रिटिश विस्तार',
    },
    {
      shortText: 'स्थायी बंदोबस्त (1793, लॉर्ड कार्नवालिस)',
      relatedNote: 'यह बंगाल-बिहार में ज़मींदारों के ज़रिए लगान वसूलने की 1793 वाली व्यवस्था से जुड़ा है।',
      topic: 'भूमि राजस्व नीति',
    },
    {
      shortText: 'चंपारण सत्याग्रह (1917, नील की खेती — तिनकठिया)',
      relatedNote: 'यह भारत में गांधीजी के पहले सफल सत्याग्रह आंदोलन (1917) से जुड़ा है।',
      topic: 'गांधी युग',
    },
    {
      shortText: 'पानीपत का पहला युद्ध (1526, बाबर बनाम इब्राहिम लोदी)',
      relatedNote: 'यह भारत में मुगल साम्राज्य की नींव रखने वाले 1526 के युद्ध से जुड़ा है।',
      topic: 'मुगल काल',
    },
    {
      shortText: 'समुद्रगुप्त (प्रयाग प्रशस्ति — हरिषेण)',
      relatedNote: 'यह गुप्त वंश के महान विजेता शासक और उनके दरबारी कवि हरिषेण से जुड़ा है।',
      topic: 'गुप्त साम्राज्य',
    },
  ],
  Geography: [
    {
      shortText: 'जलोढ़ मिट्टी (भारत के सर्वाधिक भाग ~43% पर)',
      relatedNote: 'यह उत्तर भारत के मैदानी इलाकों की सबसे उपजाऊ और सबसे ज़्यादा पाई जाने वाली मिट्टी से जुड़ा है।',
      topic: 'भारत की मिट्टियाँ',
    },
    {
      shortText: 'अरावली पर्वत (भारत की सबसे पुरानी वलित पर्वतमाला)',
      relatedNote: 'यह राजस्थान से दिल्ली तक फैली भारत की सबसे प्राचीन पर्वत श्रेणी (गुरु शिखर) से जुड़ा है।',
      topic: 'पर्वत और पठार',
    },
    {
      shortText: 'गंगा नदी तंत्र (देवप्रयाग में भागीरथी + अलकनंदा)',
      relatedNote: 'यह भारत के सबसे बड़े नदी बेसिन और देवप्रयाग संगम से जुड़ा है।',
      topic: 'नदी तंत्र',
    },
    {
      shortText: 'फेरल का नियम / कोरिओलिस बल (हवाओं का मुड़ना)',
      relatedNote: 'यह पृथ्वी के घूमने से उत्तरी गोलार्ध में हवाओं के दाईं ओर मुड़ने से जुड़ा है।',
      topic: 'वायुमंडलीय पवनें',
    },
    {
      shortText: '2011 जनगणना (सर्वाधिक साक्षरता — केरल, न्यूनतम — बिहार)',
      relatedNote: 'यह भारत की 2011 जनगणना के साक्षरता और जनसंख्या घनत्व आँकड़ों से जुड़ा है।',
      topic: 'जनगणना 2011',
    },
  ],
  Polity: [
    {
      shortText: 'अनुच्छेद 32 (संवैधानिक उपचारों का अधिकार — डॉ. अंबेडकर)',
      relatedNote: 'यह मूल अधिकारों की रक्षा के लिए सुप्रीम कोर्ट में 5 रिट जारी करने से जुड़ा है।',
      topic: 'मौलिक अधिकार',
    },
    {
      shortText: '42वाँ संविधान संशोधन (1976 — लघु संविधान)',
      relatedNote: 'यह प्रस्तावना में समाजवादी, पंथनिरपेक्ष, अखंडता और 10 मूल कर्तव्य जोड़ने से जुड़ा है।',
      topic: 'संविधान संशोधन',
    },
    {
      shortText: 'अनुच्छेद 40 (ग्राम पंचायतों का गठन — DPSP)',
      relatedNote: 'यह नीति निदेशक तत्वों में गाँवों में पंचायत बनाने के निर्देश से जुड़ा है।',
      topic: 'DPSP और पंचायत',
    },
    {
      shortText: 'अनुच्छेद 110 (धन विधेयक / Money Bill)',
      relatedNote: 'यह केवल लोकसभा में पेश होने वाले धन विधेयक और लोकसभा अध्यक्ष के प्रमाणन से जुड़ा है।',
      topic: 'संसद प्रक्रिया',
    },
    {
      shortText: 'अनुच्छेद 352 (राष्ट्रीय आपातकाल)',
      relatedNote: 'यह युद्ध, बाहरी हमले या सशस्त्र विद्रोह के समय लगने वाले राष्ट्रीय आपातकाल से जुड़ा है।',
      topic: 'आपातकालीन शक्तियाँ',
    },
  ],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function cleanOptionText(raw: string, maxLen = 132): string {
  const simplified = simplifyHindiText(raw)
    .replace(/^उत्तर\s*:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (simplified.length <= maxLen) return simplified;
  // Prefer splitting cleanly before separator characters if reasonable
  const semi = simplified.indexOf('·');
  if (semi > 18 && semi <= maxLen) return simplified.slice(0, semi).trim();
  const pipe = simplified.indexOf('|');
  if (pipe > 18 && pipe <= maxLen) return simplified.slice(0, pipe).trim();
  const semicolon = simplified.indexOf(';');
  if (semicolon > 20 && semicolon <= maxLen) return simplified.slice(0, semicolon).trim();
  const slice = simplified.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLen * 0.55 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trim()}…`;
}

function extractFactPoolFromDeck(deck: LectureDeck): FactCandidate[] {
  const pool: FactCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (shortRaw: string, noteRaw: string, topicRaw: string) => {
    const shortText = cleanOptionText(shortRaw, 88);
    if (shortText.length < 6) return;
    const norm = shortText.toLowerCase();
    if (seen.has(norm)) return;
    seen.add(norm);
    pool.push({
      shortText,
      relatedNote: simplifyHindiText(noteRaw),
      topic: simplifyHindiText(topicRaw),
    });
  };

  for (const slide of deck.slides) {
    if (slide.pyqs) {
      for (const q of slide.pyqs) {
        const cleanAns = cleanOptionText(q.answer, 84);
        const briefQ = simplifyHindiText(q.question).replace(/^\d+\.\s*/, '');
        pushCandidate(
          cleanAns,
          `यह विकल्प "${briefQ.slice(0, 72)}${briefQ.length > 72 ? '…' : ''}" वाले सवाल से जुड़ा है — ${simplifyHindiText(q.explanation)}`,
          slide.topic
        );
      }
    }
    if (slide.timeline) {
      for (const ev of slide.timeline) {
        pushCandidate(
          `${ev.title} (${ev.date})`,
          `यह ${ev.date} की घटना "${ev.title}" से जुड़ा है: ${ev.detail}`,
          slide.topic
        );
      }
    }
    if (slide.personalities) {
      for (const p of slide.personalities) {
        pushCandidate(
          `${p.name} (${p.role})`,
          `यह ${p.name} से संबंधित है, जिनका मुख्य काम था: ${p.contribution}`,
          slide.topic
        );
      }
    }
    if (slide.table && slide.table.rows.length > 0) {
      for (const row of slide.table.rows) {
        if (row.length >= 2 && row[0] && row[1]) {
          const headCell = cleanOptionText(row[0], 68);
          // Avoid pure numbers/dates alone as an option label; keep concise concept term
          const labelCandidate =
            headCell.length >= 6 && !/^\d+$/.test(headCell)
              ? headCell
              : `${row[0]} (${cleanOptionText(row[1], 48)})`;
          pushCandidate(
            labelCandidate,
            `यह विषय के "${row[0]}" से जुड़ा है — ${row.slice(1).join(', ')}।`,
            slide.topic
          );
        }
      }
    }
  }

  for (const fb of FALLBACK_FACTS_BY_SUBJECT[deck.subject] ?? []) {
    pushCandidate(fb.shortText, fb.relatedNote, fb.topic);
  }

  return pool;
}

/**
 * Converts a lecture deck's built-in PYQs into full 5-option (A-E) Postmortem questions
 * where 1 option is correct and the other 4 options explicitly explain what topic/fact they belong to.
 */
export function buildLecturePostmortemQuestions(deck: LectureDeck): PostmortemPyqQuestion[] {
  const pool = extractFactPoolFromDeck(deck);
  const questions: PostmortemPyqQuestion[] = [];
  let qCounter = 0;

  for (const slide of deck.slides) {
    if (!slide.pyqs || slide.pyqs.length === 0) continue;

    for (const pyq of slide.pyqs) {
      qCounter += 1;
      const questionText = simplifyHindiText(pyq.question).replace(/^\d+\.\s*/, '');
      const correctShort = cleanOptionText(pyq.answer, 128);
      const correctExplanation = simplifyHindiText(pyq.explanation);
      const seed = hashSeed(`${deck.lectureNumber}-${slide.id}-${qCounter}-${questionText}`);

      // Pick 4 distinct distractors from the deck's pool (or subject fallback)
      const distractors: FactCandidate[] = [];
      const usedNorms = new Set<string>([correctShort.toLowerCase()]);

      if (pool.length > 0) {
        const start = seed % pool.length;
        for (let step = 0; step < pool.length && distractors.length < 4; step++) {
          const cand = pool[(start + step * 3 + 1) % pool.length];
          const norm = cand.shortText.toLowerCase();
          if (
            !usedNorms.has(norm) &&
            !norm.includes(correctShort.slice(0, 18).toLowerCase()) &&
            !correctShort.toLowerCase().includes(norm.slice(0, 18))
          ) {
            usedNorms.add(norm);
            distractors.push(cand);
          }
        }
      }

      // Ensure we always have 4 distractors (total 5 options A-E: 1 right + 4 others)
      const subjectFallbacks = FALLBACK_FACTS_BY_SUBJECT[deck.subject] ?? [];
      for (const fb of subjectFallbacks) {
        if (distractors.length >= 4) break;
        const norm = fb.shortText.toLowerCase();
        if (!usedNorms.has(norm)) {
          usedNorms.add(norm);
          distractors.push(fb);
        }
      }

      const rawOptions: Omit<PostmortemOption, 'label'>[] = [
        {
          text: correctShort,
          isCorrect: true,
          relatedNote: `यह बिल्कुल सही उत्तर है। ${correctExplanation}`,
          relatedTopic: simplifyHindiText(slide.topic),
        },
        ...distractors.slice(0, 4).map((d) => ({
          text: d.shortText,
          isCorrect: false,
          relatedNote: d.relatedNote,
          relatedTopic: d.topic,
        })),
      ];

      // Deterministic shuffle of the 5 options based on seed
      const indexed = rawOptions.map((opt, idx) => ({
        opt,
        sortKey: hashSeed(`${seed}-${idx}-${opt.text}`),
      }));
      indexed.sort((a, b) => a.sortKey - b.sortKey);

      const options: PostmortemOption[] = indexed.map((entry, idx) => ({
        ...entry.opt,
        label: LABELS[idx] ?? String.fromCharCode(65 + idx),
      }));

      questions.push({
        id: `lec-${deck.lectureNumber}-pm-${qCounter}`,
        lectureNumber: deck.lectureNumber,
        subject: deck.subject,
        source: 'lecture',
        sourceLabel: `लेक्चर ${String(deck.lectureNumber).padStart(2, '0')} · स्लाइड ${slide.slideNumber}`,
        topic: simplifyHindiText(slide.topic),
        question: questionText,
        options,
        correctAnswerSummary: simplifyHindiText(pyq.answer),
        mainExplanation: correctExplanation,
        examTag: 'RRB NTPC / SSC PYQ',
      });
    }
  }

  return questions;
}

export function calculatePostmortemStats(
  questions: PostmortemPyqQuestion[],
  attempts: Record<string, PyqPracticeAttempt>
): {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  accuracyPct: number;
} {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const attempt = attempts[q.id];
    if (attempt) {
      answered += 1;
      if (attempt.isCorrect) correct += 1;
    }
  }
  const wrong = answered - correct;
  const accuracyPct = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return {
    total: questions.length,
    answered,
    correct,
    wrong,
    accuracyPct,
  };
}

// LocalStorage persistence for uploaded PDF PYQs & per-user quiz attempts
const PDF_SOURCES_KEY = 'parmar_pyq_pdf_sources_v2';
const PDF_QUESTIONS_KEY = 'parmar_pyq_pdf_questions_v2';
const PYQ_ATTEMPTS_KEY = 'parmar_pyq_attempts_v2';

export function loadUploadedPdfSources(): UploadedPdfSource[] {
  try {
    const raw = window.localStorage.getItem(PDF_SOURCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UploadedPdfSource[]) : [];
  } catch {
    return [];
  }
}

export function saveUploadedPdfSources(sources: UploadedPdfSource[]): void {
  try {
    window.localStorage.setItem(PDF_SOURCES_KEY, JSON.stringify(sources));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCustomPdfQuestions(): PostmortemPyqQuestion[] {
  try {
    const raw = window.localStorage.getItem(PDF_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PostmortemPyqQuestion[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomPdfQuestions(questions: PostmortemPyqQuestion[]): void {
  try {
    window.localStorage.setItem(PDF_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPyqAttempts(uid?: string | null): Record<string, PyqPracticeAttempt> {
  try {
    const key = uid ? `${PYQ_ATTEMPTS_KEY}_${uid}` : `${PYQ_ATTEMPTS_KEY}_guest`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PyqPracticeAttempt>) : {};
  } catch {
    return {};
  }
}

export function savePyqAttempts(
  attempts: Record<string, PyqPracticeAttempt>,
  uid?: string | null
): void {
  try {
    const key = uid ? `${PYQ_ATTEMPTS_KEY}_${uid}` : `${PYQ_ATTEMPTS_KEY}_guest`;
    window.localStorage.setItem(key, JSON.stringify(attempts));
  } catch {
    // ignore storage quota errors
  }
}
