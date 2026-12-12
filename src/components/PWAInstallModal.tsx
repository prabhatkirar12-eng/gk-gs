import { useEffect } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  HardDriveDownload,
  MoreVertical,
  Share,
  Smartphone,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { InstallPlatformMode, OfflinePackStatus } from '../utils/offlinePack';

interface PWAInstallModalProps {
  open: boolean;
  onClose: () => void;
  platformMode: InstallPlatformMode;
  canNativeInstall: boolean;
  installing: boolean;
  onNativeInstall: () => Promise<void>;
  offlineStatus: OfflinePackStatus;
  downloadingOffline: boolean;
  offlineError: string | null;
  onDownloadAllOffline: () => Promise<void>;
  onClearOffline: () => Promise<void>;
}

export function PWAInstallModal({
  open,
  onClose,
  platformMode,
  canNativeInstall,
  installing,
  onNativeInstall,
  offlineStatus,
  downloadingOffline,
  offlineError,
  onDownloadAllOffline,
  onClearOffline,
}: PWAInstallModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25151E]/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="clay-surface w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 relative"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src="/icon.svg"
                  alt="परमार GK/GS ऐप आइकन"
                  className="w-13 h-13 rounded-2xl shadow-md shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-hindi text-xs font-extrabold text-[#C82962]">
                    ऑफ़लाइन-फर्स्ट Android ऐप
                  </p>
                  <h2
                    id="pwa-install-modal-title"
                    className="font-hindi text-lg sm:text-xl font-extrabold text-[#25151E] leading-snug"
                  >
                    परमार GK/GS फोन में डाउनलोड करें
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="बंद करें"
                className="clay-btn-soft p-2 text-[#513342] hover:text-[#25151E] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Install Android App */}
            <div className="clay-card p-4 sm:p-5 space-y-3.5 bg-white">
              <div className="flex items-center gap-2 font-hindi text-sm font-extrabold text-[#25151E]">
                <Smartphone className="w-4 h-4 text-[#C82962] shrink-0" />
                <span>1. अपने Android फोन की होम स्क्रीन पर इंस्टॉल करें</span>
              </div>

              {canNativeInstall ? (
                <div className="space-y-3">
                  <p className="font-hindi text-xs sm:text-sm text-[#513342]">
                    आपका ब्राउज़र सीधे ऐप इंस्टॉल करने के लिए तैयार है। नीचे बटन दबाएँ — फोन में असली ऐप आइकन बन जाएगा और बिना Play Store के चलेगा।
                  </p>
                  <button
                    type="button"
                    disabled={installing}
                    onClick={() => void onNativeInstall()}
                    className="w-full clay-btn-primary px-5 py-3 font-hindi text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    {installing ? 'इंस्टॉल हो रहा है...' : 'अभी Android में इंस्टॉल करें'}
                  </button>
                </div>
              ) : platformMode === 'iframe-open-tab' ? (
                <div className="space-y-3">
                  <p className="font-hindi text-xs sm:text-sm text-[#513342]">
                    अभी ऐप प्रिव्यू फ्रेम के अंदर खुला है। अपने Android Chrome में सीधे डाउनलोड/इंस्टॉल पॉपअप पाने के लिए इसे नए टैब में खोलें:
                  </p>
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full clay-btn-primary px-5 py-3 font-hindi text-sm font-extrabold inline-flex items-center justify-center gap-2 no-underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    नए Chrome टैब में खोलकर इंस्टॉल करें
                  </a>
                  <ol className="font-hindi text-xs text-[#513342] space-y-1.5 pl-4 list-decimal">
                    <li>नए टैब में ऊपर दाईं ओर Chrome का ⋮ मेनू खोलें</li>
                    <li>
                      <strong>&quot;Add to Home screen&quot;</strong> या{' '}
                      <strong>&quot;Install app&quot;</strong> पर टैप करें
                    </li>
                    <li>होम स्क्रीन पर बने आइकन से बिना इंटरनेट पढ़ें</li>
                  </ol>
                </div>
              ) : platformMode === 'ios-safari' ? (
                <ol className="font-hindi text-xs sm:text-sm text-[#513342] space-y-2 pl-4 list-decimal">
                  <li className="flex items-start gap-1.5">
                    <span>
                      Safari में नीचे <Share className="w-3.5 h-3.5 inline text-[#0369A1]" />{' '}
                      <strong>Share</strong> बटन दबाएँ
                    </span>
                  </li>
                  <li>
                    नीचे स्क्रॉल करके <strong>&quot;Add to Home Screen&quot;</strong> चुनें
                  </li>
                  <li>
                    ऊपर दाईं ओर <strong>&quot;Add&quot;</strong> दबाएँ — ऐप तैयार है!
                  </li>
                </ol>
              ) : (
                <ol className="font-hindi text-xs sm:text-sm text-[#513342] space-y-2 pl-4 list-decimal">
                  <li>
                    Android Chrome में ऊपर दाईं ओर{' '}
                    <MoreVertical className="w-3.5 h-3.5 inline text-[#25151E]" />{' '}
                    <strong>तीन बिंदु (मेनू)</strong> खोलें
                  </li>
                  <li>
                    <strong>&quot;Install app&quot;</strong> या{' '}
                    <strong>&quot;Add to Home screen&quot;</strong> पर टैप करें
                  </li>
                  <li>
                    <strong>&quot;Install&quot;</strong> दबाते ही ऐप आपके फोन में डाउनलोड हो जाएगा।
                  </li>
                </ol>
              )}
            </div>

            {/* Step 2: Offline Course Pack */}
            <div
              className="clay-card p-4 sm:p-5 space-y-3.5"
              style={{
                background: 'linear-gradient(150deg, #FFFFFF 0%, #EEF9F4 100%)',
                borderColor: '#CBEAD9',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-hindi text-sm font-extrabold text-[#25151E]">
                  <WifiOff className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>2. सभी 34 लेक्चर ऑफ़लाइन सेव करें</span>
                </div>
                <span className="font-mono-num text-xs font-extrabold text-[#0F766E]">
                  {offlineStatus.cachedCount} / {offlineStatus.totalCount}
                </span>
              </div>

              <p className="font-hindi text-xs text-[#513342]">
                एक बार सभी 34 लेक्चर और नक्शे फोन में सेव कर लें — फिर ट्रेन, गाँव या बिना नेटवर्क के भी स्लाइड्स और पोस्टमार्टम PYQ आराम से चलते रहेंगे।
              </p>

              <div className="w-full h-3 clay-inset p-0.5 overflow-hidden">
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

              <div className="flex flex-wrap items-center gap-2.5">
                {offlineStatus.isFullyOfflineReady ? (
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <span className="font-hindi text-xs font-extrabold text-[#136F4B] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      सभी 34 लेक्चर ऑफ़लाइन तैयार हैं
                    </span>
                    <button
                      type="button"
                      onClick={() => void onClearOffline()}
                      className="clay-btn-soft px-3 py-1.5 font-hindi text-[11px] font-bold text-[#513342] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      कैश साफ करें
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={downloadingOffline}
                    onClick={() => void onDownloadAllOffline()}
                    className="w-full clay-btn-primary px-4 py-2.5 font-hindi text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    style={{
                      background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
                      color: '#FFFFFF',
                    }}
                  >
                    <HardDriveDownload className="w-4 h-4" />
                    {downloadingOffline
                      ? `ऑफ़लाइन सेव हो रहा है (${offlineStatus.cachedCount}/34)...`
                      : `पूरा कोर्स ऑफ़लाइन डाउनलोड करें (${offlineStatus.cachedCount}/34)`}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
