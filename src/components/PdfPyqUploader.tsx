import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  LectureDeck,
  LectureManifestEntry,
  PostmortemOption,
  PostmortemPyqQuestion,
  UploadedPdfSource,
} from '../types/lecture';
import { buildLecturePostmortemQuestions } from '../utils/postmortemEngine';
import {
  matchQuestionToLecture,
  resolveLectureForParsedQuestion,
  summarizeLectureBreakdown,
} from '../utils/pyqLectureMapper';
import { getSubjectTheme } from '../utils/subjectTheme';
import { loadLectureDeck } from '../data/loader';

interface PdfPyqUploaderProps {
  manifest: LectureManifestEntry[];
  defaultLectureNumber: number;
  uploadedPdfs: UploadedPdfSource[];
  onAddParsedQuestions: (
    source: UploadedPdfSource,
    questions: PostmortemPyqQuestion[]
  ) => void;
  onRemovePdfSource: (sourceId: string) => void;
  onOpenMappedLecture?: (lectureNumber: number) => void;
}

interface ParsedTextBlock {
  question: string;
  inlineOptions: string[];
  answerHint: string;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('फ़ाइल पढ़ने में दिक्कत आई।'));
    reader.readAsDataURL(file);
  });
}

function extractQuestionBlocksFromText(rawText: string): ParsedTextBlock[] {
  const rawLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const blocks: ParsedTextBlock[] = [];
  let current: ParsedTextBlock | null = null;

  const isQuestionStart = (line: string) =>
    /^(?:Q\.?\s*\d+|प्रश्न\s*\d+|\d+\s*[.)])/i.test(line) ||
    (line.includes('?') && !/^(?:[A-E]|[अ-ड])[.)]/i.test(line));
  const optionMatchRe = /^(?:\(?([A-E])\)?[.)]|\(?([क-ङ])\)?[.)])\s*(.+)$/i;
  const answerMatchRe = /^(?:Ans(?:wer)?|उत्तर|सही\s*उत्तर|जवाब)\s*[:：-]?\s*(.+)$/i;

  for (const line of rawLines) {
    const ansMatch = line.match(answerMatchRe);
    if (ansMatch && current) {
      current.answerHint = ansMatch[1].trim();
      continue;
    }

    const optMatch = line.match(optionMatchRe);
    if (optMatch && current) {
      const optText = (optMatch[3] ?? '').trim();
      if (optText) current.inlineOptions.push(optText);
      continue;
    }

    if (isQuestionStart(line)) {
      if (current && current.question.length >= 10) {
        blocks.push(current);
      }
      current = {
        question: line.replace(/^(?:Q\.?\s*\d+|प्रश्न\s*\d+|\d+)\s*[.)]?\s*/i, '').trim(),
        inlineOptions: [],
        answerHint: '',
      };
    } else if (current) {
      // Continuation of question text if options haven't started
      if (current.inlineOptions.length === 0 && current.question.length < 260) {
        current.question = `${current.question} ${line}`.trim();
      }
    } else if (line.length >= 14) {
      blocks.push({ question: line, inlineOptions: [], answerHint: '' });
    }
  }

  if (current && current.question.length >= 10) {
    blocks.push(current);
  }

  return blocks.slice(0, 35);
}

async function buildFallbackQuestionsFromText(
  rawText: string,
  fileName: string,
  targetLectureNumber: number,
  mappingMode: 'auto' | 'pin',
  manifest: LectureManifestEntry[]
): Promise<PostmortemPyqQuestion[]> {
  const blocks = extractQuestionBlocksFromText(rawText);
  if (blocks.length === 0) return [];

  const deckCache = new Map<number, LectureDeck | null>();
  const poolCache = new Map<number, PostmortemPyqQuestion[]>();

  const getDeckPool = async (lecNum: number) => {
    if (!deckCache.has(lecNum)) {
      const loaded = await loadLectureDeck(lecNum).catch(() => null);
      deckCache.set(lecNum, loaded);
      poolCache.set(lecNum, loaded ? buildLecturePostmortemQuestions(loaded) : []);
    }
    return poolCache.get(lecNum) ?? [];
  };

  const results: PostmortemPyqQuestion[] = [];
  const labels = ['A', 'B', 'C', 'D', 'E'] as const;

  for (let idx = 0; idx < blocks.length; idx++) {
    const block = blocks[idx];
    const matched =
      mappingMode === 'pin'
        ? { lectureNumber: targetLectureNumber, matchedKeywords: [] as string[] }
        : matchQuestionToLecture(block.question, block.answerHint, '', manifest);

    const resolved = resolveLectureForParsedQuestion({
      question: block.question,
      answer: block.answerHint,
      aiLectureNumber: matched.lectureNumber,
      manifest,
      fallbackLectureNumber: targetLectureNumber,
      pinToSingleLecture: mappingMode === 'pin',
    });

    const deckPool = await getDeckPool(resolved.lectureNumber);
    const meta = manifest.find((m) => m.lectureNumber === resolved.lectureNumber) ?? manifest[0];
    const template = deckPool[idx % Math.max(1, deckPool.length)];

    let options: PostmortemOption[];
    if (block.inlineOptions.length >= 2) {
      const answerNorm = block.answerHint.toLowerCase();
      const baseOpts = block.inlineOptions.slice(0, 5);
      let correctIdx = baseOpts.findIndex(
        (opt, oIdx) =>
          answerNorm &&
          (opt.toLowerCase().includes(answerNorm) ||
            answerNorm.includes(opt.toLowerCase()) ||
            answerNorm.startsWith(labels[oIdx].toLowerCase()))
      );
      if (correctIdx < 0) correctIdx = 0;

      const paddedTexts = [...baseOpts];
      let poolShift = 0;
      while (paddedTexts.length < 5) {
        const extra = template?.options?.[poolShift % (template.options.length || 1)]?.text;
        paddedTexts.push(extra || `${meta?.hindiSubject ?? 'संबंधित विषय'} का अन्य तथ्य ${paddedTexts.length + 1}`);
        poolShift += 1;
      }

      options = paddedTexts.slice(0, 5).map((text, oIdx) => ({
        label: labels[oIdx],
        text,
        isCorrect: oIdx === correctIdx,
        relatedNote:
          oIdx === correctIdx
            ? `यह इस प्रश्न का सही उत्तर है (${meta?.hindiSubject ?? resolved.subject} · लेक्चर ${String(resolved.lectureNumber).padStart(2, '0')})।`
            : `यह विकल्प ${meta?.hindiSubject ?? resolved.subject} के अन्य संबंधित तथ्य या परीक्षा भ्रामक विकल्प से जुड़ा है।`,
        relatedTopic: resolved.matchedTopic ?? meta?.topicsCovered?.[0],
      }));
    } else if (template) {
      options = template.options;
    } else {
      options = [
        {
          label: 'A',
          text: block.answerHint || 'इस प्रश्न का मुख्य सही उत्तर',
          isCorrect: true,
          relatedNote: `यह विकल्प लेक्चर ${String(resolved.lectureNumber).padStart(2, '0')} (${meta?.hindiSubject ?? resolved.subject}) के मुख्य तथ्य से जुड़ा है।`,
        },
        {
          label: 'B',
          text: 'इसी विषय से जुड़ा दूसरा तथ्य',
          isCorrect: false,
          relatedNote: 'यह इसी अध्याय के दूसरे जुड़े हुए संदर्भ से संबंधित है।',
        },
        {
          label: 'C',
          text: 'मिलता-जुलता अन्य नियम/घटना',
          isCorrect: false,
          relatedNote: 'यह परीक्षा में भ्रम पैदा करने वाले मिलते-जुलते विषय से जुड़ा है।',
        },
        {
          label: 'D',
          text: 'अलग कालखंड या श्रेणी का विकल्प',
          isCorrect: false,
          relatedNote: 'यह किसी दूसरी ऐतिहासिक/भौगोलिक या वैज्ञानिक श्रेणी से जुड़ा है।',
        },
        {
          label: 'E',
          text: 'अन्य संबंधित परीक्षा तथ्य',
          isCorrect: false,
          relatedNote: 'यह संबंधित विषय के अतिरिक्त तथ्य को दर्शाता है।',
        },
      ];
    }

    const topicLabel =
      matched.matchedKeywords.length > 0
        ? matched.matchedKeywords.slice(0, 2).join(' · ')
        : meta?.topicsCovered?.[0] ?? 'अपलोड किया गया PYQ';

    results.push({
      id: `pdf-local-${Date.now()}-${idx}`,
      lectureNumber: resolved.lectureNumber,
      subject: resolved.subject,
      source: 'pdf',
      sourceLabel: `PDF: ${fileName}`,
      topic: topicLabel,
      question: block.question,
      options,
      correctAnswerSummary:
        block.answerHint || options.find((o) => o.isCorrect)?.text || '',
      mainExplanation: `यह सवाल "${fileName}" से लेक्चर ${String(resolved.lectureNumber).padStart(2, '0')} (${meta?.hindiSubject ?? resolved.subject}) में जोड़ा गया है।`,
      examTag: 'आपकी PYQ PDF से',
    });
  }

  return results;
}

export function PdfPyqUploader({
  manifest,
  defaultLectureNumber,
  uploadedPdfs,
  onAddParsedQuestions,
  onRemovePdfSource,
  onOpenMappedLecture,
}: PdfPyqUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mappingMode, setMappingMode] = useState<'auto' | 'pin'>('auto');
  const [selectedLecture, setSelectedLecture] = useState<number>(defaultLectureNumber);
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastMappedBreakdown, setLastMappedBreakdown] = useState<
    { lectureNumber: number; count: number }[]
  >([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const lectureSummaryList = manifest.map((m) => ({
    lectureNumber: m.lectureNumber,
    subject: m.subject,
    hindiTitle: m.hindiTitle,
    topicsCovered: m.topicsCovered,
  }));

  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    setLastMappedBreakdown([]);

    let totalAdded = 0;
    const combinedQuestions: PostmortemPyqQuestion[] = [];

    try {
      for (const file of fileArray) {
        const isTxt =
          file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
        const isPdf =
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

        if (!isPdf && !isTxt) {
          throw new Error(`"${file.name}" मान्य नहीं है — कृपया केवल PDF या TXT फ़ाइल चुनें।`);
        }
        if (file.size > 14 * 1024 * 1024) {
          throw new Error(`"${file.name}" 14 MB से बड़ी है। कृपया छोटी PDF अपलोड करें।`);
        }

        let questions: PostmortemPyqQuestion[] = [];

        if (isTxt) {
          const textContent = await file.text();
          const res = await fetch('/api/parse-pyq-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: 'text/plain',
              rawText: textContent,
              targetLectureNumber: selectedLecture,
              mappingMode,
              lecturesSummary: lectureSummaryList,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { questions?: PostmortemPyqQuestion[] };
            questions = data.questions ?? [];
          } else {
            questions = await buildFallbackQuestionsFromText(
              textContent,
              file.name,
              selectedLecture,
              mappingMode,
              manifest
            );
          }
        } else {
          const base64Data = await readFileAsBase64(file);
          const res = await fetch('/api/parse-pyq-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: 'application/pdf',
              base64Data,
              targetLectureNumber: selectedLecture,
              mappingMode,
              lecturesSummary: lectureSummaryList,
            }),
          });
          const payload = (await res.json().catch(() => ({}))) as {
            questions?: PostmortemPyqQuestion[];
            error?: string;
          };
          if (!res.ok || !payload.questions || payload.questions.length === 0) {
            throw new Error(
              payload.error || `"${file.name}" से सवाल निकालने में समस्या आई।`
            );
          }
          questions = payload.questions;
        }

        const sourceId = `pdf-src-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const taggedQuestions = questions.map((q, idx) => {
          const resolved = resolveLectureForParsedQuestion({
            question: q.question,
            answer: q.correctAnswerSummary,
            topicHint: q.topic,
            aiLectureNumber: q.lectureNumber,
            manifest,
            fallbackLectureNumber: selectedLecture,
            pinToSingleLecture: mappingMode === 'pin',
          });
          return {
            ...q,
            id: `${sourceId}-q-${idx}`,
            lectureNumber: resolved.lectureNumber,
            subject: resolved.subject,
            sourceLabel: `PDF: ${file.name}`,
          };
        });

        const breakdown = summarizeLectureBreakdown(taggedQuestions);

        const sourceMeta: UploadedPdfSource = {
          id: sourceId,
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
          questionCount: taggedQuestions.length,
          sizeBytes: file.size,
          lectureBreakdown: breakdown.lectureCounts,
        };

        onAddParsedQuestions(sourceMeta, taggedQuestions);
        combinedQuestions.push(...taggedQuestions);
        totalAdded += taggedQuestions.length;
      }

      const overallBreakdown = summarizeLectureBreakdown(combinedQuestions);
      setLastMappedBreakdown(overallBreakdown.sortedLectures);
      setStatusMessage(
        `बढ़िया! ${fileArray.length} फ़ाइल से कुल ${totalAdded} पोस्टमार्टम PYQ सवाल ${overallBreakdown.sortedLectures.length} सही लेक्चरों में जुड़ गए हैं।`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'PDF अपलोड करते समय त्रुटि हुई।'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePastedSubmit = async () => {
    const trimmed = pastedText.trim();
    if (!trimmed || uploading) return;
    setUploading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    setLastMappedBreakdown([]);

    try {
      let questions: PostmortemPyqQuestion[] = [];
      const res = await fetch('/api/parse-pyq-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: 'पेस्ट किए गए PYQ',
          mimeType: 'text/plain',
          rawText: trimmed,
          targetLectureNumber: selectedLecture,
          mappingMode,
          lecturesSummary: lectureSummaryList,
        }),
      });
      if (res.ok) {
        const payload = (await res.json()) as { questions?: PostmortemPyqQuestion[] };
        questions = payload.questions ?? [];
      } else {
        questions = await buildFallbackQuestionsFromText(
          trimmed,
          'पेस्ट किए गए PYQ',
          selectedLecture,
          mappingMode,
          manifest
        );
      }

      if (questions.length === 0) {
        throw new Error('कृपया कम से कम 1 पूरा सवाल पेस्ट करें।');
      }

      const sourceId = `pdf-paste-${Date.now()}`;
      const tagged = questions.map((q, i) => {
        const resolved = resolveLectureForParsedQuestion({
          question: q.question,
          answer: q.correctAnswerSummary,
          topicHint: q.topic,
          aiLectureNumber: q.lectureNumber,
          manifest,
          fallbackLectureNumber: selectedLecture,
          pinToSingleLecture: mappingMode === 'pin',
        });
        return {
          ...q,
          id: `${sourceId}-q-${i}`,
          lectureNumber: resolved.lectureNumber,
          subject: resolved.subject,
          sourceLabel: 'मेरा PYQ सेट',
        };
      });

      const breakdown = summarizeLectureBreakdown(tagged);

      onAddParsedQuestions(
        {
          id: sourceId,
          fileName: 'पेस्ट किए गए PYQ प्रश्न',
          uploadedAt: new Date().toISOString(),
          questionCount: tagged.length,
          sizeBytes: trimmed.length,
          lectureBreakdown: breakdown.lectureCounts,
        },
        tagged
      );

      setPastedText('');
      setPasteMode(false);
      setLastMappedBreakdown(breakdown.sortedLectures);
      setStatusMessage(
        `${tagged.length} पोस्टमार्टम PYQ सवाल ${breakdown.sortedLectures.length} सही लेक्चरों में मैप हो गए!`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'सवाल जोड़ने में त्रुटि हुई।');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void processFiles(e.target.files);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFiles(e.dataTransfer.files);
    }
  };

  const renderLectureBadgeList = (items: { lectureNumber: number; count: number }[]) => (
    <div className="flex flex-wrap gap-2 pt-2">
      {items.map(({ lectureNumber, count }) => {
        const meta = manifest.find((m) => m.lectureNumber === lectureNumber);
        const subjTheme = getSubjectTheme(meta?.subject);
        const label = `लेक्चर ${String(lectureNumber).padStart(2, '0')} · ${subjTheme.shortHindi} (${count})`;
        return onOpenMappedLecture ? (
          <button
            key={lectureNumber}
            type="button"
            onClick={() => onOpenMappedLecture(lectureNumber)}
            className="px-3 py-1.5 rounded-xl font-hindi text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-[1.03]"
            style={{
              backgroundColor: subjTheme.softHex,
              color: subjTheme.accentDeepHex,
              border: `1px solid ${subjTheme.borderHex}`,
            }}
          >
            <span>{label}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        ) : (
          <span
            key={lectureNumber}
            className="px-3 py-1.5 rounded-xl font-hindi text-xs font-bold inline-flex items-center gap-1"
            style={{
              backgroundColor: subjTheme.softHex,
              color: subjTheme.accentDeepHex,
              border: `1px solid ${subjTheme.borderHex}`,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="clay-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-hindi text-base sm:text-lg font-extrabold text-[#25151E] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--theme-accent)] shrink-0" />
            अपनी PYQ PDF जोड़ें (स्मार्ट लेक्चर-वार मैपिंग)
          </h3>
          <p className="font-hindi text-xs sm:text-sm text-[#513342]">
            अपनी दोनों PYQ PDF यहाँ अपलोड करें — हर सवाल के टॉपिक का विश्लेषण करके उसे सही लेक्चर (01 से 34) और 5-विकल्प पोस्टमार्टम से जोड़ा जाएगा।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPasteMode((v) => !v)}
          className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          {pasteMode ? 'PDF अपलोड पर जाएँ' : 'या सवाल टेक्स्ट पेस्ट करें'}
        </button>
      </div>

      {/* Mapping Mode Selector: Auto across all 34 lectures OR Pin to one */}
      <div className="clay-inset p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-hindi text-xs font-extrabold text-[#25151E] inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
            लेक्चर मैपिंग तरीका:
          </span>
          <button
            type="button"
            onClick={() => setMappingMode('auto')}
            className={`px-3.5 py-1.5 rounded-xl font-hindi text-xs font-bold cursor-pointer transition-all ${
              mappingMode === 'auto'
                ? 'bg-[#25151E] text-white shadow-sm'
                : 'clay-btn-soft text-[#513342]'
            }`}
          >
            अपने आप सही लेक्चर चुनें (34 लेक्चर विश्लेषण)
          </button>
          <button
            type="button"
            onClick={() => setMappingMode('pin')}
            className={`px-3.5 py-1.5 rounded-xl font-hindi text-xs font-bold cursor-pointer transition-all ${
              mappingMode === 'pin'
                ? 'bg-[#25151E] text-white shadow-sm'
                : 'clay-btn-soft text-[#513342]'
            }`}
          >
            एक तय लेक्चर में जोड़ें
          </button>
        </div>

        {mappingMode === 'pin' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="pdf-default-lecture"
              className="font-hindi text-xs font-bold text-[#513342]"
            >
              तय लेक्चर चुनें:
            </label>
            <select
              id="pdf-default-lecture"
              value={selectedLecture}
              onChange={(e) => setSelectedLecture(Number(e.target.value))}
              className="clay-inset px-3 py-2 text-xs font-bold font-hindi text-[#25151E] max-w-[340px] truncate cursor-pointer"
            >
              {manifest.map((item) => (
                <option key={item.lectureNumber} value={item.lectureNumber}>
                  लेक्चर {String(item.lectureNumber).padStart(2, '0')} — {item.hindiSubject}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="font-hindi text-xs text-[#513342]">
            हर सवाल को पढ़कर AI और टॉपिक मिलान इंजन तय करेगा कि वह राजव्यवस्था (01–06), भूगोल (07–12), इतिहास (13–24), अर्थशास्त्र (25–28), स्टैटिक जीके (29–32) या विज्ञान (33–34) के किस लेक्चर का है।
          </p>
        )}
      </div>

      {!pasteMode ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors space-y-3 ${
            isDragging
              ? 'border-[var(--theme-accent)] bg-[var(--theme-soft)]'
              : 'border-[#D7B8C3] bg-[#FBF6F8]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            multiple
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload PYQ PDF files"
          />
          <div className="w-12 h-12 rounded-2xl clay-inset mx-auto flex items-center justify-center">
            {uploading ? (
              <Loader2 className="w-6 h-6 text-[var(--theme-accent)] animate-spin" />
            ) : (
              <Upload className="w-6 h-6 text-[var(--theme-accent)]" />
            )}
          </div>
          <div className="space-y-1">
            <p className="font-hindi text-sm font-bold text-[#25151E]">
              {uploading
                ? 'आपकी PDF गहराई से पढ़कर सही लेक्चरों में मैप हो रही है...'
                : 'अपनी दोनों PYQ PDF यहाँ खींचकर छोड़ें या नीचे बटन से चुनें'}
            </p>
            <p className="font-hindi text-xs text-[#6E4A5C]">
              PDF और TXT दोनों फ़ाइलें चलेंगी (एक साथ 2 PDF चुन सकते हैं · प्रति PDF अधिकतम 40 सवाल)
            </p>
          </div>
          <motion.button
            type="button"
            disabled={uploading}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => fileInputRef.current?.click()}
            className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {uploading ? 'प्रोसेस हो रहा है...' : 'PDF फ़ाइल चुनें (1 या 2 PDF)'}
          </motion.button>
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            rows={5}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="अपनी PDF के PYQ सवाल यहाँ पेस्ट करें (जैसे: 1. अनुच्छेद 32 किससे जुड़ा है? 2. देवप्रयाग में कौन-सी नदियाँ मिलती हैं?) — हर सवाल अपने सही लेक्चर से जुड़ जाएगा।"
            className="w-full clay-inset p-3.5 font-hindi text-sm text-[#25151E] placeholder:text-[#6E4A5C] focus:outline-2 focus:outline-[var(--theme-accent)]"
          />
          <motion.button
            type="button"
            disabled={uploading || !pastedText.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => void handlePastedSubmit()}
            className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-55"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            सवाल विश्लेषित करें और सही लेक्चर में जोड़ें
          </motion.button>
        </div>
      )}

      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl border border-[#8AD3B2] bg-[#EAF8F1] px-4 py-3.5 space-y-1 font-hindi text-xs sm:text-sm font-semibold text-[#136F4B]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            {lastMappedBreakdown.length > 0 && renderLectureBadgeList(lastMappedBreakdown)}
          </motion.div>
        )}

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl border border-[#F3B09D] bg-[#FFF2EE] px-4 py-3 flex items-center gap-2.5 font-hindi text-xs sm:text-sm font-semibold text-[#9A3412]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploaded PDF list with lecture-wise breakdown */}
      {uploadedPdfs.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[#E6CFD7]">
          <p className="font-hindi text-xs font-bold text-[#513342]">
            अपलोड की गई PDF फ़ाइलें और लेक्चर-वार मैपिंग ({uploadedPdfs.length}):
          </p>
          <div className="grid grid-cols-1 gap-3">
            {uploadedPdfs.map((pdf) => {
              const breakdownEntries = pdf.lectureBreakdown
                ? Object.entries(pdf.lectureBreakdown)
                    .map(([lec, count]) => ({ lectureNumber: Number(lec), count }))
                    .sort((a, b) => a.lectureNumber - b.lectureNumber)
                : [];
              return (
                <div
                  key={pdf.id}
                  className="clay-inset px-4 py-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-hindi text-xs sm:text-sm font-extrabold text-[#25151E] truncate">
                        {pdf.fileName}
                      </p>
                      <p className="font-hindi text-[11px] text-[#513342] font-mono-num">
                        {pdf.questionCount} पोस्टमार्टम सवाल
                        {breakdownEntries.length > 0
                          ? ` · ${breakdownEntries.length} लेक्चर में जुड़े`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemovePdfSource(pdf.id)}
                      aria-label={`Remove ${pdf.fileName}`}
                      className="clay-btn-soft p-2 text-[#9A3412] hover:text-[#7C2D12] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {breakdownEntries.length > 0 && renderLectureBadgeList(breakdownEntries)}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
