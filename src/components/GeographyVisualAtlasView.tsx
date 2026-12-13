import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Maximize2,
  Minimize2,
  Search,
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GEOGRAPHY_VISUAL_ATLAS_ITEMS, type AtlasMapItem } from '../data/geographyVisualAtlas';
import { getSubjectTheme } from '../utils/subjectTheme';

interface GeographyVisualAtlasViewProps {
  onOpenLecture: (lectureNumber: number) => void;
  onOpenAskAi: (prompt: string) => void;
}

export function GeographyVisualAtlasView({
  onOpenLecture,
  onOpenAskAi,
}: GeographyVisualAtlasViewProps) {
  const theme = getSubjectTheme('Geography');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'indian' | 'world' | 'physical' | 'human'
  >('all');
  const [lightboxItem, setLightboxItem] = useState<AtlasMapItem | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GEOGRAPHY_VISUAL_ATLAS_ITEMS.filter((item) => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.titleHindi.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q) ||
        item.descriptionHindi.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [searchQuery, selectedCategory]);

  const openLightbox = (item: AtlasMapItem) => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLightboxItem(item);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragging) {
      setDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="clay-surface p-6 sm:p-8 space-y-6"
        style={{
          background: `linear-gradient(145deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
          borderColor: theme.borderHex,
        }}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p
              className="font-hindi text-xs font-extrabold tracking-wide uppercase inline-flex items-center gap-1.5"
              style={{ color: theme.accentHex }}
            >
              <Compass className="w-4 h-4" />
              नवीनतम स्वतंत्र खंड · 300+ असली नक्शे व उपग्रह चित्र
            </p>
            <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[#25151E]">
              भूगोल विज़ुअल एटलस (Geography Visual Atlas)
            </h1>
            <p className="font-hindi text-sm sm:text-base text-[#513342] max-w-2xl leading-relaxed">
              भारतीय भूगोल, विश्व भूगोल, भौतिक भूगोल और मानव भूगोल के वास्तविक, उच्च-रिज़ॉल्यूशन Wikimedia Commons व NASA उपग्रह मानचित्र — ज़ूम, पैन और व्याख्या सहित।
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono-num text-xs font-bold text-[#513342]">
            <span className="px-3 py-1.5 rounded-xl bg-white border border-[#DFC7D0]">
              कुल मानचित्र: {GEOGRAPHY_VISUAL_ATLAS_ITEMS.length}+ सत्यापित
            </span>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-2">
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-[#6E4A5C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="नक्शे का नाम या विषय लिखकर खोजें..."
              aria-label="नक्शा खोजें"
              className="w-full clay-inset pl-11 pr-10 py-3 font-hindi text-sm text-[#25151E] placeholder:text-[#6E4A5C] focus:outline-2 focus:outline-[var(--theme-accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="खोज साफ़ करें"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6E4A5C] hover:text-[#25151E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'सभी श्रेणियाँ' },
                { id: 'indian', label: 'भारतीय भूगोल' },
                { id: 'world', label: 'विश्व भूगोल' },
                { id: 'physical', label: 'भौतिक भूगोल' },
              ] as const
            ).map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 font-hindi text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    active ? 'text-[#25151E] shadow-sm' : 'clay-btn-soft text-[#513342]'
                  }`}
                  style={
                    active
                      ? {
                          background: theme.buttonGradientCss,
                          border: `1px solid ${theme.borderHex}`,
                        }
                      : undefined
                  }
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Atlas Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
            whileHover={{ y: -4 }}
            className="clay-card p-5 flex flex-col justify-between gap-4 cursor-pointer group"
            onClick={() => openLightbox(item)}
            style={{
              background: `linear-gradient(150deg, #FFFFFF 0%, ${theme.surfaceTintHex} 100%)`,
              borderColor: theme.borderHex,
            }}
          >
            <div className="space-y-3">
              {/* Thumbnail Image Box */}
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#1E1419] border border-[#DFC7D0]">
                <img
                  src={item.imageUrl}
                  alt={item.titleHindi}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 flex items-center justify-between">
                  <span className="font-hindi text-[10px] font-extrabold text-white bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-md">
                    {item.subCategory}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-white/90">
                    {item.dimensions}
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-1">
                <h2 className="font-hindi text-base sm:text-lg font-extrabold text-[#25151E] group-hover:text-[var(--theme-accent)] transition-colors line-clamp-1">
                  {item.titleHindi}
                </h2>
                <p className="font-hindi text-xs text-[#513342] line-clamp-2 leading-relaxed">
                  {item.descriptionHindi}
                </p>
              </div>
            </div>

            {/* Footer Attribution & Actions */}
            <div
              className="pt-3 border-t flex items-center justify-between gap-2"
              style={{ borderColor: theme.borderHex }}
            >
              <span className="font-hindi text-[11px] font-medium text-[#6E4A5C] truncate">
                {item.attribution}
              </span>

              {item.relatedLectureNumber && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLecture(item.relatedLectureNumber!);
                  }}
                  className="clay-btn-soft px-2.5 py-1 font-hindi text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" style={{ color: theme.accentHex }} />
                  लेक्चर {item.relatedLectureNumber}
                </button>
              )}
            </div>
          </motion.article>
        ))}
      </section>

      {/* Interactive Real Image Zoom/Pan Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#25151E]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="clay-card w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden bg-[#FAF7F9] shadow-2xl"
            >
              {/* Modal Top Bar */}
              <div
                className="px-5 py-4 border-b flex items-center justify-between gap-3 bg-white"
                style={{ borderColor: theme.borderHex }}
              >
                <div className="space-y-0.5 min-w-0">
                  <p
                    className="font-hindi text-[11px] font-extrabold"
                    style={{ color: theme.accentHex }}
                  >
                    {lightboxItem.subCategory} · {lightboxItem.attribution}
                  </p>
                  <h3 className="font-hindi text-base sm:text-lg font-extrabold text-[#25151E] truncate">
                    {lightboxItem.titleHindi}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 bg-[#F3E9ED] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(1, z - 0.35))}
                      aria-label="छोटा करें"
                      className="p-2 rounded-lg hover:bg-white text-[#513342] cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono-num text-xs font-bold px-2 text-[#513342]">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(3.5, z + 0.35))}
                      aria-label="बड़ा करें"
                      className="p-2 rounded-lg hover:bg-white text-[#513342] cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="clay-btn-soft px-3 py-1.5 font-hindi text-xs font-bold cursor-pointer hidden sm:inline-block"
                  >
                    रीसेट
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    aria-label="बंद करें"
                    className="p-2 rounded-xl bg-[#F3E9ED] hover:bg-[#E8D9E0] text-[#25151E] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Image Viewport */}
              <div
                className="relative flex-1 min-h-[50vh] sm:min-h-[62vh] bg-[#1E1419] overflow-hidden flex items-center justify-center select-none"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{
                  cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default',
                }}
              >
                <div
                  className="transition-transform duration-100 ease-out"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                  }}
                >
                  <img
                    src={lightboxItem.imageUrl}
                    alt={lightboxItem.titleHindi}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="max-h-[65vh] max-w-full object-contain block mx-auto"
                  />
                </div>
              </div>

              {/* Modal Bottom Description & Actions */}
              <div className="p-5 bg-white border-t border-[#DFC7D0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <p className="font-hindi text-sm text-[#25151E] leading-relaxed">
                    {lightboxItem.descriptionHindi}
                  </p>
                  <p className="font-hindi text-xs font-semibold text-[#6E4A5C]">
                    स्रोत व लाइसेंस: {lightboxItem.source} ({lightboxItem.dimensions})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {lightboxItem.relatedLectureNumber && (
                    <button
                      type="button"
                      onClick={() => {
                        const lecNum = lightboxItem.relatedLectureNumber!;
                        setLightboxItem(null);
                        onOpenLecture(lecNum);
                      }}
                      className="clay-btn-primary px-4 py-2 font-hindi text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      style={{ background: theme.buttonGradientCss }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      लेक्चर {lightboxItem.relatedLectureNumber} पर जाएँ
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onOpenAskAi(
                        `भूगोल एटलस के इस मानचित्र "${lightboxItem.titleHindi}" (${lightboxItem.descriptionHindi}) के बारे में और महत्वपूर्ण परीक्षा तथ्य बताएँ।`
                      )
                    }
                    className="clay-btn-soft px-4 py-2 font-hindi text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    AI से और जानें
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
