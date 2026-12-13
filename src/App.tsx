import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  MANIFEST,
  getDefaultProgress,
  loadLectureDeck,
  loadProgress,
  saveProgress,
} from './data/loader';
import type {
  LearningProgressState,
  LectureDeck,
  PostmortemPyqQuestion,
  PyqPracticeAttempt,
  SubjectCategory,
  UploadedPdfSource,
} from './types/lecture';
import { useAuth } from './context/AuthContext';
import { fetchUserCloudProgress, saveUserCloudProgress } from './services/userSync';
import { TopBar, type AppView } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { LecturesView } from './components/LecturesView';
import { PresentationViewer } from './components/PresentationViewer';
import { ProgressView } from './components/ProgressView';
import { GeographyVisualAtlasView } from './components/GeographyVisualAtlasView';
import { AskAiDrawer, buildSlideContext } from './components/AskAiDrawer';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PWAInstallModal } from './components/PWAInstallModal';
import { DeviceReadingBar } from './components/DeviceReadingBar';
import { AndroidBottomNav } from './components/AndroidBottomNav';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOfflinePack } from './hooks/useOfflinePack';
import { useReadingPreferences } from './hooks/useReadingPreferences';
import { getSubjectTheme } from './utils/subjectTheme';
import {
  loadCustomPdfQuestions,
  loadPyqAttempts,
  loadUploadedPdfSources,
  saveCustomPdfQuestions,
  savePyqAttempts,
  saveUploadedPdfSources,
} from './utils/postmortemEngine';

export default function App() {
  const {
    user,
    authReady,
    authLoading,
    authError,
    signInWithGoogle,
    signOut,
    clearAuthError,
  } = useAuth();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [viewerInitialTab, setViewerInitialTab] = useState<'slides' | 'pyq'>('slides');
  const [selectedSubject, setSelectedSubject] = useState<SubjectCategory | 'All'>('All');
  const [progress, setProgress] = useState<LearningProgressState>(() => loadProgress(null));
  const [cloudSyncing, setCloudSyncing] = useState<boolean>(false);

  const [activeLectureNumber, setActiveLectureNumber] = useState<number>(
    () => loadProgress(null).lastOpenedLecture ?? 1
  );
  const [activeDeck, setActiveDeck] = useState<LectureDeck | null>(null);
  const [deckLoading, setDeckLoading] = useState<boolean>(false);
  const [deckError, setDeckError] = useState<string | null>(null);

  // Uploaded PYQ PDFs, AI extra Postmortem questions, & per-user PYQ attempts
  const [uploadedPdfs, setUploadedPdfs] = useState<UploadedPdfSource[]>(() =>
    loadUploadedPdfSources()
  );
  const [customPdfQuestions, setCustomPdfQuestions] = useState<PostmortemPyqQuestion[]>(
    () => loadCustomPdfQuestions()
  );
  const [aiExtraQuestions, setAiExtraQuestions] = useState<PostmortemPyqQuestion[]>([]);
  const [pyqAttempts, setPyqAttempts] = useState<Record<string, PyqPracticeAttempt>>(() =>
    loadPyqAttempts(null)
  );

  const syncTimeoutRef = useRef<number | null>(null);
  const fetchSeqRef = useRef<number>(0);
  const fetchedLectureRef = useRef<number | null>(null);
  const currentUid = user?.uid ?? null;
  const progressRef = useRef<LearningProgressState>(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Hydrate per-user progress & PYQ attempts whenever user changes
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    setPyqAttempts(loadPyqAttempts(currentUid));

    if (!currentUid) {
      const guestProgress = loadProgress(null);
      progressRef.current = guestProgress;
      setProgress(guestProgress);
      setActiveLectureNumber(guestProgress.lastOpenedLecture ?? 1);
      return;
    }

    const cachedUserProgress = loadProgress(currentUid);
    progressRef.current = cachedUserProgress;
    setProgress(cachedUserProgress);
    setActiveLectureNumber(cachedUserProgress.lastOpenedLecture ?? 1);

    setCloudSyncing(true);
    fetchUserCloudProgress(currentUid)
      .then(async (cloudData) => {
        if (cancelled) return;
        if (cloudData) {
          progressRef.current = cloudData;
          setProgress(cloudData);
          saveProgress(cloudData, currentUid);
          setActiveLectureNumber(cloudData.lastOpenedLecture ?? 1);
        } else {
          const guest = loadProgress(null);
          const hasGuestActivity =
            guest.completedLectures.length > 0 ||
            (guest.lastOpenedLecture !== null && guest.lastOpenedLecture > 1) ||
            (guest.lastSlideByLecture[1] ?? 1) > 1;
          const initial = hasGuestActivity ? guest : getDefaultProgress();
          progressRef.current = initial;
          setProgress(initial);
          saveProgress(initial, currentUid);
          await saveUserCloudProgress(currentUid, initial);
        }
      })
      .catch((err) => {
        console.error('Failed to sync cloud progress:', err);
      })
      .finally(() => {
        if (!cancelled) setCloudSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, currentUid]);

  useEffect(() => {
    return () => {
      if (syncTimeoutRef.current !== null) {
        window.clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [currentUid]);

  const persistCloudProgress = useCallback(
    (nextState: LearningProgressState, immediate: boolean) => {
      if (!currentUid) return;
      if (syncTimeoutRef.current !== null) {
        window.clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = null;
      }
      if (immediate) {
        setCloudSyncing(true);
        void saveUserCloudProgress(currentUid, nextState)
          .catch((err) => console.error('Cloud save error:', err))
          .finally(() => setCloudSyncing(false));
      } else {
        syncTimeoutRef.current = window.setTimeout(() => {
          setCloudSyncing(true);
          void saveUserCloudProgress(currentUid, nextState)
            .catch((err) => console.error('Cloud save error:', err))
            .finally(() => setCloudSyncing(false));
        }, 1200);
      }
    },
    [currentUid]
  );

  const fetchDeck = useCallback(async (lectureNumber: number) => {
    const seq = ++fetchSeqRef.current;
    fetchedLectureRef.current = lectureNumber;
    setDeckLoading(true);
    setDeckError(null);
    try {
      const deck = await loadLectureDeck(lectureNumber);
      if (seq !== fetchSeqRef.current) return;
      setActiveDeck(deck);
    } catch (err) {
      if (seq !== fetchSeqRef.current) return;
      setDeckError(
        err instanceof Error ? err.message : 'लेक्चर डेटा लोड करने में समस्या आई'
      );
      setActiveDeck(null);
    } finally {
      if (seq === fetchSeqRef.current) {
        setDeckLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (activeView !== 'viewer') return;
    if (fetchedLectureRef.current === activeLectureNumber) return;
    void fetchDeck(activeLectureNumber);
  }, [activeView, activeLectureNumber, fetchDeck]);

  const updateProgress = useCallback(
    (
      updater: (prev: LearningProgressState) => LearningProgressState,
      immediateCloud = false
    ) => {
      const next = {
        ...updater(progressRef.current),
        updatedAt: new Date().toISOString(),
      };
      progressRef.current = next;
      setProgress(next);
      saveProgress(next, currentUid);
      persistCloudProgress(next, immediateCloud);
    },
    [currentUid, persistCloudProgress]
  );

  const handleOpenLecture = useCallback(
    (lectureNumber: number, slideNumber?: number, tab: 'slides' | 'pyq' = 'slides') => {
      setActiveLectureNumber(lectureNumber);
      setViewerInitialTab(tab);
      updateProgress(
        (prev) => {
          const targetSlide = slideNumber ?? prev.lastSlideByLecture[lectureNumber] ?? 1;
          return {
            ...prev,
            lastOpenedLecture: lectureNumber,
            lastSlideByLecture: {
              ...prev.lastSlideByLecture,
              [lectureNumber]: targetSlide,
            },
          };
        },
        false
      );
      setActiveView('viewer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateProgress]
  );

  const handleChangeSlide = useCallback(
    (slideNumber: number) => {
      updateProgress(
        (prev) => ({
          ...prev,
          lastOpenedLecture: activeLectureNumber,
          lastSlideByLecture: {
            ...prev.lastSlideByLecture,
            [activeLectureNumber]: slideNumber,
          },
        }),
        false
      );
    },
    [activeLectureNumber, updateProgress]
  );

  const handleToggleComplete = useCallback(
    (lectureNumber: number, completed: boolean) => {
      updateProgress(
        (prev) => {
          const set = new Set(prev.completedLectures);
          if (completed) {
            set.add(lectureNumber);
          } else {
            set.delete(lectureNumber);
          }
          return {
            ...prev,
            completedLectures: Array.from(set).sort((a, b) => a - b),
          };
        },
        true
      );
    },
    [updateProgress]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = getDefaultProgress();
    progressRef.current = fresh;
    saveProgress(fresh, currentUid);
    setProgress(fresh);
    persistCloudProgress(fresh, true);
  }, [currentUid, persistCloudProgress]);

  const handleBrowseSubject = useCallback((subject: SubjectCategory | 'All') => {
    setSelectedSubject(subject);
    setActiveView('lectures');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordPyqAttempt = useCallback(
    (questionId: string, selectedIndex: number, isCorrect: boolean) => {
      setPyqAttempts((prev) => {
        const next: Record<string, PyqPracticeAttempt> = {
          ...prev,
          [questionId]: {
            selectedIndex,
            isCorrect,
            answeredAt: new Date().toISOString(),
          },
        };
        savePyqAttempts(next, currentUid);
        return next;
      });
    },
    [currentUid]
  );

  const handleResetLecturePyqAttempts = useCallback(
    (questionIds: string[]) => {
      setPyqAttempts((prev) => {
        const next = { ...prev };
        for (const id of questionIds) {
          delete next[id];
        }
        savePyqAttempts(next, currentUid);
        return next;
      });
    },
    [currentUid]
  );

  const handleAddParsedPdfQuestions = useCallback(
    (source: UploadedPdfSource, questions: PostmortemPyqQuestion[]) => {
      setUploadedPdfs((prev) => {
        const next = [source, ...prev];
        saveUploadedPdfSources(next);
        return next;
      });
      setCustomPdfQuestions((prev) => {
        const next = [...questions, ...prev];
        saveCustomPdfQuestions(next);
        return next;
      });
    },
    []
  );

  const handleRemovePdfSource = useCallback((sourceId: string) => {
    setUploadedPdfs((prev) => {
      const next = prev.filter((s) => s.id !== sourceId);
      saveUploadedPdfSources(next);
      return next;
    });
    setCustomPdfQuestions((prev) => {
      const next = prev.filter((q) => !q.id.startsWith(`${sourceId}-`));
      saveCustomPdfQuestions(next);
      return next;
    });
  }, []);

  const handleAddAiQuestions = useCallback((questions: PostmortemPyqQuestion[]) => {
    setAiExtraQuestions((prev) => [...questions, ...prev]);
  }, []);

  const currentSlideNumber = progress.lastSlideByLecture[activeLectureNumber] ?? 1;

  const [askAiOpen, setAskAiOpen] = useState(false);
  const [askAiPreset, setAskAiPreset] = useState<string | null>(null);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const {
    preferences: readingPrefs,
    effectiveLayout,
    viewportWidth,
    styleTokens,
    setDeviceMode,
    setFontScale,
    setReadingTone,
  } = useReadingPreferences();
  const {
    isInstalled: isPwaInstalled,
    canNativeInstall,
    platformMode: pwaPlatformMode,
    installing: installingPwa,
    install: installPwa,
  } = usePWAInstall();
  const {
    status: offlineStatus,
    downloading: downloadingOffline,
    downloadError: offlineError,
    downloadAllOffline,
    clearOfflineCache,
    refreshOfflineStatus,
  } = useOfflinePack();

  useEffect(() => {
    if (activeDeck) {
      void refreshOfflineStatus();
    }
  }, [activeDeck, refreshOfflineStatus]);

  const handlePwaPrimaryAction = useCallback(() => {
    if (canNativeInstall) {
      void installPwa().then((outcome) => {
        if (outcome === 'unavailable') {
          setPwaModalOpen(true);
        }
      });
    } else {
      setPwaModalOpen(true);
    }
  }, [canNativeInstall, installPwa]);

  const activeSlide = useMemo(() => {
    if (!activeDeck || activeDeck.slides.length === 0) return null;
    const idx = Math.min(Math.max(0, currentSlideNumber - 1), activeDeck.slides.length - 1);
    return activeDeck.slides[idx] ?? null;
  }, [activeDeck, currentSlideNumber]);

  const activeSlideContext = useMemo(
    () => (activeView === 'viewer' ? buildSlideContext(activeDeck, activeSlide) : null),
    [activeView, activeDeck, activeSlide]
  );

  const handleOpenAskAi = useCallback((preset?: string) => {
    if (preset && preset.trim()) {
      setAskAiPreset(preset.trim());
    }
    setAskAiOpen(true);
  }, []);

  // Determine dynamic ambient color theme based on current view/subject
  const ambientSubject =
    activeView === 'viewer'
      ? activeDeck?.subject ?? 'All'
      : activeView === 'lectures'
        ? selectedSubject
        : 'All';
  const ambientTheme = getSubjectTheme(ambientSubject);

  const isAndroidLayout = effectiveLayout === 'android';
  const constrainedDesktopPreview = isAndroidLayout && viewportWidth >= 640;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen flex flex-col overflow-x-clip transition-colors duration-500 ${
          isAndroidLayout ? 'pb-20' : ''
        }`}
        style={
          {
            backgroundColor: styleTokens.canvasBg,
            color: styleTokens.inkPrimary,
            '--bg-canvas': styleTokens.canvasBg,
            '--ink-primary': styleTokens.inkPrimary,
            '--ink-secondary': styleTokens.inkSecondary,
            '--reader-scale': styleTokens.fontScaleMultiplier,
            '--reader-lh': styleTokens.lineHeight,
            '--theme-accent': ambientTheme.accentHex,
            '--theme-accent-deep': ambientTheme.accentDeepHex,
            '--theme-soft': ambientTheme.softHex,
            '--theme-surface-tint': ambientTheme.surfaceTintHex,
            '--theme-border': ambientTheme.borderHex,
          } as React.CSSProperties
        }
      >
        {/* Multi-Hue Animated Ambient Depth Spheres */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <motion.div
            animate={{ x: [0, 36, -16, 0], y: [0, 26, -18, 0], scale: [1, 1.07, 0.96, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 -left-24 w-[28rem] h-[28rem] rounded-full opacity-45 blur-3xl transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${ambientTheme.blobOneHex} 0%, transparent 72%)`,
            }}
          />
          <motion.div
            animate={{ x: [0, -30, 18, 0], y: [0, -24, 22, 0], scale: [1, 0.95, 1.08, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/3 -right-28 w-[30rem] h-[30rem] rounded-full opacity-45 blur-3xl transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${ambientTheme.blobTwoHex} 0%, transparent 70%)`,
            }}
          />
          <motion.div
            animate={{ x: [0, 20, -20, 0], y: [0, -16, 16, 0] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-28 left-1/3 w-[26rem] h-[26rem] rounded-full opacity-35 blur-3xl"
            style={{
              background: 'radial-gradient(circle, #FDE68A 0%, transparent 72%)',
            }}
          />
        </div>

        <TopBar
          activeView={activeView}
          accentHex={ambientTheme.accentHex}
          onNavigate={(view) => {
            if (view === 'viewer') setViewerInitialTab('slides');
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAskAi={() => handleOpenAskAi()}
          user={user}
          authReady={authReady}
          authLoading={authLoading}
          onSignIn={() => void signInWithGoogle()}
          onSignOut={() => void signOut()}
          isPwaInstalled={isPwaInstalled}
          canNativeInstall={canNativeInstall}
          installingPwa={installingPwa}
          onPwaAction={handlePwaPrimaryAction}
          effectiveLayout={effectiveLayout}
        />

        <OfflineStatusBanner
          isOnline={isOnline}
          cachedCount={offlineStatus.cachedCount}
          totalCount={offlineStatus.totalCount}
        />

        <div className="relative z-10">
          <DeviceReadingBar
            preferences={readingPrefs}
            effectiveLayout={effectiveLayout}
            onChangeDeviceMode={setDeviceMode}
            onChangeFontScale={setFontScale}
            onChangeReadingTone={setReadingTone}
          />
        </div>

        <div className="relative z-10 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {activeView === 'home' && (
                <HomeView
                  manifest={MANIFEST}
                  progress={progress}
                  uploadedPdfCount={uploadedPdfs.length}
                  uploadedQuestionCount={customPdfQuestions.length}
                  user={user}
                  authLoading={authLoading}
                  authError={authError}
                  onSignIn={() => void signInWithGoogle()}
                  onClearAuthError={clearAuthError}
                  onOpenLecture={handleOpenLecture}
                  onBrowseSubject={handleBrowseSubject}
                  onOpenProgress={() => {
                    setActiveView('progress');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenAskAi={handleOpenAskAi}
                  isPwaInstalled={isPwaInstalled}
                  canNativeInstall={canNativeInstall}
                  installingPwa={installingPwa}
                  onOpenPwaModal={() => setPwaModalOpen(true)}
                  offlineStatus={offlineStatus}
                  downloadingOffline={downloadingOffline}
                  offlineError={offlineError}
                  onDownloadAllOffline={downloadAllOffline}
                  effectiveLayout={effectiveLayout}
                />
              )}

              {activeView === 'lectures' && (
                <LecturesView
                  manifest={MANIFEST}
                  progress={progress}
                  selectedSubject={selectedSubject}
                  uploadedPdfs={uploadedPdfs}
                  customPdfQuestions={customPdfQuestions}
                  onSelectSubject={setSelectedSubject}
                  onOpenLecture={handleOpenLecture}
                  onToggleComplete={handleToggleComplete}
                  onAddParsedPdfQuestions={handleAddParsedPdfQuestions}
                  onRemovePdfSource={handleRemovePdfSource}
                  onOpenAskAi={handleOpenAskAi}
                  effectiveLayout={effectiveLayout}
                />
              )}

              {activeView === 'viewer' && (
                <PresentationViewer
                  deck={activeDeck}
                  loading={deckLoading}
                  error={deckError}
                  manifest={MANIFEST}
                  currentSlideNumber={currentSlideNumber}
                  initialTab={viewerInitialTab}
                  isCompleted={progress.completedLectures.includes(activeLectureNumber)}
                  customPdfQuestions={customPdfQuestions}
                  aiExtraQuestions={aiExtraQuestions}
                  uploadedPdfs={uploadedPdfs}
                  pyqAttempts={pyqAttempts}
                  onSelectLecture={(n, tab) => handleOpenLecture(n, undefined, tab ?? 'slides')}
                  onChangeSlide={handleChangeSlide}
                  onToggleComplete={(completed) =>
                    handleToggleComplete(activeLectureNumber, completed)
                  }
                  onBackToLectures={() => setActiveView('lectures')}
                  onRecordPyqAttempt={handleRecordPyqAttempt}
                  onResetLecturePyqAttempts={handleResetLecturePyqAttempts}
                  onAddParsedPdfQuestions={handleAddParsedPdfQuestions}
                  onRemovePdfSource={handleRemovePdfSource}
                  onAddAiQuestions={handleAddAiQuestions}
                  onOpenAskAi={handleOpenAskAi}
                  effectiveLayout={effectiveLayout}
                />
              )}

              {activeView === 'atlas' && (
                <GeographyVisualAtlasView
                  onOpenLecture={handleOpenLecture}
                  onOpenAskAi={handleOpenAskAi}
                />
              )}

              {activeView === 'progress' && (
                <ProgressView
                  manifest={MANIFEST}
                  progress={progress}
                  pyqAttempts={pyqAttempts}
                  user={user}
                  authLoading={authLoading}
                  cloudSyncing={cloudSyncing}
                  onSignIn={() => void signInWithGoogle()}
                  onSignOut={() => void signOut()}
                  onOpenLecture={handleOpenLecture}
                  onToggleComplete={handleToggleComplete}
                  onResetProgress={handleResetProgress}
                  onOpenAskAi={handleOpenAskAi}
                  effectiveLayout={effectiveLayout}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer
          className={`relative z-10 w-full mx-auto px-4 sm:px-8 py-6 border-t border-[#E6CFD7]/80 flex flex-col sm:flex-row items-center justify-between gap-3 font-hindi text-xs text-[#513342] ${
            isAndroidLayout ? 'max-w-[460px]' : 'max-w-[1280px]'
          }`}
        >
          <span>परमार SSC व रेलवे NTPC GK/GS 2026-27 · आसान हिंदी अध्ययन मंच</span>
          <span className="font-mono-num">
            34 लेक्चर ·{' '}
            {MANIFEST.reduce((a, b) => a + b.slidesCount, 0).toLocaleString('en-US')} स्लाइड्स ·{' '}
            {user ? 'क्लाउड सेव चालू' : 'लोकल प्रोग्रेस सेव'}
          </span>
        </footer>

        {/* Android Bottom Thumb Navigation (shown on mobile or Android mode) */}
        {isAndroidLayout && (
          <AndroidBottomNav
            activeView={activeView}
            accentHex={ambientTheme.accentHex}
            constrainedDesktopPreview={constrainedDesktopPreview}
            onNavigate={(view) => {
              if (view === 'viewer') setViewerInitialTab('slides');
              setActiveView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAskAi={() => handleOpenAskAi()}
          />
        )}

        {/* Persistent Ask AI Button (Laptop mode only; Android has it in Bottom Nav) */}
        {!isAndroidLayout && (
          <motion.button
            type="button"
            initial={{ scale: 0.7, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.25 }}
            whileHover={{ scale: 1.07, y: -3 }}
            whileTap={{ scale: 0.93 }}
            onClick={() => handleOpenAskAi()}
            aria-label="AI हिंदी शिक्षक खोलें"
            className="fixed bottom-5 right-5 z-30 clay-btn-primary clay-glow-pulse px-4 py-3 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-xl"
            style={{ background: ambientTheme.buttonGradientCss }}
          >
            <motion.span
              animate={{ rotate: [0, 12, -10, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <Sparkles className="w-4 h-4" style={{ color: ambientTheme.accentDeepHex }} />
            </motion.span>
            <span>AI शिक्षक</span>
          </motion.button>
        )}

        <AskAiDrawer
          open={askAiOpen}
          onClose={() => setAskAiOpen(false)}
          slideContext={activeSlideContext}
          presetQuestion={askAiPreset}
          onConsumePreset={() => setAskAiPreset(null)}
        />

        <PWAInstallModal
          open={pwaModalOpen}
          onClose={() => setPwaModalOpen(false)}
          platformMode={pwaPlatformMode}
          canNativeInstall={canNativeInstall}
          installing={installingPwa}
          onNativeInstall={async () => {
            await installPwa();
          }}
          offlineStatus={offlineStatus}
          downloadingOffline={downloadingOffline}
          offlineError={offlineError}
          onDownloadAllOffline={downloadAllOffline}
          onClearOffline={clearOfflineCache}
        />
      </div>
    </MotionConfig>
  );
}
