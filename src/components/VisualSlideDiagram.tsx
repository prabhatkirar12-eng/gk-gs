import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { SlideDiagramSpec, SubjectCategory } from '../types/lecture';
import { resolveSlideVisual } from '../utils/slideVisualResolver';
import { SlideRealVisualStage } from './SlideRealVisualStage';

interface VisualSlideDiagramProps {
  spec: SlideDiagramSpec;
  subject: SubjectCategory;
  slideNumber: number;
  slideTitle: string;
  slideTopic: string;
  slidePoints?: string[];
  accentHex: string;
}

export function VisualSlideDiagram({
  spec,
  subject,
  slideNumber,
  slideTitle,
  slideTopic,
  slidePoints,
  accentHex,
}: VisualSlideDiagramProps) {
  const [selectedHighlight, setSelectedHighlight] = useState<number>(0);
  const highlights = spec.highlights ?? [];
  const safeHighlightIndex =
    highlights.length > 0 ? Math.min(selectedHighlight, highlights.length - 1) : 0;

  const visual = resolveSlideVisual(subject, {
    slideNumber,
    type: 'diagram',
    title: slideTitle,
    topic: slideTopic,
    points: slidePoints,
    diagram: spec,
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <SlideRealVisualStage visual={visual} accentHex={accentHex} />

      <p className="font-hindi text-xs sm:text-sm font-semibold text-[#513342] text-center">
        {spec.caption}
      </p>

      {highlights.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {highlights.map((item, idx) => {
              const active = safeHighlightIndex === idx;
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedHighlight(idx)}
                  className={`min-h-[38px] px-3.5 py-2 text-xs font-bold font-hindi text-left transition-colors cursor-pointer ${
                    active ? 'clay-btn-primary' : 'clay-btn-soft text-[#513342]'
                  }`}
                >
                  {idx + 1}. {item.split(':')[0]}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            {highlights[safeHighlightIndex] && (
              <motion.div
                key={safeHighlightIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="clay-inset px-4 py-3 font-hindi text-sm font-medium text-[#25151E]"
              >
                {highlights[safeHighlightIndex]}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
