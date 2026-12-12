import { useEffect, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ResolvedSlideVisual } from '../utils/slideVisualResolver';

interface SlideRealVisualStageProps {
  visual: ResolvedSlideVisual;
  accentHex: string;
}

export function SlideRealVisualStage({ visual, accentHex }: SlideRealVisualStageProps) {
  const [imgSrc, setImgSrc] = useState(visual.imageSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setImgSrc(visual.imageSrc);
    setImgFailed(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [visual.imageSrc, visual.fallbackSrc, visual.altHindi]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxOpen]);

  const handleImageError = () => {
    if (imgSrc !== visual.fallbackSrc) {
      setImgSrc(visual.fallbackSrc);
    } else {
      setImgFailed(true);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPan({
      x: e.clientX - dragOrigin.x,
      y: e.clientY - dragOrigin.y,
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const isStage = visual.variant === 'stage';

  return (
    <>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-[#DFC7D0] bg-[#24161D] ${
          isStage
            ? 'aspect-[16/9] max-h-[400px]'
            : 'h-48 sm:h-56'
        }`}
      >
        {imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 bg-[#F8F1F4]">
            <ImageIcon className="w-8 h-8" style={{ color: accentHex }} />
            <p className="font-hindi text-sm font-bold text-[#25151E]">
              {visual.focusLabelHindi}
            </p>
          </div>
        ) : (
          <img
            src={imgSrc}
            alt={visual.altHindi}
            referrerPolicy="no-referrer"
            loading="eager"
            onError={handleImageError}
            onClick={() => setLightboxOpen(true)}
            className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 hover:scale-[1.02]"
          />
        )}

        {/* Measured bottom scrim for accessible Hindi caption, Wikimedia resolution source & 4K Zoom action */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 sm:px-5 pt-12 pb-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="font-hindi text-xs sm:text-sm font-bold text-white truncate">
              {visual.focusLabelHindi}
            </p>
            <p className="text-[11px] font-medium text-white/80 truncate">
              {visual.attributionText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="pointer-events-auto min-h-[36px] px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#25151E] font-hindi text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-md transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" style={{ color: accentHex }} />
            4K ज़ूम
          </button>
        </div>
      </div>

      {/* Interactive 4K Zoom & Pan Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#1D0F16]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="4K स्लाइड चित्र ज़ूम व्यू"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="w-full max-w-6xl bg-[#FCF7F9] rounded-3xl p-4 sm:p-6 space-y-4 shadow-2xl border border-[#DFC7D0]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-hindi text-sm sm:text-base font-extrabold text-[#25151E] truncate">
                    {visual.focusLabelHindi}
                  </p>
                  <p className="font-hindi text-xs text-[#513342] truncate">
                    {visual.attributionText} · ज़ूम {Math.round(zoom * 100)}%
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                    disabled={zoom <= 1}
                    aria-label="ज़ूम कम करें"
                    className="clay-btn-soft min-w-[40px] min-h-[40px] p-2 inline-flex items-center justify-center cursor-pointer disabled:opacity-45"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                    disabled={zoom >= 3.5}
                    aria-label="ज़ूम बढ़ाएँ"
                    className="clay-btn-soft min-w-[40px] min-h-[40px] p-2 inline-flex items-center justify-center cursor-pointer disabled:opacity-45"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="clay-btn-soft min-h-[40px] px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    रीसेट
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="clay-btn-primary min-h-[40px] px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    बंद करें
                  </button>
                </div>
              </div>

              <div
                className="relative overflow-hidden rounded-2xl border border-[#DFC7D0] bg-[#1E1319] h-[62vh] sm:h-[70vh] w-full select-none"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{ cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default' }}
              >
                <div
                  className="w-full h-full transition-transform duration-150 ease-out flex items-center justify-center"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={visual.altHindi}
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    draggable={false}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
