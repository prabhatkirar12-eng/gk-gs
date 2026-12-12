import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  MapPin,
  Maximize2,
  Minimize2,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  LectureDeck,
  LectureManifestEntry,
  LectureSlide,
  PostmortemPyqQuestion,
  PyqPracticeAttempt,
  UploadedPdfSource,
} from '../types/lecture';
import { ClayToggle } from './ClayToggle';
import { VisualSlideDiagram } from './VisualSlideDiagram';
import { SlideRealVisualStage } from './SlideRealVisualStage';
import { GeographyRealMapStudio } from './GeographyRealMapStudio';
import { SlideMemoryMap } from './SlideMemoryMap';
import { SlideStorytellerBar } from './SlideStorytellerBar';
import { PostmortemPyqStudio } from './PostmortemPyqStudio';
import { getSubjectTheme } from '../utils/subjectTheme';
import { simplifyHindiText, simplifySlide } from '../utils/easyHindi';
import { resolveSlideVisual } from '../utils/slideVisualResolver';
import type { EffectiveDeviceLayout } from '../utils/readingLayout';

interface PresentationViewerProps {
  deck: LectureDeck | null;
  loading: boolean;
  error: string | null;
  manifest: LectureManifestEntry[];
  currentSlideNumber: number;
  initialTab?: 'slides' | 'pyq';
  isCompleted: boolean;
  customPdfQuestions: PostmortemPyqQuestion[];
  aiExtraQuestions: PostmortemPyqQuestion[];
  uploadedPdfs: UploadedPdfSource[];
  pyqAttempts: Record<string, PyqPracticeAttempt>;
  onSelectLecture: (lectureNumber: number, tab?: 'slides' | 'pyq') => void;
  onChangeSlide: (slideNumber: number) => void;
  onToggleComplete: (completed: boolean) => void;
  onBackToLectures: () => void;
  onRecordPyqAttempt: (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => void;
  onResetLecturePyqAttempts: (questionIds: string[]) => void;
  onAddParsedPdfQuestions: (
    source: UploadedPdfSource,
    questions: PostmortemPyqQuestion[]
  ) => void;
  onRemovePdfSource: (sourceId: string) => void;
  onAddAiQuestions: (questions: PostmortemPyqQuestion[]) => void;
  onOpenAskAi: (preset?: string) => void;
  effectiveLayout: EffectiveDeviceLayout;
}

const SLIDE_TYPE_LABEL_EASY: Record<LectureSlide['type'], string> = {
  cover: 'लेक्चर की शुरुआत',
  concept: 'आसान समझ और तथ्य',
  comparison: 'आमने-सामने तुलना चार्ट',
  timeline: 'साल-दर-साल घटनाएँ',
  diagram: 'नक्शा और आसान चित्र',
  personalities: 'ज़रूरी लोग और उनके काम',
  pyq: 'पिछले पेपर के सवाल (PYQ)',
  revision: 'फटाफट दोहराव',
};

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 40 : -40,
    scale: 0.988,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -40 : 40,
    scale: 0.988,
  }),
};

export function PresentationViewer({
  deck,
  loading,
  error,
  manifest,
  currentSlideNumber,
  initialTab = 'slides',
  isCompleted,
  customPdfQuestions,
  aiExtraQuestions,
  uploadedPdfs,
  pyqAttempts,
  onSelectLecture,
  onChangeSlide,
  onToggleComplete,
  onBackToLectures,
  onRecordPyqAttempt,
  onResetLecturePyqAttempts,
  onAddParsedPdfQuestions,
  onRemovePdfSource,
  onAddAiQuestions,
  onOpenAskAi,
  effectiveLayout,
}: PresentationViewerProps) {
  const isAndroid = effectiveLayout === 'android';
  const [viewerTab, setViewerTab] = useState<'slides' | 'pyq'>(initialTab);
  const [easyHindiMode, setEasyHindiMode] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChecklistDrawer, setShowChecklistDrawer] = useState(false);
  const [revealedPyqs, setRevealedPyqs] = useState<Record<string, boolean>>({});
  const [activeMapPointIndex, setActiveMapPointIndex] = useState<number | null>(0);
  const [slideDir, setSlideDir] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setViewerTab(initialTab);
  }, [initialTab, deck?.lectureNumber]);

  const theme = getSubjectTheme(deck?.subject);

  const totalSlides = deck?.slides.length ?? 0;
  const safeIndex = useMemo(() => {
    if (!deck || deck.slides.length === 0) return 0;
    return Math.min(Math.max(0, currentSlideNumber - 1), deck.slides.length - 1);
  }, [deck, currentSlideNumber]);

  const rawSlide = deck?.slides[safeIndex] ?? null;
  const activeSlide = useMemo(() => {
    if (!rawSlide) return null;
    return easyHindiMode ? simplifySlide(rawSlide) : rawSlide;
  }, [rawSlide, easyHindiMode]);

  useEffect(() => {
    setActiveMapPointIndex(0);
  }, [activeSlide?.id]);

  // Topic list with first slide index for quick topic jump
  const topicJumpTargets = useMemo(() => {
    if (!deck) return [];
    const seen = new Set<string>();
    const list: { rawTopic: string; displayTopic: string; firstSlide: number }[] = [];
    for (const s of deck.slides) {
      if (!seen.has(s.topic)) {
        seen.add(s.topic);
        list.push({
          rawTopic: s.topic,
          displayTopic: easyHindiMode ? simplifyHindiText(s.topic) : s.topic,
          firstSlide: s.slideNumber,
        });
      }
    }
    return list;
  }, [deck, easyHindiMode]);

  const jumpToSlide = useCallback(
    (targetSlideNumber: number) => {
      setSlideDir(targetSlideNumber >= currentSlideNumber ? 1 : -1);
      setViewerTab('slides');
      onChangeSlide(targetSlideNumber);
    },
    [currentSlideNumber, onChangeSlide]
  );

  const goPrev = useCallback(() => {
    if (!deck) return;
    if (safeIndex > 0) {
      jumpToSlide(safeIndex);
    }
  }, [deck, safeIndex, jumpToSlide]);

  const goNext = useCallback(() => {
    if (!deck) return;
    if (safeIndex < deck.slides.length - 1) {
      jumpToSlide(safeIndex + 2);
    }
  }, [deck, safeIndex, jumpToSlide]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next && stageRef.current && stageRef.current.requestFullscreen) {
        stageRef.current.requestFullscreen().catch(() => {});
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard navigation when viewing slides
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (viewerTab === 'slides') {
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          goPrev();
        }
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        if (e.defaultPrevented) return;
        if (showChecklistDrawer) {
          setShowChecklistDrawer(false);
        } else if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [viewerTab, goNext, goPrev, toggleFullscreen, showChecklistDrawer, isFullscreen]);

  // Scroll active thumbnail horizontally inside strip
  useEffect(() => {
    if (viewerTab !== 'slides') return;
    const container = thumbStripRef.current;
    const thumb = activeThumbRef.current;
    if (!container || !thumb) return;
    const targetLeft =
      thumb.offsetLeft - container.clientWidth / 2 + thumb.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [safeIndex, deck?.lectureNumber, viewerTab]);

  if (loading) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay-surface p-10 text-center space-y-3"
        >
          <p className="font-hindi text-lg font-bold text-[#25151E]">
            लेक्चर स्लाइड लोड हो रही हैं...
          </p>
          <p className="font-hindi text-sm text-[#513342]">
            कृपया एक सेकंड रुकें, नक्शे और पोस्टमार्टम PYQ तैयार हो रहे हैं।
          </p>
        </motion.div>
      </main>
    );
  }

  if (error || !deck || !activeSlide || !rawSlide) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay-surface p-10 text-center space-y-4"
        >
          <h1 className="font-hindi text-xl font-bold text-[#25151E]">
            लेक्चर लोड करने में दिक्कत आई
          </h1>
          <p className="font-hindi text-sm text-[#513342]">
            {error ?? 'इस लेक्चर का डेटा अभी उपलब्ध नहीं है।'}
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onBackToLectures}
            className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-bold cursor-pointer"
          >
            सभी लेक्चर पर वापस जाएँ
          </motion.button>
        </motion.div>
      </main>
    );
  }

  const padNum = String(deck.lectureNumber).padStart(2, '0');
  const slideProgressPct =
    totalSlides > 0 ? Math.round(((safeIndex + 1) / totalSlides) * 100) : 0;

  return (
    <main
      ref={stageRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F8F3F5] overflow-y-auto px-4 sm:px-8 py-4 sm:py-6 flex flex-col justify-between gap-4'
          : isAndroid
            ? 'max-w-[460px] mx-auto px-3.5 py-4 space-y-5'
            : 'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'
      }
      style={
        {
          '--theme-accent': theme.accentHex,
          '--theme-accent-deep': theme.accentDeepHex,
          '--theme-soft': theme.softHex,
          '--theme-surface-tint': theme.surfaceTintHex,
          '--theme-border': theme.borderHex,
        } as React.CSSProperties
      }
    >
      {/* Viewer Control Toolbar */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="clay-card p-4 sm:p-5 space-y-4"
        style={{
          background: `linear-gradient(145deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
          borderColor: theme.borderHex,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (isFullscreen) {
                  toggleFullscreen();
                } else {
                  onBackToLectures();
                }
              }}
              className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isFullscreen ? 'बड़ी स्क्रीन बंद' : 'सभी लेक्चर'}
            </motion.button>

            <select
              aria-label="लेक्चर बदलें"
              value={deck.lectureNumber}
              onChange={(e) => {
                setSlideDir(1);
                onSelectLecture(Number(e.target.value));
              }}
              className="clay-inset px-3 py-2 font-hindi text-xs font-bold text-[#25151E] w-full sm:w-auto sm:max-w-[260px] truncate cursor-pointer focus:outline-2"
            >
              {manifest.map((item) => (
                <option key={item.lectureNumber} value={item.lectureNumber}>
                  लेक्चर {String(item.lectureNumber).padStart(2, '0')} — {getSubjectTheme(item.subject).shortHindi} ({item.slidesCount} स्लाइड)
                </option>
              ))}
            </select>

            {viewerTab === 'slides' && (
              <select
                aria-label="विषय पर जाएँ"
                value={rawSlide.topic}
                onChange={(e) => {
                  const found = topicJumpTargets.find(
                    (t) => t.rawTopic === e.target.value
                  );
                  if (found) jumpToSlide(found.firstSlide);
                }}
                className="clay-inset px-3 py-2 text-xs font-semibold font-hindi text-[#25151E] w-full sm:w-auto sm:max-w-[250px] truncate cursor-pointer focus:outline-2"
              >
                {topicJumpTargets.map((t) => (
                  <option key={t.rawTopic} value={t.rawTopic}>
                    {t.displayTopic} (स्लाइड {t.firstSlide})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full xl:w-auto min-w-0">
            <ClayToggle
              id="viewer-easy-hindi-toggle"
              checked={easyHindiMode}
              onChange={setEasyHindiMode}
              label={easyHindiMode ? 'आसान हिंदी: चालू' : 'मूल नोट्स'}
              accentHex={theme.accentHex}
            />

            <span className="hidden sm:inline-block h-5 w-px bg-[#E6CFD7]" aria-hidden="true" />

            <ClayToggle
              id="viewer-complete-toggle"
              checked={isCompleted}
              onChange={onToggleComplete}
              label={isCompleted ? 'लेक्चर पूरा' : 'पूरा चिह्नित करें'}
              accentHex={theme.accentHex}
            />

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowChecklistDrawer(true)}
              className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
              तथ्य सूची ({deck.extractedFactsCount})
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              href={deck.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              वीडियो देखें
              <ExternalLink className="w-3.5 h-3.5" />
            </motion.a>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'बड़ी स्क्रीन बंद करें' : 'बड़ी स्क्रीन'}
              className="clay-btn-primary px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ background: theme.buttonGradientCss }}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  छोटा करें
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  फुल स्क्रीन
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Mode Switcher: Read Slides vs Postmortem PYQ Practice */}
        <div
          className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: theme.borderHex }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setViewerTab('slides')}
              className={`px-4 py-2 font-hindi text-xs sm:text-sm font-extrabold rounded-2xl inline-flex items-center gap-2 cursor-pointer transition-all ${
                viewerTab === 'slides'
                  ? 'text-[#25151E] shadow-sm'
                  : 'clay-btn-soft text-[#513342]'
              }`}
              style={
                viewerTab === 'slides'
                  ? {
                      background: theme.buttonGradientCss,
                      border: `1px solid ${theme.borderHex}`,
                    }
                  : undefined
              }
            >
              <BookOpen className="w-4 h-4" />
              स्लाइड्स से पढ़ें ({totalSlides})
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setViewerTab('pyq')}
              className={`px-4 py-2 font-hindi text-xs sm:text-sm font-extrabold rounded-2xl inline-flex items-center gap-2 cursor-pointer transition-all ${
                viewerTab === 'pyq'
                  ? 'text-[#25151E] shadow-sm'
                  : 'clay-btn-soft text-[#513342]'
              }`}
              style={
                viewerTab === 'pyq'
                  ? {
                      background: theme.buttonGradientCss,
                      border: `1px solid ${theme.borderHex}`,
                    }
                  : undefined
              }
            >
              <HelpCircle className="w-4 h-4" />
              लेक्चर के बाद PYQ अभ्यास (पोस्टमार्टम)
            </motion.button>
          </div>

          <p className="font-hindi text-xs font-semibold text-[#513342]">
            {easyHindiMode
              ? 'सरल बोलचाल की हिंदी चालू है'
              : 'मूल लेक्चर नोट्स दिख रहे हैं'}
          </p>
        </div>
      </motion.section>

      {viewerTab === 'pyq' ? (
        <PostmortemPyqStudio
          key={deck.lectureNumber}
          deck={deck}
          manifest={manifest}
          customPdfQuestions={customPdfQuestions}
          aiExtraQuestions={aiExtraQuestions}
          uploadedPdfs={uploadedPdfs}
          attempts={pyqAttempts}
          onRecordAttempt={onRecordPyqAttempt}
          onResetLectureAttempts={onResetLecturePyqAttempts}
          onAddParsedPdfQuestions={onAddParsedPdfQuestions}
          onRemovePdfSource={onRemovePdfSource}
          onAddAiQuestions={onAddAiQuestions}
          onOpenAskAi={onOpenAskAi}
          onOpenMappedLecture={(lecNum) => onSelectLecture(lecNum, 'pyq')}
        />
      ) : (
        <>
          {/* Main Presentation Slide Stage */}
          <section
            className={`clay-slide-stage space-y-6 overflow-x-clip ${
              isAndroid ? 'p-4 sm:p-5' : 'p-6 sm:p-10'
            }`}
          >
            {/* Slide Meta Header + Live Progress Bar */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-[#513342] font-hindi">
                  <span
                    className="font-mono-num font-extrabold"
                    style={{ color: theme.accentHex }}
                  >
                    लेक्चर {padNum}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{theme.shortHindi}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeSlide.topic}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#25151E]">
                    {SLIDE_TYPE_LABEL_EASY[activeSlide.type]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      onOpenAskAi(
                        `"${activeSlide.title}" को एकदम आसान बोलचाल की हिंदी में उदाहरण के साथ समझाएँ।`
                      )
                    }
                    className="clay-btn-soft px-3 py-1.5 font-hindi text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" style={{ color: theme.accentHex }} />
                    AI से और आसान समझें
                  </motion.button>
                  <div className="text-xs font-extrabold text-[#25151E] font-mono-num">
                    स्लाइड {activeSlide.slideNumber} / {totalSlides}
                  </div>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-[#EAE0E4] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  initial={false}
                  animate={{ width: `${slideProgressPct}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  style={{ background: theme.gradientCss }}
                />
              </div>
            </div>

            {/* Directional Animated Slide Body */}
            <AnimatePresence mode="wait" custom={slideDir}>
              <motion.div
                key={`${activeSlide.id}-${easyHindiMode ? 'easy' : 'raw'}`}
                custom={slideDir}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {/* Slide Title & Subtitle */}
                <div className="space-y-2">
                  <h1
                    className="font-hindi text-2xl sm:text-3xl font-extrabold text-[#25151E] leading-snug"
                    style={{ textWrap: 'balance' }}
                  >
                    {activeSlide.title}
                  </h1>
                  {activeSlide.subtitle && (
                    <p className="font-hindi text-sm sm:text-base font-medium text-[#513342]">
                      {activeSlide.subtitle}
                    </p>
                  )}
                </div>

                {/* AI Slide Storyteller — Indian Hindi Female Voice Narration of All Slide Points */}
                <SlideStorytellerBar
                  deck={deck}
                  slide={activeSlide}
                  easyHindiMode={easyHindiMode}
                  theme={theme}
                />

                {/* Slide Real Visual Stage / Diagram Showcase */}
                {activeSlide.diagram && !activeSlide.realMap && (
                  <VisualSlideDiagram
                    spec={activeSlide.diagram}
                    subject={deck.subject}
                    slideNumber={activeSlide.slideNumber}
                    slideTitle={activeSlide.title}
                    slideTopic={activeSlide.topic}
                    slidePoints={activeSlide.points}
                    accentHex={theme.accentHex}
                  />
                )}

                {!activeSlide.diagram && !activeSlide.realMap && (
                  <SlideRealVisualStage
                    visual={resolveSlideVisual(deck.subject, activeSlide)}
                    accentHex={theme.accentHex}
                  />
                )}

                {/* Visual Memory Map (Mind Map / Timeline Flow / Comparison Map) for Easy Memorization */}
                {!activeSlide.realMap && (
                  <SlideMemoryMap
                    slide={activeSlide}
                    theme={theme}
                    onAskAboutNode={(q) => onOpenAskAi(q)}
                  />
                )}

                {/* Geography 4K Real Visual + Pin Map + Interactive Point Flow */}
                {activeSlide.realMap ? (
                  <div
                    className={`grid gap-6 items-start ${
                      isAndroid ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                    }`}
                  >
                    {activeSlide.points && activeSlide.points.length > 0 && (
                      <div className={`space-y-2.5 ${isAndroid ? '' : 'lg:col-span-6'}`}>
                        <p className="font-hindi text-xs font-bold text-[#513342]">
                          किसी भी बिंदु पर क्लिक करें और नक्शे पर उसकी सही जगह देखें:
                        </p>
                        <ul className="space-y-2.5">
                          {activeSlide.points.map((pt, idx) => {
                            const hasPin = activeSlide.realMap?.pins.some(
                              (p) => p.pointIndex === idx
                            );
                            const isSelected = activeMapPointIndex === idx;
                            return (
                              <motion.li
                                key={idx}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.25,
                                  delay: Math.min(idx * 0.035, 0.25),
                                }}
                              >
                                <motion.button
                                  type="button"
                                  whileHover={{ x: 3 }}
                                  whileTap={{ scale: 0.985 }}
                                  onClick={() => setActiveMapPointIndex(idx)}
                                  className={`w-full text-left px-4 py-3.5 font-hindi text-sm sm:text-[15px] leading-[1.7] flex items-start gap-3 transition-colors cursor-pointer rounded-2xl ${
                                    isSelected
                                      ? 'border-2 text-[#25151E] shadow-sm'
                                      : 'clay-inset text-[#25151E] hover:bg-[#FAF5F7]'
                                  }`}
                                  style={
                                    isSelected
                                      ? {
                                          backgroundColor: theme.softHex,
                                          borderColor: theme.accentHex,
                                        }
                                      : undefined
                                  }
                                >
                                  <span
                                    className="font-mono-num text-xs font-extrabold pt-1 shrink-0"
                                    style={{ color: theme.accentHex }}
                                  >
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="flex-1">{pt}</span>
                                  {hasPin && (
                                    <MapPin
                                      className="w-4 h-4 shrink-0 mt-1 transition-transform"
                                      style={{
                                        color: isSelected ? theme.accentHex : '#7C5D6B',
                                      }}
                                    />
                                  )}
                                </motion.button>
                              </motion.li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <div
                      className={
                        isAndroid
                          ? 'order-first'
                          : activeSlide.points && activeSlide.points.length > 0
                            ? 'lg:col-span-6 lg:sticky lg:top-20'
                            : 'lg:col-span-12'
                      }
                    >
                      <GeographyRealMapStudio
                        spec={activeSlide.realMap}
                        realVisual={resolveSlideVisual(deck.subject, activeSlide)}
                        activePointIndex={activeMapPointIndex}
                        onSelectPointIndex={setActiveMapPointIndex}
                        onAskAboutPin={(pinLabel, noteHindi) =>
                          onOpenAskAi(
                            `भूगोल नक्शे के इस बिंदु "${pinLabel}" (${noteHindi}) को आसान हिंदी में समझाएँ।`
                          )
                        }
                      />
                    </div>
                    <div className={isAndroid ? '' : 'lg:col-span-12'}>
                      <SlideMemoryMap
                        slide={activeSlide}
                        theme={theme}
                        onSelectPointIndex={setActiveMapPointIndex}
                        onAskAboutNode={(q) => onOpenAskAi(q)}
                      />
                    </div>
                  </div>
                ) : (
                  activeSlide.points &&
                  activeSlide.points.length > 0 && (
                    <ul
                      className={
                        !isAndroid &&
                        activeSlide.points.length >= 4 &&
                        activeSlide.points.every((p) => p.length <= 165)
                          ? 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
                          : 'space-y-3'
                      }
                    >
                      {activeSlide.points.map((pt, idx) => (
                        <motion.li
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.26,
                            delay: Math.min(idx * 0.035, 0.25),
                          }}
                          whileHover={{ y: -2 }}
                          className="clay-inset px-4 sm:px-5 py-3.5 reader-point-text text-[#25151E] flex items-start gap-3"
                        >
                          <span
                            className="font-mono-num text-xs font-extrabold pt-1 shrink-0"
                            style={{ color: theme.accentHex }}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="flex-1">{pt}</span>
                        </motion.li>
                      ))}
                    </ul>
                  )
                )}

                {/* Comparison / Data Table */}
                {activeSlide.table && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.08 }}
                    className="overflow-x-auto clay-inset p-3 sm:p-4"
                  >
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr
                          className="border-b-2"
                          style={{ borderColor: theme.borderHex }}
                        >
                          {activeSlide.table.headers.map((header, hi) => (
                            <th
                              key={hi}
                              className="py-2.5 px-3 font-hindi text-xs sm:text-sm font-extrabold"
                              style={{ color: theme.accentHex }}
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD0D6]/80">
                        {activeSlide.table.rows.map((row, ri) => (
                          <tr
                            key={ri}
                            className="hover:bg-white/60 transition-colors"
                          >
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`py-2.5 px-3 font-hindi text-xs sm:text-sm text-[#25151E] align-top ${
                                  ci === 0 ? 'font-bold' : 'font-normal'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}

                {/* Timeline Events */}
                {activeSlide.timeline && activeSlide.timeline.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSlide.timeline.map((ev, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.04, 0.24),
                        }}
                        whileHover={{ y: -3, scale: 1.01 }}
                        className="clay-inset p-4 space-y-1.5"
                      >
                        <p
                          className="font-mono-num text-xs font-extrabold"
                          style={{ color: theme.accentHex }}
                        >
                          {ev.date}
                        </p>
                        <h2 className="font-hindi text-base font-bold text-[#25151E]">
                          {ev.title}
                        </h2>
                        <p className="font-hindi text-sm text-[#513342]">{ev.detail}</p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Personalities Cards */}
                {activeSlide.personalities && activeSlide.personalities.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSlide.personalities.map((person, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: Math.min(idx * 0.04, 0.24),
                        }}
                        whileHover={{ y: -3, scale: 1.01 }}
                        className="clay-inset p-4 sm:p-5 space-y-1.5"
                      >
                        <p
                          className="font-hindi text-xs font-bold"
                          style={{ color: theme.accentHex }}
                        >
                          {person.role}
                        </p>
                        <h2 className="font-hindi text-base sm:text-lg font-extrabold text-[#25151E]">
                          {person.name}
                        </h2>
                        <p className="font-hindi text-sm text-[#513342]">
                          {person.contribution}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Inline PYQ Cards on PYQ slides + Quick jump to Full 5-Option Postmortem */}
                {activeSlide.pyqs && activeSlide.pyqs.length > 0 && (
                  <div className="space-y-4">
                    <div
                      className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3"
                      style={{
                        backgroundColor: theme.softHex,
                        borderColor: theme.borderHex,
                      }}
                    >
                      <p className="font-hindi text-xs sm:text-sm font-bold text-[#25151E]">
                        इन सवालों को 5 विकल्प और बाकी 4 विकल्पों के पोस्टमार्टम के साथ हल करना चाहते हैं?
                      </p>
                      <button
                        type="button"
                        onClick={() => setViewerTab('pyq')}
                        className="clay-btn-primary px-4 py-2 font-hindi text-xs font-extrabold cursor-pointer"
                        style={{ background: theme.buttonGradientCss }}
                      >
                        5-विकल्प पोस्टमार्टम अभ्यास खोलें →
                      </button>
                    </div>

                    {activeSlide.pyqs.map((item, idx) => {
                      const key = `${deck.lectureNumber}-${activeSlide.id}-q-${idx}`;
                      const revealed = Boolean(revealedPyqs[key]);
                      return (
                        <motion.div
                          key={key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.26,
                            delay: Math.min(idx * 0.04, 0.2),
                          }}
                          className="clay-inset p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <p
                                className="font-mono-num text-xs font-extrabold"
                                style={{ color: theme.accentHex }}
                              >
                                सवाल {idx + 1}
                              </p>
                              <p className="font-hindi text-sm sm:text-base font-bold text-[#25151E]">
                                {item.question}
                              </p>
                            </div>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() =>
                                setRevealedPyqs((prev) => ({
                                  ...prev,
                                  [key]: !prev[key],
                                }))
                              }
                              className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {revealed ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  जवाब छुपाएँ
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  जवाब देखें
                                </>
                              )}
                            </motion.button>
                          </div>

                          <AnimatePresence initial={false}>
                            {revealed && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.24 }}
                                className="overflow-hidden"
                              >
                                <div className="pt-3 border-t border-[#DFD0D6] space-y-1.5">
                                  <p className="font-hindi text-sm font-extrabold text-[#136F4B]">
                                    सही जवाब: {item.answer}
                                  </p>
                                  <p className="font-hindi text-sm text-[#25151E]">
                                    {item.explanation}
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* Key Highlight, Exam Tip, & ASR Note */}
                {(activeSlide.keyHighlight ||
                  activeSlide.examTip ||
                  activeSlide.asrNote) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2"
                  >
                    {activeSlide.keyHighlight && (
                      <motion.div
                        whileHover={{ y: -2 }}
                        className="rounded-2xl border p-4 space-y-1"
                        style={{
                          backgroundColor: theme.softHex,
                          borderColor: theme.borderHex,
                        }}
                      >
                        <p
                          className="font-hindi text-xs font-extrabold"
                          style={{ color: theme.accentDeepHex }}
                        >
                          सबसे ज़रूरी बात
                        </p>
                        <p className="font-hindi text-sm font-semibold text-[#25151E]">
                          {activeSlide.keyHighlight}
                        </p>
                      </motion.div>
                    )}
                    {activeSlide.examTip && (
                      <motion.div
                        whileHover={{ y: -2 }}
                        className="rounded-2xl border border-[#A7D7BF] bg-[#EAF7F0] p-4 space-y-1"
                      >
                        <p className="font-hindi text-xs font-extrabold text-[#136F4B]">
                          पेपर में सीधे आने वाली ट्रिक
                        </p>
                        <p className="font-hindi text-sm font-semibold text-[#25151E]">
                          {activeSlide.examTip}
                        </p>
                      </motion.div>
                    )}
                    {activeSlide.asrNote && (
                      <div className="md:col-span-2 rounded-2xl border border-[#E8C59B] bg-[#FFF5E8] p-4 space-y-1">
                        <p className="font-hindi text-xs font-extrabold text-[#9A4A0D] inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          ध्यान देने वाली सुधार नोट
                        </p>
                        <p className="font-hindi text-sm text-[#25151E]">
                          {activeSlide.asrNote}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Bottom Prev / Next Bar + End-of-Lecture Postmortem PYQ Launcher */}
            <div className="pt-4 border-t border-[#E6CFD7]/80 flex flex-wrap items-center justify-between gap-4">
              <motion.button
                type="button"
                disabled={safeIndex === 0}
                whileHover={safeIndex === 0 ? undefined : { scale: 1.03, x: -2 }}
                whileTap={safeIndex === 0 ? undefined : { scale: 0.96 }}
                onClick={goPrev}
                className="clay-btn-soft px-5 py-2.5 font-hindi text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                पिछली स्लाइड
              </motion.button>

              <span className="font-hindi text-xs font-medium text-[#513342] hidden md:inline">
                कीबोर्ड के Left / Right बटन से आगे-पीछे करें · F दबाकर बड़ी स्क्रीन करें
              </span>

              {safeIndex >= totalSlides - 1 ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, x: 2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setViewerTab('pyq')}
                  className="clay-btn-primary px-5 py-2.5 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ background: theme.buttonGradientCss }}
                >
                  <Sparkles className="w-4 h-4" />
                  लेक्चर पूरा! अब PYQ पोस्टमार्टम शुरू करें
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, x: 2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={goNext}
                  className="clay-btn-primary px-5 py-2.5 font-hindi text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ background: theme.buttonGradientCss }}
                >
                  अगली स्लाइड
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          </section>

          {/* Slide Thumbnails Strip */}
          <section className="clay-card p-3 sm:p-4">
            <div
              ref={thumbStripRef}
              aria-label="स्लाइड सूची"
              className="relative flex items-stretch gap-3 overflow-x-auto pb-1"
            >
              {deck.slides.map((s, idx) => {
                const isActive = idx === safeIndex;
                const displayThumbTitle = easyHindiMode
                  ? simplifyHindiText(s.title)
                  : s.title;
                return (
                  <motion.button
                    key={s.id}
                    ref={isActive ? activeThumbRef : undefined}
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => jumpToSlide(s.slideNumber)}
                    className={`min-w-[168px] max-w-[168px] p-3 text-left rounded-2xl transition-colors shrink-0 cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isActive
                        ? 'text-[#25151E] shadow-sm ring-2'
                        : 'clay-inset hover:brightness-[0.98]'
                    }`}
                    style={
                      isActive
                        ? {
                            background: theme.buttonGradientCss,
                            borderColor: theme.accentHex,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="font-hindi font-mono-num text-[11px] font-extrabold"
                      style={{ color: theme.accentDeepHex }}
                    >
                      स्लाइड {s.slideNumber}
                    </span>
                    <span className="font-hindi text-xs font-bold text-[#25151E] line-clamp-2">
                      {displayThumbTitle}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Coverage Checklist & ASR Notes Drawer */}
      <AnimatePresence>
        {showChecklistDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#25151E]/45 backdrop-blur-xs flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="तथ्य सूची और सुधार नोट्स"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowChecklistDrawer(false);
            }}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="w-full max-w-2xl bg-[#F8F3F5] h-full overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6CFD7]">
                <div className="space-y-1">
                  <h2 className="font-hindi text-xl font-extrabold text-[#25151E]">
                    सभी तथ्यों की जाँच सूची
                  </h2>
                  <p className="font-hindi text-sm text-[#513342]">
                    {simplifyHindiText(deck.hindiTitle)} · {deck.extractedFactsCount} तथ्य ·{' '}
                    {deck.totalSlides} स्लाइड
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setShowChecklistDrawer(false)}
                  aria-label="पैनल बंद करें"
                  className="clay-btn-soft p-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {deck.asrDiscrepancies.length > 0 && (
                <div className="rounded-2xl border border-[#E8C59B] bg-[#FFF5E8] p-4 space-y-2">
                  <h3 className="font-hindi text-sm font-extrabold text-[#9A4A0D] inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    बोलने व लिखने में हुई छोटी सुधार नोट्स
                  </h3>
                  <ul className="space-y-1.5">
                    {deck.asrDiscrepancies.map((note, idx) => (
                      <li key={idx} className="font-hindi text-xs sm:text-sm text-[#25151E]">
                        {idx + 1}. {easyHindiMode ? simplifyHindiText(note) : note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-4">
                {deck.coverageChecklist.map((chk, idx) => (
                  <motion.div
                    key={chk.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.025, 0.25),
                    }}
                    className="clay-card p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-hindi text-sm font-extrabold text-[#25151E]">
                        {easyHindiMode ? simplifyHindiText(chk.topic) : chk.topic}
                      </h3>
                      <span className="inline-flex items-center gap-1 font-hindi text-xs font-bold text-[#136F4B]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        सत्यापित
                      </span>
                    </div>
                    <p className="font-hindi text-xs sm:text-sm text-[#513342]">
                      {easyHindiMode
                        ? simplifyHindiText(chk.factSummary)
                        : chk.factSummary}
                    </p>
                    {chk.asrFlag && (
                      <p className="font-hindi text-xs text-[#9A4A0D] font-medium">
                        नोट: {easyHindiMode ? simplifyHindiText(chk.asrFlag) : chk.asrFlag}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {chk.slideNumbers.map((sn) => (
                        <motion.button
                          key={sn}
                          type="button"
                          whileHover={{ scale: 1.06 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => {
                            jumpToSlide(sn);
                            setShowChecklistDrawer(false);
                          }}
                          className="clay-btn-soft px-2.5 py-1 font-hindi text-[11px] font-bold font-mono-num cursor-pointer"
                        >
                          स्लाइड {sn}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
