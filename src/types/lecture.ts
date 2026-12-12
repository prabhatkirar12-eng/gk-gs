export type SubjectCategory =
  | 'Science'
  | 'Static GK'
  | 'Economics'
  | 'History'
  | 'Geography'
  | 'Polity';

export type SlideLayoutType =
  | 'cover'
  | 'concept'
  | 'comparison'
  | 'timeline'
  | 'diagram'
  | 'personalities'
  | 'pyq'
  | 'revision';

export type VisualDiagramKind =
  | 'matter-states'
  | 'atom-structure'
  | 'ph-scale'
  | 'cell-organelles'
  | 'human-heart'
  | 'digestive-tract'
  | 'nephron-kidney'
  | 'plant-vascular'
  | 'genetics-mendel'
  | 'music-gharana-map'
  | 'classical-dances-india'
  | 'paintings-india-map'
  | 'temple-architecture'
  | 'five-year-plans'
  | 'poverty-lorenz'
  | 'rbi-monetary-tools'
  | 'gdp-circular-flow'
  | 'revolt-1857-map'
  | 'gandhi-satyagraha-timeline'
  | 'congress-sessions-map'
  | 'social-reformers-tree'
  | 'european-factories-map'
  | 'bhakti-sufi-map'
  | 'mughal-timeline'
  | 'delhi-sultanate-dynasties'
  | 'gupta-golden-age'
  | 'sangam-post-mauryan'
  | 'mauryan-buddhism-jainism'
  | 'ivc-vedic-map'
  | 'census-transport-india'
  | 'landforms-earth-layers'
  | 'soils-crops-india'
  | 'indian-rivers-basin'
  | 'himalayas-plateaus-map'
  | 'latitudes-winds-cells'
  | 'judiciary-bodies-tree'
  | 'president-emergency-matrix'
  | 'parliament-structure'
  | 'panchayat-citizenship'
  | 'dpsp-duties-languages'
  | 'preamble-fundamental-rights';

export interface SlideTableData {
  headers: string[];
  rows: string[][];
}

export interface SlideTimelineEvent {
  date: string;
  title: string;
  detail: string;
}

export interface SlidePyqItem {
  question: string;
  answer: string;
  explanation: string;
}

export interface SlidePersonalityItem {
  name: string;
  role: string;
  contribution: string;
}

export interface SlideDiagramSpec {
  kind: VisualDiagramKind;
  caption: string;
  highlights?: string[];
}

export interface SlideMapPin {
  pointIndex: number;
  xPct: number;
  yPct: number;
  labelHindi: string;
  noteHindi: string;
}

export interface SlideRealMapSpec {
  imageSrc: string;
  titleHindi: string;
  captionHindi: string;
  focusAreaLabel?: string;
  pins: SlideMapPin[];
}

export interface LectureSlide {
  id: string;
  slideNumber: number;
  topic: string;
  title: string;
  subtitle?: string;
  type: SlideLayoutType;
  points?: string[];
  keyHighlight?: string;
  examTip?: string;
  table?: SlideTableData;
  timeline?: SlideTimelineEvent[];
  pyqs?: SlidePyqItem[];
  personalities?: SlidePersonalityItem[];
  diagram?: SlideDiagramSpec;
  realMap?: SlideRealMapSpec;
  asrNote?: string;
}

export interface CoverageChecklistItem {
  id: string;
  topic: string;
  factSummary: string;
  slideNumbers: number[];
  verified: boolean;
  asrFlag?: string;
}

export interface LectureDeck {
  lectureNumber: number;
  filename: string;
  originalTitle: string;
  hindiTitle: string;
  subject: SubjectCategory;
  hindiSubject: string;
  youtubeUrl: string;
  wordCount: number;
  extractedFactsCount: number;
  totalSlides: number;
  verificationStatus: 'Verified' | 'Verified with ASR Notes';
  topicsCovered: string[];
  asrDiscrepancies: string[];
  slides: LectureSlide[];
  coverageChecklist: CoverageChecklistItem[];
}

export interface LectureManifestEntry {
  lectureNumber: number;
  filename: string;
  originalTitle: string;
  hindiTitle: string;
  subject: SubjectCategory;
  hindiSubject: string;
  youtubeUrl: string;
  wordCount: number;
  processingStatus: 'Completed';
  extractedFactsCount: number;
  slidesCount: number;
  verificationStatus: 'Verified' | 'Verified with ASR Notes';
  topicsCovered: string[];
  summaryHindi: string;
}

export interface LearningProgressState {
  completedLectures: number[];
  lastOpenedLecture: number | null;
  lastSlideByLecture: Record<number, number>;
  updatedAt: string;
}

export interface PostmortemOption {
  label: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  text: string;
  isCorrect: boolean;
  /** Easy-Hindi postmortem explanation: why it is right, OR what topic/concept this wrong option actually relates to */
  relatedNote: string;
  relatedTopic?: string;
}

export interface PostmortemPyqQuestion {
  id: string;
  lectureNumber: number;
  subject: SubjectCategory;
  source: 'lecture' | 'pdf' | 'ai';
  sourceLabel: string;
  topic: string;
  question: string;
  options: PostmortemOption[];
  correctAnswerSummary: string;
  mainExplanation: string;
  examTag?: string;
}

export interface UploadedPdfSource {
  id: string;
  fileName: string;
  uploadedAt: string;
  questionCount: number;
  sizeBytes: number;
  lectureBreakdown?: Record<number, number>;
}

export interface PyqPracticeAttempt {
  selectedIndex: number;
  isCorrect: boolean;
  answeredAt: string;
}
