import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, RefreshCw, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import type { EffectiveDeviceLayout } from '../utils/readingLayout';
import { PWAInstallButton } from './PWAInstallButton';

export type AppView = 'home' | 'lectures' | 'viewer' | 'progress' | 'atlas';

interface TopBarProps {
  activeView: AppView;
  accentHex?: string;
  onNavigate: (view: AppView) => void;
  onOpenAskAi: () => void;
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  isPwaInstalled: boolean;
  canNativeInstall: boolean;
  installingPwa: boolean;
  onPwaAction: () => void;
  effectiveLayout: EffectiveDeviceLayout;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'होम' },
  { id: 'lectures', label: 'सभी लेक्चर' },
  { id: 'atlas', label: 'भूगोल एटलस' },
  { id: 'viewer', label: 'स्लाइड व PYQ' },
  { id: 'progress', label: 'मेरी प्रगति' },
];

export function GoogleMarkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.11C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export function TopBar({
  activeView,
  accentHex = '#C82962',
  onNavigate,
  onOpenAskAi,
  user,
  authReady,
  authLoading,
  onSignIn,
  onSignOut,
  isPwaInstalled,
  canNativeInstall,
  installingPwa,
  onPwaAction,
  effectiveLayout,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [user?.photoURL]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const firstName =
    user?.displayName?.trim().split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'खाता';

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 w-full bg-[#FCF8F9]/90 backdrop-blur-md border-b border-[#E6CFD7]/80"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onNavigate('home')}
          className="font-hindi text-lg sm:text-xl font-extrabold tracking-tight text-[#25151E] whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962]"
        >
          परमार GK/GS
        </motion.button>

        {/* Zone 2: Clean single-line Hindi navigation links (laptop mode) */}
        <nav
          aria-label="मुख्य नेविगेशन"
          className={
            effectiveLayout === 'laptop'
              ? 'hidden md:flex items-center gap-7'
              : 'hidden'
          }
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 font-hindi text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962] ${
                  isActive ? '' : 'text-[#513342] hover:text-[#25151E]'
                }`}
                style={isActive ? { color: accentHex } : undefined}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="topbar-active-underline"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                )}
              </motion.button>
            );
          })}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenAskAi}
            className="py-1.5 font-hindi text-sm font-bold hover:text-[#25151E] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962]"
            style={{ color: accentHex }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI शिक्षक
          </motion.button>
        </nav>

        {/* Zone 3: Android Install + Single Primary Account / Sign-In Control */}
        <div className="relative flex items-center gap-2 sm:gap-2.5 shrink-0" ref={menuRef}>
          <PWAInstallButton
            isInstalled={isPwaInstalled}
            canNativeInstall={canNativeInstall}
            installing={installingPwa}
            variant="topbar"
            onAction={onPwaAction}
          />
          {!authReady ? (
            <div className="clay-inset px-4 py-2 font-hindi text-xs font-semibold text-[#6E4A5C] whitespace-nowrap shrink-0">
              जाँच जारी...
            </div>
          ) : !user ? (
            <motion.button
              type="button"
              disabled={authLoading}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onSignIn}
              className="clay-btn-primary px-4 py-2 text-xs font-hindi font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962]"
            >
              <GoogleMarkIcon />
              <span>{authLoading ? 'लॉगिन हो रहा है...' : 'Google लॉगिन'}</span>
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="clay-btn-soft px-3.5 py-2 text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C82962]"
              >
                {user.photoURL && !imgFailed ? (
                  <img
                    src={user.photoURL}
                    alt={firstName}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-5 h-5 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-[#FFB3C6] text-[#25151E] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                    {firstName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[96px] truncate">{firstName}</span>
                <motion.span
                  animate={{ rotate: menuOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#513342]" />
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, scale: 0.92, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -8 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="absolute right-0 top-12 w-64 clay-surface p-4 space-y-3 z-50 origin-top-right"
                  >
                    <div className="pb-2 border-b border-[#E6CFD7] space-y-0.5">
                      <p className="text-xs font-extrabold text-[#25151E] truncate">
                        {user.displayName || 'Google विद्यार्थी'}
                      </p>
                      <p className="text-[11px] text-[#513342] truncate">{user.email}</p>
                    </div>

                    <motion.button
                      type="button"
                      role="menuitem"
                      disabled={authLoading}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setMenuOpen(false);
                        onSignIn();
                      }}
                      className="w-full clay-btn-soft px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#C82962]" />
                      खाता बदलें
                    </motion.button>

                    <motion.button
                      type="button"
                      role="menuitem"
                      disabled={authLoading}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full clay-btn-primary px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      लॉगआउट करें
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>

      {/* When Laptop mode is forced on a narrow screen, allow clean compact horizontal nav */}
      {effectiveLayout === 'laptop' && (
        <nav
          aria-label="लैपटॉप नेविगेशन (छोटी स्क्रीन)"
          className="md:hidden border-t border-[#E6CFD7]/60 px-4 py-1.5 flex items-center justify-between gap-3 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 font-hindi text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? '' : 'text-[#513342]'
                }`}
                style={isActive ? { color: accentHex } : undefined}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenAskAi}
            className="py-1.5 font-hindi text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
            style={{ color: accentHex }}
          >
            <Sparkles className="w-3 h-3" />
            AI शिक्षक
          </button>
        </nav>
      )}
    </motion.header>
  );
}
