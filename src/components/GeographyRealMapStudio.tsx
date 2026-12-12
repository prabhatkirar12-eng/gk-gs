import { useEffect, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { SlideRealMapSpec } from '../types/lecture';
import type { ResolvedSlideVisual } from '../utils/slideVisualResolver';

interface GeographyRealMapStudioProps {
  spec: SlideRealMapSpec;
  realVisual: ResolvedSlideVisual;
  activePointIndex: number | null;
  onSelectPointIndex: (idx: number) => void;
  onAskAboutPin?: (pinLabel: string, noteHindi: string) => void;
}

export function GeographyRealMapStudio({
  spec,
  realVisual,
  activePointIndex,
  onSelectPointIndex,
  onAskAboutPin,
}: GeographyRealMapStudioProps) {
  const [viewMode, setViewMode] = useState<'photo' | 'pins'>('pins');
  const [photoSrc, setPhotoSrc] = useState(realVisual.imageSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setPhotoSrc(realVisual.imageSrc);
    setImgFailed(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [realVisual.imageSrc, realVisual.fallbackSrc, spec.imageSrc, spec.titleHindi, viewMode]);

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

  const pins = spec.pins ?? [];
  const selectedPin =
    pins.find((p) => p.pointIndex === activePointIndex) ?? pins[0] ?? null;

  const activeSrc = viewMode === 'photo' ? photoSrc : spec.imageSrc;
  const handleImgError = () => {
    if (viewMode === 'photo' && photoSrc !== realVisual.fallbackSrc) {
      setPhotoSrc(realVisual.fallbackSrc);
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

  const renderMapSurface = (isFullModal: boolean) => (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#DFB9BE] bg-[#24161D] select-none ${
        isFullModal ? 'h-[64vh] sm:h-[70vh] w-full' : 'w-full aspect-[16/9]'
      }`}
      onPointerDown={isFullModal ? handlePointerDown : undefined}
      onPointerMove={isFullModal ? handlePointerMove : undefined}
      onPointerUp={isFullModal ? handlePointerUp : undefined}
      style={{ cursor: isFullModal && zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default' }}
    >
      {imgFailed ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 bg-[#FAECEE]">
          <Compass className="w-10 h-10 text-[#B82D5B]" />
          <p className="font-hindi text-sm font-bold text-[#331722]">{spec.titleHindi}</p>
        </div>
      ) : (
        <div
          className="relative w-full h-full transition-transform duration-150 ease-out"
          style={
            isFullModal
              ? {
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }
              : undefined
          }
        >
          <img
            src={activeSrc}
            alt={viewMode === 'photo' ? realVisual.altHindi : spec.titleHindi}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={handleImgError}
            onClick={() => {
              if (!isFullModal && viewMode === 'photo') setLightboxOpen(true);
            }}
            className={`w-full h-full ${
              viewMode === 'photo'
                ? isFullModal
                  ? 'object-contain bg-[#1E1319]'
                  : 'object-cover cursor-zoom-in'
                : 'object-contain bg-[#F8F1E7]'
            }`}
          />

          {/* Photo Attribution Scrim in 4K Real View */}
          {viewMode === 'photo' && !isFullModal && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-10 pb-3">
              <p className="font-hindi text-xs font-bold text-white truncate">
                {realVisual.focusLabelHindi}
              </p>
              <p className="text-[11px] font-medium text-white/80 truncate">
                {realVisual.attributionText}
              </p>
            </div>
          )}

          {/* Interactive Point Pins in Pin Map Mode */}
          {viewMode === 'pins' &&
            pins.map((pin) => {
              const isSelected = selectedPin?.pointIndex === pin.pointIndex;
              const displayNum = pin.pointIndex + 1;
              return (
                <motion.button
                  key={`${pin.pointIndex}-${pin.labelHindi}`}
                  type="button"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{
                    opacity: 1,
                    scale: isSelected ? 1.08 : 1,
                  }}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPointIndex(pin.pointIndex);
                  }}
                  aria-label={`बिंदु ${displayNum}: ${pin.labelHindi}`}
                  title={`${displayNum}. ${pin.labelHindi}`}
                  style={{
                    left: `${Math.min(95, Math.max(5, pin.xPct))}%`,
                    top: `${Math.min(92, Math.max(8, pin.yPct))}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full transition-colors cursor-pointer shadow-md ${
                    isSelected
                      ? 'z-20 bg-[#B82D5B] text-white px-2.5 py-1 ring-4 ring-[#FFB3C6]/80'
                      : 'z-10 bg-white/95 text-[#331722] border border-[#B82D5B] px-2 py-0.5 hover:bg-[#FFB3C6]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.55, 1], opacity: [0.65, 0, 0.65] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-full bg-[#FFB3C6] -z-10 pointer-events-none"
                    />
                  )}
                  <span className="font-mono-num text-[11px] font-extrabold leading-none">
                    {displayNum}
                  </span>
                  {isSelected && (
                    <span className="font-hindi text-[11px] font-bold whitespace-nowrap max-w-[140px] truncate">
                      {pin.labelHindi}
                    </span>
                  )}
                </motion.button>
              );
            })}
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="clay-inset p-4 sm:p-5 space-y-4"
    >
      {/* Header Row with View Mode Switch + 4K Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <p className="font-hindi text-[11px] font-extrabold tracking-wide text-[#B82D5B] inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            4K भूगोल दृश्य व मानचित्र
            {spec.focusAreaLabel ? ` · ${spec.focusAreaLabel}` : ''}
          </p>
          <h2 className="font-hindi text-sm sm:text-base font-extrabold text-[#331722]">
            {spec.titleHindi}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex rounded-xl bg-[#EFE4E8] p-1 border border-[#DFB9BE]"
            role="tablist"
            aria-label="दृश्य मोड चुनें"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'pins'}
              onClick={() => setViewMode('pins')}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                viewMode === 'pins'
                  ? 'bg-white text-[#25151E] shadow-xs'
                  : 'text-[#5B3343] hover:text-[#25151E]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#B82D5B]" />
              पिन मानचित्र
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'photo'}
              onClick={() => setViewMode('photo')}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                viewMode === 'photo'
                  ? 'bg-white text-[#25151E] shadow-xs'
                  : 'text-[#5B3343] hover:text-[#25151E]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#B82D5B]" />
              4K वास्तविक दृश्य
            </button>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setLightboxOpen(true)}
            className="clay-btn-primary min-h-[38px] px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            4K ज़ूम
          </motion.button>
        </div>
      </div>

      {/* Inline Map / 4K Photo Viewport */}
      {renderMapSurface(false)}

      {/* Point Selector Chips */}
      {pins.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {pins.map((pin) => {
            const active = selectedPin?.pointIndex === pin.pointIndex;
            return (
              <motion.button
                key={`chip-${pin.pointIndex}`}
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectPointIndex(pin.pointIndex)}
                className={`px-3 py-1.5 font-hindi text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active ? 'clay-btn-primary text-[#331722]' : 'clay-btn-soft text-[#5B3343]'
                }`}
              >
                <span className="font-mono-num text-[11px] font-extrabold text-[#B82D5B]">
                  {String(pin.pointIndex + 1).padStart(2, '0')}
                </span>
                <span>{pin.labelHindi}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Selected Point Spatial Explanation */}
      <AnimatePresence mode="wait">
        {selectedPin && (
          <motion.div
            key={`pin-card-${selectedPin.pointIndex}-${selectedPin.labelHindi}`}
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#E79AAE] bg-[#FCE8EE] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <p className="font-hindi text-xs font-extrabold text-[#B82D5B]">
                मानचित्र बिंदु {String(selectedPin.pointIndex + 1).padStart(2, '0')} —{' '}
                {selectedPin.labelHindi}
              </p>
              <p className="font-hindi text-xs sm:text-sm text-[#331722] leading-relaxed">
                {selectedPin.noteHindi}
              </p>
            </div>

            {onAskAboutPin && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onAskAboutPin(selectedPin.labelHindi, selectedPin.noteHindi)}
                className="clay-btn-soft px-3 py-2 font-hindi text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B82D5B]" />
                आसान हिंदी में समझें
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="font-hindi text-xs text-[#5B3343]">{spec.captionHindi}</p>

      {/* 4K Zoom & Pan Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#331722]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="4K भूगोल दृश्य व एटलस ज़ूम व्यू"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="w-full max-w-6xl bg-[#FCF7F9] rounded-3xl p-4 sm:p-6 space-y-4 shadow-2xl border border-[#DFB9BE]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-hindi text-sm sm:text-base font-extrabold text-[#331722] truncate">
                    {viewMode === 'photo' ? realVisual.focusLabelHindi : spec.titleHindi}
                  </p>
                  <p className="font-hindi text-xs text-[#5B3343] truncate">
                    {viewMode === 'photo'
                      ? `${realVisual.attributionText} · ज़ूम ${Math.round(zoom * 100)}%`
                      : `4K पिन मानचित्र · ज़ूम ${Math.round(zoom * 100)}%`}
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
                    className="clay-btn-soft min-h-[40px] px-3 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    रीसेट
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="clay-btn-primary min-h-[40px] px-3.5 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    बंद करें
                  </button>
                </div>
              </div>

              {renderMapSurface(true)}

              {selectedPin && (
                <div className="rounded-2xl border border-[#E79AAE] bg-[#FCE8EE] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-hindi text-xs sm:text-sm text-[#331722]">
                    <strong className="text-[#B82D5B]">
                      {selectedPin.pointIndex + 1}. {selectedPin.labelHindi}:
                    </strong>{' '}
                    {selectedPin.noteHindi}
                  </p>
                  {pins.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {pins.map((p) => (
                        <button
                          key={`modal-pin-${p.pointIndex}`}
                          type="button"
                          onClick={() => onSelectPointIndex(p.pointIndex)}
                          className={`px-2.5 py-1 font-mono-num text-xs font-bold cursor-pointer ${
                            selectedPin.pointIndex === p.pointIndex
                              ? 'clay-btn-primary'
                              : 'clay-btn-soft text-[#5B3343]'
                          }`}
                        >
                          {p.pointIndex + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
