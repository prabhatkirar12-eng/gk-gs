import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileUp,
  HelpCircle,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  LearningProgressState,
  LectureManifestEntry,
  PostmortemPyqQuestion,
  SubjectCategory,
  UploadedPdfSource,
} from '../types/lecture';
import { ClayToggle } from './ClayToggle';
import { getSubjectTheme } from '../utils/subjectTheme';
import { simplifyHindiText } from '../utils/easyHindi';
import type { EffectiveDeviceLayout } from '../utils/readingLayout';
import { PdfPyqUploader } from './PdfPyqUploader';

interface LecturesViewProps {
  manifest: LectureManifestEntry[];
  progress: LearningProgressState;
  selectedSubject: SubjectCategory | 'All';
  uploadedPdfs: UploadedPdfSource[];
  customPdfQuestions: PostmortemPyqQuestion[];
  onSelectSubject: (subject: SubjectCategory | 'All') => void;
  onOpenLecture: (lectureNumber: number, slideNumber?: number, tab?: 'slides' | 'pyq') => void;
  onToggleComplete: (lectureNumber: number, completed: boolean) => void;
  onAddParsedPdfQuestions: (
    source: UploadedPdfSource,
    questions: PostmortemPyqQuestion[]
  ) => void;
  onRemovePdfSource: (sourceId: string) => void;
  onOpenAskAi: (preset?: string) => void;
  effectiveLayout: EffectiveDeviceLayout;
}

const SUBJECT_FILTERS: (SubjectCategory | 'All')[] = [
  'All',
  'Polity',
  'Geography',
  'History',
  'Economics',
  'Static GK',
  'Science',
];

export function LecturesView({
  manifest,
  progress,
  selectedSubject,
  uploadedPdfs,
  customPdfQuestions,
  onSelectSubject,
  onOpenLecture,
  onToggleComplete,
  onAddParsedPdfQuestions,
  onRemovePdfSource,
  onOpenAskAi,
  effectiveLayout,
}: LecturesViewProps) {
  const isAndroid = effectiveLayout === 'android';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [showPdfPanel, setShowPdfPanel] = useState(false);

  const activeTheme = getSubjectTheme(selectedSubject);

  const filteredLectures = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.filter((item) => {
      if (selectedSubject !== 'All' && item.subject !== selectedSubject) return false;
      const isDone = progress.completedLectures.includes(item.lectureNumber);
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'pending' && isDone) return false;
      if (!q) return true;
      const numStr = String(item.lectureNumber);
      const padStr = numStr.padStart(2, '0');
      return (
        numStr === q ||
        padStr === q ||
        item.hindiTitle.toLowerCase().includes(q) ||
        simplifyHindiText(item.hindiTitle).toLowerCase().includes(q) ||
        item.originalTitle.toLowerCase().includes(q) ||
        item.hindiSubject.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.topicsCovered.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [manifest, selectedSubject, statusFilter, query, progress.completedLectures]);

  return (
    <main
      className={`mx-auto ${
        isAndroid
          ? 'max-w-[460px] px-3.5 py-5 space-y-6'
          : 'max-w-[1280px] px-4 sm:px-8 py-8 sm:py-10 space-y-8'
      }`}
    >
      {/* Header & Search Controls */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38 }}
        className="clay-surface p-6 sm:p-8 space-y-6"
        style={{
          background: `linear-gradient(145deg, #FFFFFF 0%, ${activeTheme.surfaceTintHex} 100%)`,
          borderColor: activeTheme.borderHex,
        }}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[#25151E]">
              सभी 34 लेक्चर और पोस्टमार्टम PYQ
            </h1>
            <p className="font-hindi text-sm text-[#513342]">
              हर लेक्चर अब आसान हिंदी में पढ़ें और उसके तुरंत बाद 5 विकल्पों वाले पोस्टमार्टम PYQ से अभ्यास करें
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-hindi text-xs font-semibold text-[#513342] font-mono-num">
              {filteredLectures.length} / {manifest.length} लेक्चर दिख रहे हैं
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPdfPanel((v) => !v)}
              className="clay-btn-soft px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" style={{ color: activeTheme.accentHex }} />
              {showPdfPanel
                ? 'PDF बॉक्स बंद करें'
                : `PYQ PDF जोड़ें (${uploadedPdfs.length})`}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenAskAi()}
              className="clay-btn-primary px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ background: activeTheme.buttonGradientCss }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI से पूछें
            </motion.button>
          </div>
        </div>

        {/* Search Input + Status Segmented Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 relative">
            <Search className="w-4 h-4 text-[#6E4A5C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="लेक्चर नंबर या विषय का नाम लिखकर खोजें..."
              aria-label="लेक्चर खोजें"
              className="w-full clay-inset pl-11 pr-10 py-3 font-hindi text-sm text-[#25151E] placeholder:text-[#6E4A5C] focus:outline-2 focus:outline-[var(--theme-accent)]"
            />
            {query && (
              <motion.button
                type="button"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuery('')}
                aria-label="खोज साफ़ करें"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6E4A5C] hover:text-[#25151E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </div>

          <div className="lg:col-span-5 flex items-center justify-start lg:justify-end gap-2">
            {(['all', 'pending', 'completed'] as const).map((status) => {
              const active = statusFilter === status;
              const label =
                status === 'all' ? 'सभी' : status === 'pending' ? 'बाकी' : 'पूरे हुए';
              return (
                <motion.button
                  key={status}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2.5 font-hindi text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer rounded-2xl transition-all ${
                    active ? 'text-[#25151E] shadow-sm' : 'clay-btn-soft text-[#513342]'
                  }`}
                  style={
                    active
                      ? {
                          background: activeTheme.buttonGradientCss,
                          border: `1px solid ${activeTheme.borderHex}`,
                        }
                      : undefined
                  }
                >
                  {label}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Multi-Color Subject Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {SUBJECT_FILTERS.map((subj) => {
            const active = selectedSubject === subj;
            const subjTheme = getSubjectTheme(subj);
            const count =
              subj === 'All'
                ? manifest.length
                : manifest.filter((m) => m.subject === subj).length;
            return (
              <motion.button
                key={subj}
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectSubject(subj)}
                className={`px-4 py-2 font-hindi text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer rounded-2xl transition-all ${
                  active ? 'text-[#25151E] shadow-sm' : 'clay-btn-soft text-[#513342]'
                }`}
                style={
                  active
                    ? {
                        background: subjTheme.buttonGradientCss,
                        border: `1px solid ${subjTheme.borderHex}`,
                      }
                    : undefined
                }
              >
                {subjTheme.shortHindi} ({count})
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* Collapsible PDF Uploader */}
      <AnimatePresence initial={false}>
        {showPdfPanel && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden"
          >
            <PdfPyqUploader
              manifest={manifest}
              defaultLectureNumber={filteredLectures[0]?.lectureNumber ?? 1}
              uploadedPdfs={uploadedPdfs}
              onAddParsedQuestions={onAddParsedPdfQuestions}
              onRemovePdfSource={onRemovePdfSource}
              onOpenMappedLecture={(lectureNumber) =>
                onOpenLecture(lectureNumber, undefined, 'pyq')
              }
            />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Lecture Grid */}
      {filteredLectures.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay-card p-10 text-center space-y-3"
        >
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: activeTheme.accentHex }} />
          <h2 className="font-hindi text-lg font-bold text-[#25151E]">
            इस खोज से मिलता कोई लेक्चर नहीं मिला
          </h2>
          <p className="font-hindi text-sm text-[#513342]">
            खोज शब्द बदलें या "सभी" विषय पर वापस जाएँ।
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setQuery('');
              onSelectSubject('All');
              setStatusFilter('all');
            }}
            className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-bold cursor-pointer"
          >
            फ़िल्टर साफ़ करें
          </motion.button>
        </motion.div>
      ) : (
        <section
          className={`grid gap-5 ${
            isAndroid ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 gap-6'
          }`}
        >
          {filteredLectures.map((lecture, idx) => {
            const theme = getSubjectTheme(lecture.subject);
            const isCompleted = progress.completedLectures.includes(lecture.lectureNumber);
            const savedSlide = progress.lastSlideByLecture[lecture.lectureNumber] ?? 1;
            const padded = String(lecture.lectureNumber).padStart(2, '0');
            const pdfCountForLecture = customPdfQuestions.filter(
              (q) => q.lectureNumber === lecture.lectureNumber
            ).length;

            return (
              <motion.article
                key={lecture.lectureNumber}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(idx * 0.02, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className="clay-card clay-card-interactive p-6 flex flex-col justify-between gap-5"
                style={{
                  background: `linear-gradient(150deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
                  borderColor: theme.borderHex,
                }}
              >
                <div className="space-y-3">
                  {/* Quiet 1-line unboxed metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 font-hindi text-xs text-[#513342]">
                    <span className="font-extrabold font-mono-num" style={{ color: theme.accentHex }}>
                      लेक्चर {padded} · {theme.shortHindi}
                    </span>
                    <span className="font-mono-num">
                      {lecture.slidesCount} स्लाइड · {lecture.extractedFactsCount} तथ्य
                      {pdfCountForLecture > 0 ? ` · +${pdfCountForLecture} PDF सवाल` : ''}
                    </span>
                  </div>

                  {/* Easy Hindi Title */}
                  <div className="space-y-1">
                    <h2 className="font-hindi text-lg sm:text-xl font-extrabold text-[#25151E]">
                      {simplifyHindiText(lecture.hindiTitle)}
                    </h2>
                  </div>

                  {/* Simplified Topics Covered */}
                  <p className="font-hindi text-sm text-[#513342] leading-relaxed">
                    {lecture.topicsCovered
                      .slice(0, 3)
                      .map((t) => simplifyHindiText(t))
                      .join(' · ')}
                  </p>
                </div>

                {/* Bottom Controls */}
                <div
                  className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: theme.borderHex }}
                >
                  <ClayToggle
                    id={`toggle-lec-${lecture.lectureNumber}`}
                    checked={isCompleted}
                    onChange={(next) => onToggleComplete(lecture.lectureNumber, next)}
                    label={isCompleted ? 'पूरा हुआ' : 'बाकी है'}
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onOpenLecture(lecture.lectureNumber, savedSlide, 'pyq')}
                      className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                      PYQ टेस्ट
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onOpenLecture(lecture.lectureNumber, savedSlide, 'slides')}
                      className="clay-btn-primary px-4 py-2 font-hindi text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      style={{ background: theme.buttonGradientCss }}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      {savedSlide > 1 ? `स्लाइड ${savedSlide} से पढ़ें` : 'पढ़ना शुरू करें'}
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </section>
      )}
    </main>
  );
}
