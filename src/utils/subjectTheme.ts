import type { SubjectCategory } from '../types/lecture';

export interface SubjectTheme {
  subject: SubjectCategory | 'All';
  hindiName: string;
  shortHindi: string;
  accentHex: string;
  accentDeepHex: string;
  softHex: string;
  surfaceTintHex: string;
  borderHex: string;
  blobOneHex: string;
  blobTwoHex: string;
  gradientCss: string;
  buttonGradientCss: string;
}

export const SUBJECT_THEMES: Record<SubjectCategory | 'All', SubjectTheme> = {
  All: {
    subject: 'All',
    hindiName: 'सभी विषय',
    shortHindi: 'सभी',
    accentHex: '#C82962',
    accentDeepHex: '#9E194A',
    softHex: '#FFE2EC',
    surfaceTintHex: '#FDF4F6',
    borderHex: '#EEB9CA',
    blobOneHex: '#FFB3C6',
    blobTwoHex: '#BEE9E8',
    gradientCss: 'linear-gradient(135deg, #FF9EBB 0%, #D9467A 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #FFC4D4 0%, #FF9FB9 55%, #EB789A 100%)',
  },
  Science: {
    subject: 'Science',
    hindiName: 'विज्ञान (रसायन व जीव)',
    shortHindi: 'विज्ञान',
    accentHex: '#0F766E',
    accentDeepHex: '#115E59',
    softHex: '#CCFBF1',
    surfaceTintHex: '#F0FDFA',
    borderHex: '#99F6E4',
    blobOneHex: '#7DE2D1',
    blobTwoHex: '#B8F2E6',
    gradientCss: 'linear-gradient(135deg, #2DD4BF 0%, #0F766E 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #99F6E4 0%, #5EEAD4 55%, #2DD4BF 100%)',
  },
  'Static GK': {
    subject: 'Static GK',
    hindiName: 'स्टैटिक सामान्य ज्ञान',
    shortHindi: 'स्टैटिक GK',
    accentHex: '#BE185D',
    accentDeepHex: '#9D174D',
    softHex: '#FCE7F3',
    surfaceTintHex: '#FFF1F6',
    borderHex: '#FBCFE8',
    blobOneHex: '#F9A8D4',
    blobTwoHex: '#FDE68A',
    gradientCss: 'linear-gradient(135deg, #FB7185 0%, #BE185D 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #FBCFE8 0%, #F9A8D4 55%, #F472B6 100%)',
  },
  Economics: {
    subject: 'Economics',
    hindiName: 'अर्थशास्त्र (पैसे व योजना)',
    shortHindi: 'अर्थशास्त्र',
    accentHex: '#B45309',
    accentDeepHex: '#92400E',
    softHex: '#FEF3C7',
    surfaceTintHex: '#FFFBEB',
    borderHex: '#FDE68A',
    blobOneHex: '#FCD34D',
    blobTwoHex: '#FDBA74',
    gradientCss: 'linear-gradient(135deg, #FBBF24 0%, #D97706 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #FDE68A 0%, #FCD34D 55%, #F59E0B 100%)',
  },
  History: {
    subject: 'History',
    hindiName: 'भारतीय इतिहास',
    shortHindi: 'इतिहास',
    accentHex: '#C2410C',
    accentDeepHex: '#9A3412',
    softHex: '#FFEDD5',
    surfaceTintHex: '#FFF7ED',
    borderHex: '#FED7AA',
    blobOneHex: '#FDBA74',
    blobTwoHex: '#FCA5A5',
    gradientCss: 'linear-gradient(135deg, #FB923C 0%, #C2410C 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #FED7AA 0%, #FDBA74 55%, #FB923C 100%)',
  },
  Geography: {
    subject: 'Geography',
    hindiName: 'भारत व विश्व भूगोल',
    shortHindi: 'भूगोल',
    accentHex: '#0369A1',
    accentDeepHex: '#075985',
    softHex: '#E0F2FE',
    surfaceTintHex: '#F0F9FF',
    borderHex: '#BAE6FD',
    blobOneHex: '#7DD3FC',
    blobTwoHex: '#A5F3FC',
    gradientCss: 'linear-gradient(135deg, #38BDF8 0%, #0369A1 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #BAE6FD 0%, #7DD3FC 55%, #38BDF8 100%)',
  },
  Polity: {
    subject: 'Polity',
    hindiName: 'संविधान और राजव्यवस्था',
    shortHindi: 'राजव्यवस्था',
    accentHex: '#4338CA',
    accentDeepHex: '#3730A3',
    softHex: '#E0E7FF',
    surfaceTintHex: '#EEF2FF',
    borderHex: '#C7D2FE',
    blobOneHex: '#A5B4FC',
    blobTwoHex: '#DDD6FE',
    gradientCss: 'linear-gradient(135deg, #818CF8 0%, #4338CA 100%)',
    buttonGradientCss: 'linear-gradient(145deg, #C7D2FE 0%, #A5B4FC 55%, #818CF8 100%)',
  },
};

export function getSubjectTheme(subject?: SubjectCategory | 'All' | null): SubjectTheme {
  if (!subject) return SUBJECT_THEMES.All;
  return SUBJECT_THEMES[subject] ?? SUBJECT_THEMES.All;
}
