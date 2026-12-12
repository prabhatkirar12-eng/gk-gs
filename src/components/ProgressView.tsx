import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  LogOut,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { User } from 'firebase/auth';
import type {
  LearningProgressState,
  LectureManifestEntry,
  PyqPracticeAttempt,
  SubjectCategory,
} from '../types/lecture';
import { ClayToggle } from './ClayToggle';
import { GoogleMarkIcon } from './TopBar';
import { getSubjectTheme } from '../utils/subjectTheme';
import { simplifyHindiText } from '../utils/easyHindi';
import type { EffectiveDeviceLayout } from '../utils/readingLayout';

interface ProgressViewProps {
  manifest: LectureManifestEntry[];
  progress: LearningProgressState;
  pyqAttempts: Record<string, PyqPracticeAttempt>;
  user: User | null;
  authLoading: boolean;
  cloudSyncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenLecture: (lectureNumber: number, slideNumber?: number, tab?: 'slides' | 'pyq') => void;
  onToggleComplete: (lectureNumber: number, completed: boolean) => void;
  onResetProgress: () => void;
  onOpenAskAi: (preset?: string) => void;
  effectiveLayout: EffectiveDeviceLayout;
}

const SUBJECT_ORDER: SubjectCategory[] = [
  'Polity',
  'Geography',
  'History',
  'Economics',
  'Static GK',
  'Science',
];

export function ProgressView({
  manifest,
  progress,
  pyqAttempts,
  user,
  authLoading,
  cloudSyncing,
  onSignIn,
  onSignOut,
  onOpenLecture,
  onToggleComplete,
  onResetProgress,
  onOpenAskAi,
  effectiveLayout,
}: ProgressViewProps) {
  const isAndroid = effectiveLayout === 'android';
  const [confirmReset, setConfirmReset] = useState(false);

  const completedSet = new Set(progress.completedLectures);
  const completedCount = completedSet.size;
  const totalCount = manifest.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const masteredFacts = manifest
    .filter((m) => completedSet.has(m.lectureNumber))
    .reduce((acc, m) => acc + m.extractedFactsCount, 0);
  const totalFacts = manifest.reduce((acc, m) => acc + m.extractedFactsCount, 0);

  const attemptValues = Object.values(pyqAttempts);
  const totalAttemptedPyqs = attemptValues.length;
  const correctPyqs = attemptValues.filter((a) => a.isCorrect).length;

  return (
    <main
      className={`mx-auto space-y-6 ${
        isAndroid
          ? 'max-w-[460px] px-3.5 py-5'
          : 'max-w-[1280px] px-4 sm:px-8 py-8 sm:py-10 space-y-8'
      }`}
    >
      {/* Top Progress Summary & Multi-User Account Sync */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="clay-surface p-5 sm:p-8 space-y-6"
      >
        <div
          className={`flex flex-col justify-between gap-5 ${
            isAndroid ? '' : 'md:flex-row md:items-center'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 flat-illustration-frame overflow-hidden shrink-0 p-1.5">
              <img
                src="/assets/flat/progress-trophy-flat.png"
                alt="पढ़ाई प्रगति ट्रॉफी"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1">
              <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[#25151E]">
                मेरी पढ़ाई और PYQ प्रगति
              </h1>
              <p className="font-hindi text-sm text-[#513342]">
                सभी 34 लेक्चर, विषयवार तैयारी और पोस्टमार्टम PYQ अभ्यास का पूरा हिसाब
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenAskAi()}
              className="clay-btn-primary px-4 py-2.5 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI से पूछें
            </motion.button>
            {!confirmReset ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setConfirmReset(true)}
                className="clay-btn-soft px-4 py-2.5 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                प्रगति रीसेट करें
              </motion.button>
            ) : (
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="clay-btn-primary px-4 py-2.5 font-hindi text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  पक्का रीसेट करें
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setConfirmReset(false)}
                  className="clay-btn-soft px-3 py-2.5 font-hindi text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  रद्द करें
                </motion.button>
              </div>
            )}
          </div>
        </div>

        {/* Multi-user Google Account Sync Bar */}
        <div className="clay-inset p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Cloud className="w-5 h-5 text-[#C82962] shrink-0" />
            <div className="min-w-0">
              {user ? (
                <>
                  <p className="text-sm font-bold text-[#25151E] truncate">
                    {user.displayName || 'Google विद्यार्थी'} · {user.email}
                  </p>
                  <p className="font-hindi text-xs text-[#136F4B] font-semibold">
                    {cloudSyncing
                      ? 'प्रगति क्लाउड पर सेव हो रही है...'
                      : 'आपका क्लाउड सिंक चालू है'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-hindi text-sm font-bold text-[#25151E]">
                    अभी लोकल मोड में सेव हो रहा है
                  </p>
                  <p className="font-hindi text-xs text-[#513342]">
                    किसी भी मोबाइल या कंप्यूटर पर प्रगति सेव रखने के लिए Google से लॉगिन करें
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!user ? (
              <motion.button
                type="button"
                disabled={authLoading}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSignIn}
                className="clay-btn-primary px-4 py-2.5 font-hindi text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <GoogleMarkIcon />
                {authLoading ? 'लॉगिन हो रहा है...' : 'Google लॉगिन'}
              </motion.button>
            ) : (
              <>
                <motion.button
                  type="button"
                  disabled={authLoading}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onSignIn}
                  className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#C82962]" />
                  खाता बदलें
                </motion.button>
                <motion.button
                  type="button"
                  disabled={authLoading}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onSignOut}
                  className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  लॉगआउट
                </motion.button>
              </>
            )}
          </div>
        </div>

        {/* Summary Metrics & Bar */}
        <div
          className={`grid gap-5 pt-2 border-t border-[#E6CFD7] ${
            isAndroid ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          <div>
            <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">पूरे हुए लेक्चर</p>
            <p className="text-2xl font-extrabold text-[#25151E] font-mono-num mt-1">
              {completedCount} / {totalCount} ({percentage}%)
            </p>
          </div>
          <div>
            <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">पढ़े गए तथ्य</p>
            <p className="text-2xl font-extrabold text-[#0F766E] font-mono-num mt-1">
              {masteredFacts.toLocaleString('en-US')} / {totalFacts.toLocaleString('en-US')}
            </p>
          </div>
          <div>
            <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">पोस्टमार्टम PYQ हल किए</p>
            <p className="text-2xl font-extrabold text-[#4338CA] font-mono-num mt-1">
              {correctPyqs} सही / {totalAttemptedPyqs} कुल
            </p>
          </div>
          <div>
            <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">आखिरी खुला लेक्चर</p>
            <p className="font-hindi text-2xl font-extrabold text-[#C82962] font-mono-num mt-1">
              {progress.lastOpenedLecture
                ? `लेक्चर ${String(progress.lastOpenedLecture).padStart(2, '0')}`
                : 'कोई नहीं'}
            </p>
          </div>
        </div>

        <div className="w-full h-4 clay-inset p-0.5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${Math.max(percentage, completedCount > 0 ? 4 : 0)}%`,
            }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: 'linear-gradient(90deg, #14B8A6 0%, #3B82F6 50%, #EC4899 100%)',
            }}
          />
        </div>
      </motion.section>

      {/* Multi-Colored Subject Breakdown */}
      <section
        className={`grid gap-4 ${
          isAndroid ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
        }`}
      >
        {SUBJECT_ORDER.map((subject, idx) => {
          const theme = getSubjectTheme(subject);
          const items = manifest.filter((m) => m.subject === subject);
          const done = items.filter((m) => completedSet.has(m.lectureNumber)).length;
          const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

          return (
            <motion.div
              key={subject}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.08 + idx * 0.04 }}
              whileHover={{ y: -3 }}
              className="clay-card p-5 space-y-3"
              style={{
                background: `linear-gradient(150deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
                borderColor: theme.borderHex,
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-hindi text-base font-extrabold text-[#25151E]">
                  {theme.hindiName}
                </h2>
                <span
                  className="text-xs font-extrabold font-mono-num"
                  style={{ color: theme.accentHex }}
                >
                  {done} / {items.length} ({pct}%)
                </span>
              </div>
              <div className="w-full h-3 clay-inset p-0.5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.max(pct, done > 0 ? 5 : 0)}%`,
                  }}
                  transition={{
                    duration: 0.7,
                    delay: 0.1 + idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    background: theme.gradientCss,
                  }}
                />
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* 34-Lecture Checklist Grid */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.18 }}
        className="clay-surface p-6 sm:p-8 space-y-5"
      >
        <h2 className="font-hindi text-xl font-extrabold text-[#25151E]">
          सभी 34 लेक्चर की सूची
        </h2>
        <div className="divide-y divide-[#E6CFD7]/80">
          {manifest.map((item, idx) => {
            const theme = getSubjectTheme(item.subject);
            const isDone = completedSet.has(item.lectureNumber);
            const savedSlide = progress.lastSlideByLecture[item.lectureNumber] ?? 1;
            const pad = String(item.lectureNumber).padStart(2, '0');

            return (
              <motion.div
                key={item.lectureNumber}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.015, 0.25) }}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-hindi text-xs text-[#513342] font-mono-num">
                    <span className="font-extrabold" style={{ color: theme.accentHex }}>
                      लेक्चर {pad}
                    </span>
                    <span>·</span>
                    <span>{theme.shortHindi}</span>
                    <span>·</span>
                    <span>
                      स्लाइड {savedSlide} / {item.slidesCount}
                    </span>
                  </div>
                  <p className="font-hindi text-base font-bold text-[#25151E]">
                    {simplifyHindiText(item.hindiTitle)}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <ClayToggle
                    id={`prog-toggle-${item.lectureNumber}`}
                    checked={isDone}
                    onChange={(next) => onToggleComplete(item.lectureNumber, next)}
                    label={isDone ? 'पूरा हुआ' : 'बाकी'}
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onOpenLecture(item.lectureNumber, savedSlide, 'pyq')}
                    className="clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    PYQ
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onOpenLecture(item.lectureNumber, savedSlide, 'slides')}
                    className="clay-btn-soft px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#136F4B]" />
                    ) : (
                      <Play className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                    )}
                    खोलें
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>
    </main>
  );
}
