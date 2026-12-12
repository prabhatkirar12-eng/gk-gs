import { WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface OfflineStatusBannerProps {
  isOnline: boolean;
  cachedCount: number;
  totalCount: number;
}

export function OfflineStatusBanner({
  isOnline,
  cachedCount,
  totalCount,
}: OfflineStatusBannerProps) {
  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="relative z-30 bg-[#0F766E] text-white border-b border-[#0D5F59]"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 font-hindi text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              ऑफ़लाइन मोड चालू — आपके सेव किए गए {cachedCount}/{totalCount} लेक्चर और PYQ बिना इंटरनेट काम कर रहे हैं।
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
