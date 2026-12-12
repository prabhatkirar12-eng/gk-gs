import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  LectureDeck,
  LectureManifestEntry,
  PostmortemPyqQuestion,
  PyqPracticeAttempt,
  UploadedPdfSource,
} from '../types/lecture';
import {
  buildLecturePostmortemQuestions,
  calculatePostmortemStats,
} from '../utils/postmortemEngine';
import { getSubjectTheme } from '../utils/subjectTheme';
import { PdfPyqUploader } from './PdfPyqUploader';

interface PostmortemPyqStudioProps {
  deck: LectureDeck;
  manifest: LectureManifestEntry[];
  customPdfQuestions: PostmortemPyqQuestion[];
  aiExtraQuestions: PostmortemPyqQuestion[];
  uploadedPdfs: UploadedPdfSource[];
  attempts: Record<string, PyqPracticeAttempt>;
  onRecordAttempt: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onResetLectureAttempts: (questionIds: string[]) => void;
  onAddParsedPdfQuestions: (
    source: UploadedPdfSource,
    questions: PostmortemPyqQuestion[]
  ) => void;
  onRemovePdfSource: (sourceId: string) => void;
  onAddAiQuestions: (questions: PostmortemPyqQuestion[]) => void;
  onOpenAskAi: (preset?: string) => void;
  onOpenMappedLecture?: (lectureNumber: number) => void;
}

export function PostmortemPyqStudio({
  deck,
  manifest,
  customPdfQuestions,
  aiExtraQuestions,
  uploadedPdfs,
  attempts,
  onRecordAttempt,
  onResetLectureAttempts,
  onAddParsedPdfQuestions,
  onRemovePdfSource,
  onAddAiQuestions,
  onOpenAskAi,
  onOpenMappedLecture,
}: PostmortemPyqStudioProps) {
  const theme = getSubjectTheme(deck.subject);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'pdf' | 'wrong'>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showPdfUploader, setShowPdfUploader] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const builtInQuestions = useMemo(() => buildLecturePostmortemQuestions(deck), [deck]);

  const lecturePdfQuestions = useMemo(
    () => customPdfQuestions.filter((q) => q.lectureNumber === deck.lectureNumber),
    [customPdfQuestions, deck.lectureNumber]
  );

  const lectureAiQuestions = useMemo(
    () => aiExtraQuestions.filter((q) => q.lectureNumber === deck.lectureNumber),
    [aiExtraQuestions, deck.lectureNumber]
  );

  const allQuestions = useMemo(
    () => [...lecturePdfQuestions, ...lectureAiQuestions, ...builtInQuestions],
    [lecturePdfQuestions, lectureAiQuestions, builtInQuestions]
  );

  const filteredQuestions = useMemo(() => {
    if (sourceFilter === 'pdf') return lecturePdfQuestions;
    if (sourceFilter === 'wrong') {
      return allQuestions.filter((q) => {
        const a = attempts[q.id];
        return a && !a.isCorrect;
      });
    }
    return allQuestions;
  }, [sourceFilter, lecturePdfQuestions, allQuestions, attempts]);

  const safeIdx =
    filteredQuestions.length > 0
      ? Math.min(Math.max(0, currentIdx), filteredQuestions.length - 1)
      : 0;
  const activeQ = filteredQuestions[safeIdx] ?? null;
  const activeAttempt = activeQ ? attempts[activeQ.id] : undefined;

  const stats = useMemo(
    () => calculatePostmortemStats(allQuestions, attempts),
    [allQuestions, attempts]
  );

  const handleGenerateAiPostmortem = async () => {
    if (generatingAi) return;
    setGeneratingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/pyq-postmortem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lectureNumber: deck.lectureNumber,
          subject: deck.subject,
          hindiTitle: deck.hindiTitle,
          topicsCovered: deck.topicsCovered,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        questions?: PostmortemPyqQuestion[];
        error?: string;
      };
      if (!res.ok || !payload.questions || payload.questions.length === 0) {
        throw new Error(payload.error || 'AI से पोस्टमार्टम सवाल नहीं बन पाए।');
      }
      onAddAiQuestions(payload.questions);
      setSourceFilter('all');
      setCurrentIdx(lecturePdfQuestions.length);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'AI पोस्टमार्टम बनाने में समस्या आई।'
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Postmortem Studio Header & Live Accuracy */}
      <div
        className="rounded-3xl p-5 sm:p-6 border space-y-5"
        style={{
          background: `linear-gradient(145deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
          borderColor: theme.borderHex,
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p
              className="font-hindi text-xs font-extrabold tracking-wide"
              style={{ color: theme.accentHex }}
            >
              लेक्चर {String(deck.lectureNumber).padStart(2, '0')} के बाद PYQ अभ्यास · पोस्टमार्टम स्टाइल
            </p>
            <h2 className="font-hindi text-xl sm:text-2xl font-extrabold text-[#25151E]">
              1 सही उत्तर + बाकी 4 विकल्प किससे जुड़े हैं?
            </h2>
            <p className="font-hindi text-xs sm:text-sm text-[#513342]">
              हर सवाल में 5 विकल्प हैं — जवाब चुनते ही पूरे 5 विकल्पों का आसान हिंदी में पोस्टमार्टम खुल जाएगा।
            </p>
          </div>

          {/* Unboxed KPI strip */}
          <div className="flex flex-wrap items-center gap-5 sm:gap-7 font-mono-num">
            <div>
              <p className="font-hindi text-[11px] font-semibold text-[#6E4A5C]">कुल सवाल</p>
              <p className="text-xl font-extrabold text-[#25151E]">{stats.total}</p>
            </div>
            <div>
              <p className="font-hindi text-[11px] font-semibold text-[#6E4A5C]">हल किए</p>
              <p className="text-xl font-extrabold text-[#25151E]">
                {stats.answered}/{stats.total}
              </p>
            </div>
            <div>
              <p className="font-hindi text-[11px] font-semibold text-[#136F4B]">सही</p>
              <p className="text-xl font-extrabold text-[#136F4B]">{stats.correct}</p>
            </div>
            <div>
              <p className="font-hindi text-[11px] font-semibold text-[#6E4A5C]">सटीकता</p>
              <p className="text-xl font-extrabold" style={{ color: theme.accentHex }}>
                {stats.accuracyPct}%
              </p>
            </div>
          </div>
        </div>

        {/* Action & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6CFD7]/70">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `सभी सवाल (${allQuestions.length})` },
                { id: 'pdf', label: `मेरी PDF से (${lecturePdfQuestions.length})` },
                { id: 'wrong', label: `ग़लत हुए (${stats.wrong})` },
              ] as const
            ).map((tab) => {
              const active = sourceFilter === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setSourceFilter(tab.id);
                    setCurrentIdx(0);
                  }}
                  className={`px-3.5 py-2 font-hindi text-xs font-bold whitespace-nowrap cursor-pointer rounded-xl transition-all ${
                    active ? 'text-[#25151E] shadow-sm' : 'clay-btn-soft text-[#513342]'
                  }`}
                  style={
                    active
                      ? {
                          background: theme.buttonGradientCss,
                          border: `1px solid ${theme.borderHex}`,
                        }
                      : undefined
                  }
                >
                  {tab.label}
                </motion.button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowPdfUploader((v) => !v)}
              className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
              {showPdfUploader ? 'PDF पैनल बंद करें' : 'PYQ PDF अपलोड करें'}
            </motion.button>

            <motion.button
              type="button"
              disabled={generatingAi}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void handleGenerateAiPostmortem()}
              className="clay-btn-primary px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
              style={{ background: theme.buttonGradientCss }}
            >
              {generatingAi ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {generatingAi ? 'तैयार हो रहा है...' : 'AI से नए पोस्टमार्टम सवाल'}
            </motion.button>

            {stats.answered > 0 && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onResetLectureAttempts(allQuestions.map((q) => q.id));
                  setCurrentIdx(0);
                }}
                className="clay-btn-soft px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                रीसेट
              </motion.button>
            )}
          </div>
        </div>

        {aiError && (
          <div className="rounded-2xl border border-[#F3B09D] bg-[#FFF2EE] px-4 py-3 flex items-center gap-2 font-hindi text-xs font-semibold text-[#9A3412]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}
      </div>

      {/* Collapsible PDF Uploader Panel */}
      <AnimatePresence initial={false}>
        {showPdfUploader && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <PdfPyqUploader
              manifest={manifest}
              defaultLectureNumber={deck.lectureNumber}
              uploadedPdfs={uploadedPdfs}
              onAddParsedQuestions={onAddParsedPdfQuestions}
              onRemovePdfSource={onRemovePdfSource}
              onOpenMappedLecture={onOpenMappedLecture}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Question Stage */}
      {!activeQ ? (
        <div className="clay-card p-8 text-center space-y-3">
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: theme.accentHex }} />
          <h3 className="font-hindi text-lg font-bold text-[#25151E]">
            {sourceFilter === 'pdf'
              ? 'इस लेक्चर में अभी आपकी PDF से कोई सवाल नहीं है'
              : sourceFilter === 'wrong'
                ? 'बहुत बढ़िया! इस लेक्चर में अभी कोई सवाल ग़लत नहीं है'
                : 'इस लेक्चर के लिए कोई PYQ उपलब्ध नहीं है'}
          </h3>
          <p className="font-hindi text-sm text-[#513342]">
            {sourceFilter === 'pdf'
              ? 'ऊपर "PYQ PDF अपलोड करें" बटन से अपनी दोनों PYQ PDF जोड़ें या "सभी सवाल" पर जाएँ।'
              : 'ऊपर "सभी सवाल" टैब चुनकर अभ्यास जारी रखें।'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {sourceFilter === 'pdf' && (
              <button
                type="button"
                onClick={() => setShowPdfUploader(true)}
                className="clay-btn-primary px-4 py-2 font-hindi text-xs font-bold cursor-pointer"
                style={{ background: theme.buttonGradientCss }}
              >
                PDF अपलोड करें
              </button>
            )}
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className="clay-btn-soft px-4 py-2 font-hindi text-xs font-bold cursor-pointer"
            >
              सभी सवाल देखें
            </button>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeQ.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="clay-card p-5 sm:p-8 space-y-6"
          >
            {/* Question Metadata + Ask AI shortcut */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-hindi text-xs font-bold text-[#513342]">
                <span className="font-mono-num font-extrabold" style={{ color: theme.accentHex }}>
                  प्रश्न {safeIdx + 1} / {filteredQuestions.length}
                </span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{activeQ.sourceLabel}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{activeQ.topic}</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenAskAi(
                    `इस सवाल का पूरा पोस्टमार्टम एकदम आसान हिंदी में समझाएँ:\n"${activeQ.question}"\nसही उत्तर: ${activeQ.correctAnswerSummary}`
                  )
                }
                className="clay-btn-soft px-3 py-1.5 font-hindi text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                AI से और गहराई से समझें
              </button>
            </div>

            {/* Question Prompt */}
            <h3 className="font-hindi text-lg sm:text-xl font-extrabold text-[#25151E] leading-relaxed">
              {activeQ.question}
            </h3>

            {/* 5 Options Grid (A, B, C, D, E) */}
            <div className="space-y-2.5">
              {activeQ.options.map((opt, idx) => {
                const isPicked = activeAttempt?.selectedIndex === idx;
                const answered = Boolean(activeAttempt);
                const showAsRight = answered && opt.isCorrect;
                const showAsWrong = answered && isPicked && !opt.isCorrect;

                let cardStyle = 'clay-inset hover:bg-[#FAF3F5] text-[#25151E]';
                if (showAsRight) {
                  cardStyle = 'bg-[#E6F7EF] border-2 border-[#136F4B] text-[#104A33] shadow-sm';
                } else if (showAsWrong) {
                  cardStyle = 'bg-[#FFF0EB] border-2 border-[#C2410C] text-[#7C2D12] shadow-sm';
                } else if (answered) {
                  cardStyle = 'bg-[#F7F2F4] border border-[#E6D6DC] text-[#513342]';
                }

                return (
                  <motion.button
                    key={opt.label}
                    type="button"
                    whileHover={answered ? undefined : { x: 4 }}
                    whileTap={answered ? undefined : { scale: 0.99 }}
                    onClick={() => onRecordAttempt(activeQ.id, idx, opt.isCorrect)}
                    className={`w-full text-left px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3 transition-all cursor-pointer ${cardStyle}`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="w-7 h-7 rounded-xl font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background: showAsRight
                            ? '#136F4B'
                            : showAsWrong
                              ? '#C2410C'
                              : theme.softHex,
                          color: showAsRight || showAsWrong ? '#FFFFFF' : theme.accentDeepHex,
                        }}
                      >
                        {opt.label}
                      </span>
                      <span className="font-hindi text-sm sm:text-[15px] font-semibold leading-relaxed">
                        {opt.text}
                      </span>
                    </div>

                    {showAsRight && (
                      <span className="inline-flex items-center gap-1 font-hindi text-xs font-extrabold text-[#136F4B] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        सही जवाब
                      </span>
                    )}
                    {showAsWrong && (
                      <span className="inline-flex items-center gap-1 font-hindi text-xs font-extrabold text-[#C2410C] shrink-0">
                        <XCircle className="w-4 h-4" />
                        आपका चुनाव (ग़लत)
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Postmortem Analysis Panel (Reveals immediately after picking any option) */}
            <AnimatePresence initial={false}>
              {activeAttempt && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl border p-5 sm:p-6 space-y-5"
                  style={{
                    background: '#FFFFFF',
                    borderColor: theme.borderHex,
                  }}
                >
                  {/* Overall Verdict */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8D8DE]">
                    <div className="space-y-1">
                      <p className="font-hindi text-sm sm:text-base font-extrabold text-[#136F4B] flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        पोस्टमार्टम विश्लेषण — सही उत्तर: {activeQ.correctAnswerSummary}
                      </p>
                      <p className="font-hindi text-sm text-[#25151E]">
                        {activeQ.mainExplanation}
                      </p>
                    </div>
                  </div>

                  {/* 5-Option Breakdown: 1 Correct + 4 Other Options */}
                  <div className="space-y-3">
                    <h4 className="font-hindi text-xs sm:text-sm font-extrabold text-[#25151E]">
                      बाकी 4 विकल्प किससे संबंधित हैं? (पूरा 5-विकल्प पोस्टमार्टम):
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeQ.options.map((opt, oIdx) => (
                        <motion.div
                          key={opt.label}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: oIdx * 0.04 }}
                          className={`rounded-2xl border p-4 space-y-1.5 ${
                            opt.isCorrect
                              ? 'md:col-span-2 bg-[#ECF9F2] border-[#8AD3B2]'
                              : 'bg-[#FAF6F8] border-[#E8D9DF]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-hindi text-xs font-extrabold text-[#25151E]">
                              विकल्प {opt.label}: {opt.text}
                            </span>
                            <span
                              className={`font-hindi text-[11px] font-extrabold shrink-0 ${
                                opt.isCorrect ? 'text-[#136F4B]' : 'text-[#6E4A5C]'
                              }`}
                            >
                              {opt.isCorrect ? '✓ सही उत्तर' : 'किससे जुड़ा है?'}
                            </span>
                          </div>
                          <p className="font-hindi text-xs sm:text-sm text-[#3F2632] leading-relaxed">
                            {opt.relatedNote}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Prev / Next Question Navigation */}
            <div className="pt-3 border-t border-[#E6CFD7]/70 flex items-center justify-between gap-4">
              <motion.button
                type="button"
                disabled={safeIdx === 0}
                whileHover={safeIdx === 0 ? undefined : { x: -2 }}
                whileTap={safeIdx === 0 ? undefined : { scale: 0.96 }}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="clay-btn-soft px-4 py-2.5 font-hindi text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                पिछला सवाल
              </motion.button>

              <motion.button
                type="button"
                disabled={safeIdx >= filteredQuestions.length - 1}
                whileHover={safeIdx >= filteredQuestions.length - 1 ? undefined : { x: 2 }}
                whileTap={safeIdx >= filteredQuestions.length - 1 ? undefined : { scale: 0.96 }}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(filteredQuestions.length - 1, i + 1))
                }
                className="clay-btn-primary px-5 py-2.5 font-hindi text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                style={{ background: theme.buttonGradientCss }}
              >
                अगला सवाल
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Compact Question Jump Grid */}
            <div className="flex flex-wrap gap-2 pt-2">
              {filteredQuestions.map((q, idx) => {
                const att = attempts[q.id];
                const isActive = idx === safeIdx;
                let pillClass = 'clay-inset text-[#513342]';
                if (att?.isCorrect) pillClass = 'bg-[#D6F5E5] text-[#136F4B] border border-[#8AD3B2]';
                else if (att && !att.isCorrect)
                  pillClass = 'bg-[#FFE7DF] text-[#C2410C] border border-[#F5B096]';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-9 h-9 rounded-xl font-mono-num text-xs font-extrabold cursor-pointer transition-transform ${pillClass} ${
                      isActive ? 'ring-2 ring-offset-1 ring-[#25151E] scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
