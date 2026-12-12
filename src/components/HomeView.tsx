import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileUp,
  HardDriveDownload,
  Layers,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import type {
  LearningProgressState,
  LectureManifestEntry,
  SubjectCategory,
} from '../types/lecture';
import { getSubjectTheme } from '../utils/subjectTheme';
import { simplifyHindiText } from '../utils/easyHindi';
import type { OfflinePackStatus } from '../utils/offlinePack';
import type { EffectiveDeviceLayout } from '../utils/readingLayout';
import { GoogleMarkIcon } from './TopBar';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  manifest: LectureManifestEntry[];
  progress: LearningProgressState;
  uploadedPdfCount: number;
  uploadedQuestionCount: number;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  onSignIn: () => void;
  onClearAuthError: () => void;
  onOpenLecture: (lectureNumber: number, slideNumber?: number, tab?: 'slides' | 'pyq') => void;
  onBrowseSubject: (subject: SubjectCategory | 'All') => void;
  onOpenProgress: () => void;
  onOpenAskAi: (preset?: string) => void;
  isPwaInstalled: boolean;
  canNativeInstall: boolean;
  installingPwa: boolean;
  onOpenPwaModal: () => void;
  offlineStatus: OfflinePackStatus;
  downloadingOffline: boolean;
  offlineError: string | null;
  onDownloadAllOffline: () => Promise<void>;
  effectiveLayout: EffectiveDeviceLayout;
}

const SUBJECT_CARDS: {
  subject: SubjectCategory;
  hindiLabel: string;
  description: string;
  image: string;
}[] = [
  {
    subject: 'Polity',
    hindiLabel: 'संविधान और राजव्यवस्था',
    description:
      'प्रस्तावना, मूल अधिकार, सरकार के नियम (DPSP), संसद, राष्ट्रपति, सुप्रीम कोर्ट और पंचायत।',
    image: '/assets/flat/subject-polity-flat.png',
  },
  {
    subject: 'Geography',
    hindiLabel: 'भारत और विश्व भूगोल',
    description:
      'अक्षांश-देशांतर, पहाड़-पठार, नदी तंत्र, मिट्टी-फसलें, जनगणना और परिवहन नक्शों के साथ।',
    image: '/assets/flat/subject-geography-flat.png',
  },
  {
    subject: 'History',
    hindiLabel: 'पूरा भारतीय इतिहास',
    description:
      'सिंधु-वैदिक, मौर्य-गुप्त, दिल्ली सल्तनत, मुगल काल, भक्ति-सूफी और 1857 से 1947 तक का आज़ादी संग्राम।',
    image: '/assets/flat/subject-history-flat.png',
  },
  {
    subject: 'Economics',
    hindiLabel: 'भारतीय अर्थव्यवस्था',
    description:
      'पंचवर्षीय योजनाएँ, नीति आयोग, RBI नीति, बैंक, गरीबी-बेरोजगारी, बजट और टैक्स के आसान चार्ट।',
    image: '/assets/flat/subject-economics-flat.png',
  },
  {
    subject: 'Static GK',
    hindiLabel: 'स्टैटिक सामान्य ज्ञान',
    description:
      'मंदिर शैली, भाषाएँ, चित्रकला-किताबें, लोक और शास्त्रीय नृत्य, शास्त्रीय संगीत-घराने व त्योहार।',
    image: '/assets/flat/subject-static-gk-flat.png',
  },
  {
    subject: 'Science',
    hindiLabel: 'विज्ञान (जीव और रसायन विज्ञान)',
    description:
      'कोशिका, मानव शरीर, विटामिन-रोग, पदार्थ, परमाणु, pH स्केल और धातु–अधातु एकदम आसान भाषा में।',
    image: '/assets/flat/subject-science-flat.png',
  },
];

function ResilientFlatImage({
  src,
  alt,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full min-h-[160px] clay-inset flex flex-col items-center justify-center p-4 text-center">
        <Compass className="w-8 h-8 text-[#C82962] mb-2" />
        <p className="font-hindi text-xs font-semibold text-[#25151E]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-contain rounded-[18px]"
    />
  );
}

export function HomeView({
  manifest,
  progress,
  uploadedPdfCount,
  uploadedQuestionCount,
  user,
  authLoading,
  authError,
  onSignIn,
  onClearAuthError,
  onOpenLecture,
  onBrowseSubject,
  onOpenProgress,
  onOpenAskAi,
  isPwaInstalled,
  canNativeInstall,
  installingPwa,
  onOpenPwaModal,
  offlineStatus,
  downloadingOffline,
  offlineError,
  onDownloadAllOffline,
  effectiveLayout,
}: HomeViewProps) {
  const isAndroid = effectiveLayout === 'android';
  const totalLectures = manifest.length;
  const completedCount = progress.completedLectures.length;
  const completionPct =
    totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;
  const totalSlides = manifest.reduce((acc, item) => acc + item.slidesCount, 0);
  const totalFacts = manifest.reduce((acc, item) => acc + item.extractedFactsCount, 0);

  const recentNumber = progress.lastOpenedLecture ?? 1;
  const recentEntry =
    manifest.find((m) => m.lectureNumber === recentNumber) ?? manifest[0];
  const recentSavedSlide = recentEntry
    ? (progress.lastSlideByLecture[recentEntry.lectureNumber] ?? 1)
    : 1;
  const recentTheme = getSubjectTheme(recentEntry?.subject);

  return (
    <main
      className={`mx-auto ${
        isAndroid
          ? 'max-w-[460px] px-3.5 py-5 space-y-6'
          : 'max-w-[1280px] px-4 sm:px-8 py-8 sm:py-12 space-y-12'
      }`}
    >
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="rounded-2xl border border-[#E8C59B] bg-[#FFF6EB] px-5 py-3.5 flex items-center justify-between gap-4 font-hindi text-xs sm:text-sm text-[#25151E]"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={onClearAuthError}
              aria-label="संदेश बंद करें"
              className="p-1 text-[#9A4A0D] hover:text-[#25151E] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Split Section (Android-first stack -> Laptop 12-col split) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`clay-surface ${isAndroid ? 'p-5' : 'p-6 sm:p-10'}`}
      >
        <div
          className={`grid gap-6 items-stretch ${
            isAndroid ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12 lg:gap-8'
          }`}
        >
          <div
            className={`flex flex-col justify-between space-y-5 ${
              isAndroid ? '' : 'lg:col-span-7'
            }`}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="space-y-3"
            >
              <p className="font-hindi text-xs font-extrabold tracking-wide text-[#C82962]">
                परमार SSC व रेलवे NTPC GK/GS सीरीज 2026-27 · आसान हिंदी मोड
              </p>
              <h1
                className={`font-hindi font-extrabold tracking-tight text-[#25151E] leading-[1.24] ${
                  isAndroid
                    ? 'text-2xl'
                    : 'text-3xl sm:text-4xl lg:text-[40px]'
                }`}
                style={{ textWrap: 'balance' }}
              >
                आसान हिंदी में सभी 34 लेक्चर और 5-विकल्प पोस्टमार्टम PYQ अभ्यास
              </h1>
              <p className="font-hindi reader-point-text text-[#513342] max-w-2xl">
                हर विषय के रंगीन स्लाइड, नक्शे, आसान बोलचाल के नोट्स और हर लेक्चर के बाद 5 विकल्पों वाला पोस्टमार्टम PYQ टेस्ट — जहाँ सही जवाब के साथ बाकी 4 विकल्प भी समझाए जाते हैं।
              </p>
            </motion.div>

            {/* Clean unboxed stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              className="pt-3 border-t border-[#E6CFD7]/80 grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {[
                { label: 'कुल लेक्चर', value: String(totalLectures), color: '#C82962' },
                { label: 'कुल स्लाइड्स', value: totalSlides.toLocaleString('en-US'), color: '#0F766E' },
                { label: 'पढ़ने के तथ्य', value: totalFacts.toLocaleString('en-US'), color: '#0369A1' },
                {
                  label: 'मेरी PYQ PDF',
                  value: uploadedPdfCount > 0 ? `${uploadedQuestionCount} सवाल` : 'अपलोड करें',
                  color: '#4338CA',
                },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.16 + idx * 0.05,
                    type: 'spring',
                    stiffness: 320,
                    damping: 24,
                  }}
                >
                  <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">{stat.label}</p>
                  <p
                    className="text-2xl font-extrabold font-mono-num"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22 }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenLecture(recentNumber, recentSavedSlide, 'slides')}
                className="clay-btn-primary px-6 py-3 font-hindi text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962]"
              >
                <Play className="w-4 h-4" />
                लेक्चर {String(recentNumber).padStart(2, '0')} से आगे पढ़ें
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenLecture(recentNumber, recentSavedSlide, 'pyq')}
                className="clay-btn-soft px-5 py-3 font-hindi text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileUp className="w-4 h-4 text-[#4338CA]" />
                पोस्टमार्टम PYQ / PDF जोड़ें
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onBrowseSubject('All')}
                className="clay-btn-soft px-5 py-3 font-hindi text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#0F766E]" />
                सभी 34 लेक्चर देखें
              </motion.button>
              <PWAInstallButton
                isInstalled={isPwaInstalled}
                canNativeInstall={canNativeInstall}
                installing={installingPwa}
                variant="hero"
                onAction={onOpenPwaModal}
              />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className={isAndroid ? 'order-first' : 'lg:col-span-5'}
          >
            <div
              className={`h-full flat-illustration-frame p-2 sm:p-3 overflow-hidden flex items-center justify-center bg-[#FFF6F8] ${
                isAndroid ? 'aspect-[3/2]' : 'min-h-[240px] lg:min-h-[320px]'
              }`}
            >
              <ResilientFlatImage
                src="/assets/flat/hero-study-flat.png"
                alt="Android और Laptop पर परमार GK/GS हिंदी अध्ययन"
                fallbackTitle="परमार GK/GS आसान हिंदी मंच"
              />
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Continue Learning & Multi-User Overall Progress */}
      <section
        className={`grid gap-6 items-stretch ${
          isAndroid ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {recentEntry && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            whileHover={{ y: -3 }}
            className={`clay-card p-5 sm:p-7 flex flex-col justify-between space-y-5 ${
              isAndroid ? '' : 'lg:col-span-7'
            }`}
            style={{
              background: `linear-gradient(145deg, #FFFFFF 0%, ${recentTheme.surfaceTintHex} 100%)`,
              borderColor: recentTheme.borderHex,
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4 text-xs text-[#513342]">
                <span className="font-hindi font-extrabold" style={{ color: recentTheme.accentHex }}>
                  पिछली बार पढ़ा गया लेक्चर
                </span>
                <span className="font-hindi font-mono-num">
                  लेक्चर {String(recentEntry.lectureNumber).padStart(2, '0')} · स्लाइड{' '}
                  {recentSavedSlide} / {recentEntry.slidesCount}
                </span>
              </div>
              <h2 className="font-hindi text-xl sm:text-2xl font-bold text-[#25151E]">
                {simplifyHindiText(recentEntry.hindiTitle)}
              </h2>
              <p className="font-hindi text-sm text-[#513342] pt-1">
                {simplifyHindiText(recentEntry.summaryHindi)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E6CFD7]/70">
              <div className="font-hindi text-xs font-semibold text-[#513342] font-mono-num">
                {recentTheme.hindiName} · {recentEntry.extractedFactsCount} तथ्य ·{' '}
                {recentEntry.slidesCount} स्लाइड
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onOpenLecture(recentEntry.lectureNumber, recentSavedSlide, 'pyq')}
                  className="clay-btn-soft px-4 py-2.5 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: recentTheme.accentHex }} />
                  PYQ अभ्यास
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, x: 2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onOpenLecture(recentEntry.lectureNumber, recentSavedSlide, 'slides')}
                  className="clay-btn-primary px-5 py-2.5 font-hindi text-xs font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ background: recentTheme.buttonGradientCss }}
                >
                  स्लाइड {recentSavedSlide} से पढ़ें
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          whileHover={{ y: -3 }}
          className={`clay-card p-5 sm:p-7 flex flex-col justify-between space-y-5 ${
            isAndroid ? '' : 'lg:col-span-5'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="font-hindi text-xs font-extrabold text-[#C82962]">आपकी कुल प्रगति</p>
              <h2 className="font-hindi text-2xl font-extrabold text-[#25151E] font-mono-num">
                {completedCount} / {totalLectures} लेक्चर पूरे
              </h2>
              <p className="font-hindi text-xs text-[#513342] truncate">
                {user
                  ? `क्लाउड से जुड़ा खाता · ${user.displayName || user.email}`
                  : 'लोकल मोड · डिवाइस सिंक के लिए Google लॉगिन करें'}
              </p>
            </div>
            <div className="w-16 h-16 flat-illustration-frame overflow-hidden shrink-0 p-1">
              <ResilientFlatImage
                src="/assets/flat/progress-trophy-flat.png"
                alt="प्रगति ट्रॉफी"
                fallbackTitle="प्रगति"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-hindi text-xs font-semibold text-[#513342]">
              <span>कितना पूरा हुआ</span>
              <span className="font-mono-num text-[#25151E]">{completionPct}%</span>
            </div>
            <div className="w-full h-4 clay-inset p-0.5 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.max(completionPct, completedCount > 0 ? 4 : 0)}%`,
                }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  background: 'linear-gradient(90deg, #38BDF8 0%, #C82962 55%, #F59E0B 100%)',
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6CFD7]/70">
            {!user ? (
              <motion.button
                type="button"
                disabled={authLoading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={onSignIn}
                className="clay-btn-primary px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <GoogleMarkIcon />
                {authLoading ? 'लॉगिन हो रहा है...' : 'Google से सेव करें'}
              </motion.button>
            ) : (
              <motion.button
                type="button"
                disabled={authLoading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={onSignIn}
                className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#C82962]" />
                खाता बदलें
              </motion.button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenProgress}
              className="clay-btn-soft px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4B]" />
              प्रगति चार्ट देखें
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* Offline-First Course Pack & Android Download Strip */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.2 }}
        className="clay-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(145deg, #FFFFFF 0%, #EEF9F4 100%)',
          borderColor: '#CBEAD9',
        }}
      >
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-hindi text-xs font-extrabold text-[#0F766E]">
              <WifiOff className="w-4 h-4 shrink-0" />
              ऑफ़लाइन-फर्स्ट Android पढ़ाई पैक
            </span>
            <span className="font-mono-num text-xs font-extrabold text-[#136F4B]">
              {offlineStatus.cachedCount} / {offlineStatus.totalCount} लेक्चर सेव
            </span>
          </div>
          <h2 className="font-hindi text-xl sm:text-2xl font-extrabold text-[#25151E]">
            बिना इंटरनेट पढ़ने के लिए पूरा कोर्स फोन में सेव करें
          </h2>
          <p className="font-hindi text-xs sm:text-sm text-[#513342]">
            एक क्लिक में सभी 34 लेक्चर, नक्शे और पोस्टमार्टम PYQ आपके फोन में सेव हो जाते हैं — फिर ट्रेन, बस या कमजोर नेटवर्क में भी पढ़ाई नहीं रुकेगी।
          </p>
          <div className="w-full max-w-md h-3 clay-inset p-0.5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(offlineStatus.percentage, offlineStatus.cachedCount > 0 ? 4 : 0)}%`,
                background: 'linear-gradient(90deg, #0F766E 0%, #10B981 100%)',
              }}
            />
          </div>
          {offlineError && (
            <p className="font-hindi text-xs font-semibold text-[#B42318]">
              {offlineError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {offlineStatus.isFullyOfflineReady ? (
            <div className="clay-inset px-4 py-3 inline-flex items-center gap-2 font-hindi text-xs sm:text-sm font-extrabold text-[#136F4B]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              सभी 34 लेक्चर ऑफ़लाइन तैयार हैं
            </div>
          ) : (
            <motion.button
              type="button"
              disabled={downloadingOffline}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void onDownloadAllOffline()}
              className="clay-btn-primary px-5 py-3 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
                color: '#FFFFFF',
              }}
            >
              <HardDriveDownload className="w-4 h-4" />
              {downloadingOffline
                ? `सेव हो रहा है (${offlineStatus.cachedCount}/34)...`
                : `पूरा कोर्स ऑफ़लाइन डाउनलोड करें`}
            </motion.button>
          )}

          {!isPwaInstalled && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenPwaModal}
              className="clay-btn-soft px-4 py-3 font-hindi text-xs sm:text-sm font-bold text-[#25151E] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-[#C82962]" />
              Android ऐप कैसे डाउनलोड करें
            </motion.button>
          )}
        </div>
      </motion.section>

      {/* Multi-Colored Subject Modules */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-hindi text-2xl font-extrabold text-[#25151E]">
              विषय के अनुसार चुनें (6 रंगीन खंड)
            </h2>
            <p className="font-hindi text-sm text-[#513342]">
              हर विषय की अपनी अलग रंग थीम, आसान हिंदी नोट्स और पोस्टमार्टम PYQ अभ्यास है
            </p>
          </div>
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              onClick={() => onOpenAskAi('मुझे किस विषय से पढ़ाई शुरू करनी चाहिए?')}
              className="font-hindi text-xs sm:text-sm font-bold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI से सलाह लें
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onBrowseSubject('All')}
              className="font-hindi text-sm font-bold text-[#C82962] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              सभी 34 लेक्चर देखें
            </motion.button>
          </div>
        </div>

        <div
          className={`grid gap-5 ${
            isAndroid ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
          }`}
        >
          {SUBJECT_CARDS.map((card, idx) => {
            const theme = getSubjectTheme(card.subject);
            const subjectDecks = manifest.filter((m) => m.subject === card.subject);
            const subjectCompleted = subjectDecks.filter((m) =>
              progress.completedLectures.includes(m.lectureNumber)
            ).length;
            const subjectSlides = subjectDecks.reduce((acc, m) => acc + m.slidesCount, 0);

            return (
              <motion.button
                key={card.subject}
                type="button"
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.38,
                  delay: 0.08 + idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onBrowseSubject(card.subject)}
                className="clay-card clay-card-interactive p-5 sm:p-6 text-left flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  background: `linear-gradient(150deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
                  borderColor: theme.borderHex,
                }}
              >
                <div className="space-y-3 w-full">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p
                        className="font-hindi text-xs font-extrabold tracking-wide"
                        style={{ color: theme.accentHex }}
                      >
                        {theme.shortHindi} · {subjectDecks.length} लेक्चर
                      </p>
                      <h3 className="font-hindi text-lg font-extrabold text-[#25151E] mt-0.5">
                        {card.hindiLabel}
                      </h3>
                    </div>
                    <div className="w-14 h-14 flat-illustration-frame overflow-hidden shrink-0 p-1">
                      <ResilientFlatImage
                        src={card.image}
                        alt={card.hindiLabel}
                        fallbackTitle={card.hindiLabel}
                      />
                    </div>
                  </div>
                  <p className="font-hindi reader-point-text text-[#513342]">
                    {card.description}
                  </p>
                </div>

                <div
                  className="w-full pt-3 border-t flex items-center justify-between font-hindi text-xs font-semibold text-[#513342] font-mono-num"
                  style={{ borderColor: theme.borderHex }}
                >
                  <span>{subjectSlides} स्लाइड्स</span>
                  <span className="font-extrabold" style={{ color: theme.accentDeepHex }}>
                    {subjectCompleted}/{subjectDecks.length} पूरे
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
