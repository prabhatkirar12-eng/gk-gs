import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, GitBranch, Lightbulb, Sparkles } from 'lucide-react';
import type { LectureSlide } from '../types/lecture';
import { buildSlideMemoryMap } from '../utils/slideMemoryMap';
import type { SubjectTheme } from '../utils/subjectTheme';

interface SlideMemoryMapProps {
  slide: LectureSlide;
  theme: SubjectTheme;
  onSelectPointIndex?: (idx: number) => void;
  onAskAboutNode?: (text: string) => void;
}

export function SlideMemoryMap({
  slide,
  theme,
  onSelectPointIndex,
  onAskAboutNode,
}: SlideMemoryMapProps) {
  const mapData = useMemo(() => buildSlideMemoryMap(slide), [slide]);
  const [expanded, setExpanded] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    mapData.nodes[0]?.id ?? null
  );

  useEffect(() => {
    setSelectedNodeId(mapData.nodes[0]?.id ?? null);
  }, [slide.id, mapData.nodes]);

  if (mapData.nodes.length === 0) {
    return null;
  }

  const activeNode =
    mapData.nodes.find((n) => n.id === selectedNodeId) ?? mapData.nodes[0] ?? null;

  const modeLabel =
    mapData.mode === 'timeline'
      ? 'समयरेखा प्रवाह मैप (Timeline Map)'
      : mapData.mode === 'comparison'
        ? 'तुलना अंतर मैप (Comparison Map)'
        : 'देखकर याद करने का विज़ुअल मैप (Memory Map)';

  return (
    <section
      className="clay-inset p-4 sm:p-5 space-y-4"
      aria-label="देखकर याद करने का विज़ुअल मैप"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p
            className="font-hindi text-[11px] font-extrabold inline-flex items-center gap-1.5"
            style={{ color: theme.accentHex }}
          >
            <GitBranch className="w-3.5 h-3.5" />
            {modeLabel}
          </p>
          <h3 className="font-hindi text-sm sm:text-base font-extrabold text-[#25151E]">
            {mapData.centerTopic || mapData.centerTitle}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="clay-btn-soft min-h-[36px] px-3 py-1.5 font-hindi text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              मैप छोटा करें
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              मेमोरी मैप खोलें
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4">
          {/* Central Core Hub + Branch Connector */}
          <div
            className="rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2"
            style={{
              background: theme.softHex,
              borderColor: theme.borderHex,
            }}
          >
            <div className="min-w-0">
              <p
                className="font-hindi text-[11px] font-extrabold"
                style={{ color: theme.accentHex }}
              >
                केंद्रीय विषय (Core Focus)
              </p>
              <p className="font-hindi text-sm font-extrabold text-[#25151E]">
                {mapData.centerTitle}
              </p>
            </div>
            <span className="font-mono-num text-xs font-extrabold text-[#513342]">
              {mapData.nodes.length} मुख्य शाखाएँ
            </span>
          </div>

          {/* Structured Visual Branches (Timeline rail or Mind-Map Grid) */}
          <div
            className={
              mapData.mode === 'timeline'
                ? 'space-y-2.5 pl-3 border-l-2'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
            }
            style={mapData.mode === 'timeline' ? { borderColor: theme.accentHex } : undefined}
          >
            {mapData.nodes.map((node, idx) => {
              const isSelected = activeNode?.id === node.id;
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    onSelectPointIndex?.(idx);
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 transition-all cursor-pointer border ${
                    isSelected
                      ? 'shadow-sm'
                      : 'bg-white/75 hover:bg-white border-[#DFC7D0]'
                  }`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: theme.softHex,
                          borderColor: theme.accentHex,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="font-mono-num text-[11px] font-extrabold"
                      style={{ color: theme.accentHex }}
                    >
                      {node.stepNum} · {node.recallTag}
                    </span>
                    {node.cueBadge && (
                      <span
                        className="font-hindi text-[11px] font-extrabold truncate max-w-[140px]"
                        style={{ color: theme.accentHex }}
                      >
                        {node.cueBadge}
                      </span>
                    )}
                  </div>
                  <p className="font-hindi text-xs sm:text-sm font-extrabold text-[#25151E] leading-snug mb-1">
                    {node.heading}
                  </p>
                  <p className="font-hindi text-xs text-[#513342] leading-relaxed line-clamp-2">
                    {node.summary}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {/* Focused Node Detail Card */}
          <AnimatePresence mode="wait">
            {activeNode && (
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-white/90 border border-[#DFC7D0] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <p
                    className="font-hindi text-xs font-extrabold"
                    style={{ color: theme.accentHex }}
                  >
                    चुनी गई शाखा {activeNode.stepNum}
                    {activeNode.cueBadge ? ` · याद रखने का संकेत: ${activeNode.cueBadge}` : ''}
                  </p>
                  <p className="font-hindi text-xs sm:text-sm font-medium text-[#25151E] leading-relaxed">
                    {activeNode.fullText}
                  </p>
                </div>

                {onAskAboutNode && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutNode(
                        `इस बिंदु "${activeNode.fullText}" को याद रखने की आसान कहानी या ट्रिक बताएँ।`
                      )
                    }
                    className="clay-btn-soft min-h-[36px] px-3 py-1.5 font-hindi text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                    ट्रिक पूछें
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Memory Hook Anchor */}
          {mapData.memoryHook && (
            <div className="rounded-2xl bg-[#FFF7E2] border border-[#E7C97B] px-4 py-3 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" />
              <p className="font-hindi text-xs sm:text-sm font-semibold text-[#3C280B] leading-relaxed">
                <strong className="font-extrabold">मेमोरी सूत्र:</strong> {mapData.memoryHook}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
