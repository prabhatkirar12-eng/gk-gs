import { Download, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';

interface PWAInstallButtonProps {
  isInstalled: boolean;
  canNativeInstall: boolean;
  installing: boolean;
  variant?: 'topbar' | 'hero';
  onAction: () => void;
}

export function PWAInstallButton({
  isInstalled,
  canNativeInstall,
  installing,
  variant = 'topbar',
  onAction,
}: PWAInstallButtonProps) {
  if (isInstalled) {
    return null;
  }

  if (variant === 'hero') {
    return (
      <motion.button
        type="button"
        disabled={installing}
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={onAction}
        className="clay-btn-soft px-5 py-3 font-hindi text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer border border-[#CBEAD9] text-[#0F766E] disabled:opacity-60"
      >
        <Smartphone className="w-4 h-4 text-[#0F766E]" />
        {canNativeInstall ? 'Android ऐप इंस्टॉल करें' : 'Android ऐप डाउनलोड (ऑफ़लाइन)'}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      disabled={installing}
      whileHover={{ scale: 1.03, y: -1 }}
      whileTap={{ scale: 0.96 }}
      onClick={onAction}
      aria-label="Android ऐप डाउनलोड करें"
      className="clay-btn-soft px-3 py-2 text-xs font-hindi font-bold text-[#0F766E] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
    >
      <Download className="w-3.5 h-3.5 shrink-0" />
      <span className="hidden sm:inline">Android ऐप</span>
      <span className="sm:hidden">ऐप</span>
    </motion.button>
  );
}
