import type { LectureSlide } from '../types/lecture';

export type MemoryMapMode = 'mindmap' | 'timeline' | 'comparison';

export interface MemoryMapNode {
  id: string;
  stepNum: string;
  heading: string;
  cueBadge: string | null;
  summary: string;
  fullText: string;
  recallTag: string;
}

export interface MemoryMapComparisonRow {
  lead: string;
  details: string[];
}

export interface SlideMemoryMapData {
  mode: MemoryMapMode;
  centerTitle: string;
  centerTopic: string;
  nodes: MemoryMapNode[];
  comparisonHeaders: string[];
  comparisonRows: MemoryMapComparisonRow[];
  memoryHook: string | null;
}

const YEAR_OR_ARTICLE_REGEX =
  /(अनुच्छेद\s*\d+[A-Za-zक-ह]*|\d{3,4}\s*(?:ई\.पू\.|ई\.|BCE|CE|AD)?|\d+(?:वाँ|वीं|वें|st|nd|rd|th)?\s*संशोधन|\d+(?:\.\d+)?\s*(?:%|किमी|मीटर|L|°[NS]?))/i;

function detectRecallTag(text: string): string {
  const lower = text.toLowerCase();
  if (/(अनुच्छेद|article|संशोधन|अधिनियम|नियम|धारा|सूत्र)/.test(lower)) {
    return 'नियम / अनुच्छेद';
  }
  if (/(कब|\d{3,4}|सदी|काल|वर्ष|साल|युद्ध|आंदोलन)/.test(lower)) {
    return 'कब / घटना';
  }
  if (/(कहाँ|नदी|पर्वत|पठार|दर्रा|झील|राज्य|शहर|बंदरगाह|केंद्र|मंदिर)/.test(lower)) {
    return 'कहाँ / स्थान';
  }
  if (/(किसने|संस्थापक|जनक|अध्यक्ष|राजा|शासक|गवर्नर|लेखक|नर्तक)/.test(lower)) {
    return 'कौन / व्यक्तित्व';
  }
  return 'मुख्य बिंदु';
}

function extractCueBadge(text: string): string | null {
  const match = text.match(YEAR_OR_ARTICLE_REGEX);
  if (match && match[1]) {
    return match[1].trim();
  }
  const parenMatch = text.match(/\(([^()]{2,26})\)/);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].trim();
  }
  return null;
}

function splitHeadingAndSummary(rawText: string, index: number): { heading: string; summary: string } {
  const clean = rawText
    .replace(/^\s*\d*\s*[)\]]+[,.\s–—-]*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const colonIdx = clean.indexOf(':');
  const dashIdx = clean.indexOf('—');

  const splitAt =
    colonIdx > 2 && colonIdx <= 48
      ? colonIdx
      : dashIdx > 2 && dashIdx <= 48
        ? dashIdx
        : -1;

  if (splitAt > 0) {
    const heading = clean.slice(0, splitAt).trim();
    const rest = clean.slice(splitAt + 1).trim();
    return {
      heading,
      summary: rest.length > 125 ? `${rest.slice(0, 122).trim()}…` : rest || heading,
    };
  }

  const words = clean.split(' ');
  const heading =
    words.length > 4 ? `${words.slice(0, 4).join(' ')}` : `बिंदु ${index + 1}`;
  const summary = clean.length > 125 ? `${clean.slice(0, 122).trim()}…` : clean;
  return { heading, summary };
}

export function buildSlideMemoryMap(slide: LectureSlide): SlideMemoryMapData {
  const memoryHook = slide.examTip || slide.keyHighlight || null;

  // 1. Timeline Flow Map
  if (slide.timeline && slide.timeline.length > 0) {
    const nodes: MemoryMapNode[] = slide.timeline.slice(0, 10).map((ev, idx) => ({
      id: `tl-${idx}`,
      stepNum: String(idx + 1).padStart(2, '0'),
      heading: ev.title,
      cueBadge: ev.date || extractCueBadge(ev.detail),
      summary: ev.detail.length > 130 ? `${ev.detail.slice(0, 127).trim()}…` : ev.detail,
      fullText: `${ev.date ? `${ev.date} — ` : ''}${ev.title}: ${ev.detail}`,
      recallTag: 'क्रम / वर्ष',
    }));
    return {
      mode: 'timeline',
      centerTitle: slide.title,
      centerTopic: slide.topic,
      nodes,
      comparisonHeaders: [],
      comparisonRows: [],
      memoryHook,
    };
  }

  // 2. Comparison Matrix Map
  if (slide.table && slide.table.rows.length > 0) {
    const comparisonRows: MemoryMapComparisonRow[] = slide.table.rows.slice(0, 8).map((row) => ({
      lead: row[0] ?? '',
      details: row.slice(1),
    }));
    const nodes: MemoryMapNode[] = comparisonRows.map((row, idx) => ({
      id: `tbl-${idx}`,
      stepNum: String(idx + 1).padStart(2, '0'),
      heading: row.lead || `पंक्ति ${idx + 1}`,
      cueBadge: extractCueBadge(row.details.join(' ')),
      summary: row.details.filter(Boolean).join(' · '),
      fullText: `${row.lead}: ${row.details.filter(Boolean).join(' — ')}`,
      recallTag: 'तुलना अंतर',
    }));
    return {
      mode: 'comparison',
      centerTitle: slide.title,
      centerTopic: slide.topic,
      nodes,
      comparisonHeaders: slide.table.headers,
      comparisonRows,
      memoryHook,
    };
  }

  // 3. Hub-and-Spoke Mind Map from points / personalities / diagram highlights / pyqs
  const sourceItems: { text: string; forcedBadge?: string; forcedTag?: string }[] = [];

  if (slide.points && slide.points.length > 0) {
    for (const pt of slide.points.slice(0, 8)) {
      sourceItems.push({ text: pt });
    }
  } else if (slide.personalities && slide.personalities.length > 0) {
    for (const person of slide.personalities.slice(0, 8)) {
      sourceItems.push({
        text: `${person.name}: ${person.contribution}`,
        forcedBadge: person.role,
        forcedTag: 'व्यक्तित्व',
      });
    }
  } else if (slide.diagram?.highlights && slide.diagram.highlights.length > 0) {
    for (const h of slide.diagram.highlights.slice(0, 8)) {
      sourceItems.push({ text: h });
    }
  } else if (slide.pyqs && slide.pyqs.length > 0) {
    for (const q of slide.pyqs.slice(0, 6)) {
      sourceItems.push({
        text: `${q.question} — उत्तर: ${q.answer}`,
        forcedBadge: q.answer.slice(0, 32),
        forcedTag: 'PYQ तथ्य',
      });
    }
  }

  const nodes: MemoryMapNode[] = sourceItems.map((item, idx) => {
    const { heading, summary } = splitHeadingAndSummary(item.text, idx);
    return {
      id: `mm-${idx}`,
      stepNum: String(idx + 1).padStart(2, '0'),
      heading,
      cueBadge: item.forcedBadge ?? extractCueBadge(item.text),
      summary,
      fullText: item.text,
      recallTag: item.forcedTag ?? detectRecallTag(item.text),
    };
  });

  return {
    mode: 'mindmap',
    centerTitle: slide.title,
    centerTopic: slide.topic,
    nodes,
    comparisonHeaders: [],
    comparisonRows: [],
    memoryHook,
  };
}
