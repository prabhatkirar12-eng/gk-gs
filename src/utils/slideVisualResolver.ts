import catalogData from '../data/wikimediaSlideCatalog.json';
import type { LectureSlide, SubjectCategory, VisualDiagramKind } from '../types/lecture';

export interface WikimediaEntry {
  key: string;
  label: string;
  file: string;
  width: number;
  height: number;
  url: string;
  status: string;
  localSrc?: string;
}

const CATALOG = catalogData as Record<string, WikimediaEntry>;

export const SUBJECT_SLIDE_IMAGES: Record<SubjectCategory, string> = {
  Polity: '/src/assets/images/slide_polity_heritage_1797068234885.jpg',
  History: '/src/assets/images/slide_history_monuments_1797068236736.jpg',
  Geography: '/src/assets/images/slide_geography_landscape_1797068237119.jpg',
  Economics: '/src/assets/images/slide_economics_india_1797068236587.jpg',
  'Static GK': '/src/assets/images/slide_culture_temple_1797068239775.jpg',
  Science: '/src/assets/images/slide_science_lab_1797068237621.jpg',
};

export const SUBJECT_WIKIMEDIA_POOLS: Record<SubjectCategory, string[]> = {
  Polity: [
    'polity_constitution',
    'polity_preamble',
    'polity_ambedkar',
    'polity_parliament',
    'polity_rajya_sabha',
    'polity_lok_sabha',
    'polity_president',
    'polity_supreme_court',
    'polity_high_court',
    'polity_fundamental_rights',
    'polity_election',
    'polity_panchayat',
    'polity_emblem',
    'polity_federalism',
  ],
  Geography: [
    'geo_india_relief',
    'geo_himalayas',
    'geo_earth_layers',
    'geo_plate_tectonics',
    'geo_ganga',
    'geo_india_rivers',
    'geo_brahmaputra',
    'geo_indus',
    'geo_western_ghats',
    'geo_deccan_traps',
    'geo_monsoon',
    'geo_atmospheric_winds',
    'geo_thar_desert',
    'geo_sundarbans',
    'geo_glaciers_landforms',
    'geo_oceans',
    'geo_andaman',
    'geo_soil_profile',
    'geo_agriculture_wheat',
    'geo_dams',
    'geo_minerals',
    'geo_highways',
    'geo_railways',
    'geo_india_transport',
    'geo_ports',
  ],
  History: [
    'hist_mohenjo',
    'hist_dholavira',
    'hist_lothal',
    'hist_vedic',
    'hist_buddha',
    'hist_sarnath',
    'hist_sanchi',
    'hist_ashoka_pillar',
    'hist_jainism',
    'hist_sangam_chola',
    'hist_nalanda',
    'hist_deogarh',
    'hist_badami_chalukya',
    'hist_brihadisvara',
    'hist_konark',
    'hist_khajuraho',
    'hist_qutb',
    'hist_alai_darwaza',
    'hist_lodi_gardens',
    'hist_bhakti_sufi',
    'hist_vijayanagara',
    'hist_humayun',
    'hist_shershah',
    'hist_fatehpur',
    'hist_tajmahal',
    'hist_redfort',
    'hist_maratha_raigad',
    'hist_europeans_fort',
    'hist_plassey_bengal',
    'hist_mysore_tipu',
    'hist_revolt_1857',
    'hist_lucknow_residency',
    'hist_reformers',
    'hist_congress',
    'hist_jallianwala',
    'hist_gandhi_dandi',
    'hist_subhas_ina',
  ],
  Economics: [
    'econ_rbi',
    'econ_budget',
    'econ_currency',
    'econ_bse',
    'econ_industry_steel',
    'econ_green_revolution',
    'econ_amul_white',
    'econ_digital_infra',
  ],
  'Static GK': [
    'gk_languages_script',
    'hist_brihadisvara',
    'hist_konark',
    'hist_khajuraho',
    'gk_ajanta',
    'gk_ellora',
    'gk_madhubani',
    'gk_bharatanatyam',
    'gk_kathakali',
    'gk_kathak',
    'gk_odissi',
    'gk_sitar',
    'gk_tabla',
    'gk_carnatic',
    'gk_festivals',
  ],
  Science: [
    'sci_cell',
    'sci_mitosis',
    'sci_mitochondria',
    'sci_chloroplast',
    'sci_plant_vascular',
    'sci_heart',
    'sci_digestive',
    'sci_kidney',
    'sci_skeleton',
    'sci_brain',
    'sci_dna',
    'sci_mendel',
    'sci_states_matter',
    'sci_atom',
    'sci_periodic',
    'sci_acid_base',
    'sci_crystals_chem',
    'sci_electrolysis',
    'sci_metallurgy',
  ],
};

export const DIAGRAM_WIKIMEDIA_MAP: Record<VisualDiagramKind, string> = {
  'preamble-fundamental-rights': 'polity_preamble',
  'dpsp-duties-languages': 'polity_fundamental_rights',
  'panchayat-citizenship': 'polity_panchayat',
  'parliament-structure': 'polity_parliament',
  'president-emergency-matrix': 'polity_president',
  'judiciary-bodies-tree': 'polity_supreme_court',
  'ivc-vedic-map': 'hist_mohenjo',
  'mauryan-buddhism-jainism': 'hist_sanchi',
  'sangam-post-mauryan': 'hist_sangam_chola',
  'gupta-golden-age': 'hist_nalanda',
  'delhi-sultanate-dynasties': 'hist_qutb',
  'bhakti-sufi-map': 'hist_bhakti_sufi',
  'mughal-timeline': 'hist_tajmahal',
  'temple-architecture': 'hist_brihadisvara',
  'european-factories-map': 'hist_europeans_fort',
  'social-reformers-tree': 'hist_reformers',
  'congress-sessions-map': 'hist_congress',
  'gandhi-satyagraha-timeline': 'hist_gandhi_dandi',
  'revolt-1857-map': 'hist_revolt_1857',
  'landforms-earth-layers': 'geo_earth_layers',
  'himalayas-plateaus-map': 'geo_himalayas',
  'indian-rivers-basin': 'geo_india_rivers',
  'soils-crops-india': 'geo_agriculture_wheat',
  'latitudes-winds-cells': 'geo_atmospheric_winds',
  'census-transport-india': 'geo_india_transport',
  'gdp-circular-flow': 'econ_bse',
  'rbi-monetary-tools': 'econ_rbi',
  'poverty-lorenz': 'econ_budget',
  'five-year-plans': 'econ_industry_steel',
  'paintings-india-map': 'gk_madhubani',
  'classical-dances-india': 'gk_kathakali',
  'music-gharana-map': 'gk_sitar',
  'cell-organelles': 'sci_cell',
  'plant-vascular': 'sci_plant_vascular',
  'digestive-tract': 'sci_digestive',
  'human-heart': 'sci_heart',
  'nephron-kidney': 'sci_kidney',
  'genetics-mendel': 'sci_mendel',
  'matter-states': 'sci_states_matter',
  'atom-structure': 'sci_atom',
  'ph-scale': 'sci_acid_base',
};

export const DIAGRAM_TOPIC_LABELS_HINDI: Partial<Record<VisualDiagramKind, string>> = {
  'preamble-fundamental-rights': 'प्रस्तावना, मूल अधिकार और संविधान का ढांचा',
  'dpsp-duties-languages': 'नीति निदेशक तत्व, मूल कर्तव्य और 22 भाषाएँ',
  'panchayat-citizenship': 'पंचायती राज (73वाँ संशोधन) और नागरिकता',
  'parliament-structure': 'संसद के अंग — राष्ट्रपति, राज्यसभा और लोकसभा',
  'president-emergency-matrix': 'राष्ट्रपति की शक्तियाँ और आपातकाल प्रावधान',
  'judiciary-bodies-tree': 'सुप्रीम कोर्ट, हाई कोर्ट और संवैधानिक आयोग',
  'ivc-vedic-map': 'सिंधु घाटी सभ्यता और वैदिक काल के प्रमुख केंद्र',
  'mauryan-buddhism-jainism': 'मौर्य साम्राज्य, अशोक शिलालेख, बौद्ध व जैन परंपरा',
  'sangam-post-mauryan': 'संगम युग, चोल-चेर-पांड्य और मौर्योत्तर भारत',
  'gupta-golden-age': 'गुप्त काल — कला, साहित्य और विज्ञान का स्वर्ण युग',
  'delhi-sultanate-dynasties': 'दिल्ली सल्तनत के पाँच प्रमुख राजवंश',
  'bhakti-sufi-map': 'भक्ति और सूफी आंदोलन के प्रमुख संत व केंद्र',
  'mughal-timeline': 'मुगल साम्राज्य का क्रम, स्थापत्य और प्रशासन',
  'temple-architecture': 'नागर, द्रविड़ और वेसर मंदिर निर्माण शैलियाँ',
  'european-factories-map': 'यूरोपीय व्यापारिक कंपनियों का भारत आगमन',
  'social-reformers-tree': '19वीं सदी के सामाजिक और धार्मिक सुधार आंदोलन',
  'congress-sessions-map': 'भारतीय राष्ट्रीय कांग्रेस के ऐतिहासिक अधिवेशन',
  'gandhi-satyagraha-timeline': 'गांधीजी के प्रमुख सत्याग्रह और जन-आंदोलन',
  'revolt-1857-map': '1857 की क्रांति के प्रमुख केंद्र और नेतृत्वकर्ता',
  'landforms-earth-layers': 'पृथ्वी की आंतरिक संरचना और महाद्वीपीय प्लेटें',
  'himalayas-plateaus-map': 'हिमालय पर्वत, दर्रे और भारतीय पठार',
  'indian-rivers-basin': 'गंगा, सिंधु, ब्रह्मपुत्र व प्रायद्वीपीय नदियाँ',
  'soils-crops-india': 'भारत की मिट्टियाँ, प्रमुख फसलें और कृषि क्षेत्र',
  'latitudes-winds-cells': 'अक्षांश, वायु दाब पेटियाँ, मानसून और समुद्री धाराएँ',
  'census-transport-india': 'परिवहन, रेल, राजमार्ग, बंदरगाह व जनगणना',
  'gdp-circular-flow': 'अर्थव्यवस्था में आय, उत्पादन और व्यय का चक्रीय प्रवाह',
  'rbi-monetary-tools': 'RBI के रेपो रेट, CRR, SLR और मुद्रा नियंत्रण उपाय',
  'poverty-lorenz': 'गरीबी मापन, गिनी गुणांक और लोरेन्ज़ वक्र',
  'five-year-plans': 'भारत की पंचवर्षीय योजनाएँ और नीति आयोग',
  'paintings-india-map': 'मधुबनी, तंजौर, पटचित्र और भारतीय लोक चित्रकला',
  'classical-dances-india': 'भारत के 8 शास्त्रीय नृत्य और उनके राज्य',
  'music-gharana-map': 'हिंदुस्तानी व कर्नाटक संगीत तथा प्रमुख घराने',
  'cell-organelles': 'कोशिकांग — माइटोकॉन्ड्रिया, केंद्रक और राइबोसोम',
  'plant-vascular': 'जाइलम और फ्लोएम — पौधों में जल व भोजन संवहन',
  'digestive-tract': 'मानव पाचन तंत्र — एंजाइम और पोषण अवशोषण',
  'human-heart': 'मानव हृदय कक्ष और दोहरा रक्त परिसंचरण',
  'nephron-kidney': 'वृक्क (किडनी) और नेफ्रॉन निस्यंदन प्रक्रिया',
  'genetics-mendel': 'मेंडल के आनुवंशिक नियम और गुणसूत्र',
  'matter-states': 'पदार्थ की अवस्थाएँ और अवस्था परिवर्तन',
  'atom-structure': 'परमाणु संरचना — प्रोटॉन, न्यूट्रॉन और इलेक्ट्रॉन कक्ष',
  'ph-scale': 'pH पैमाना — अम्ल, क्षार और दैनिक उदाहरण',
};

interface KeywordRule {
  key: string;
  subjects?: SubjectCategory[];
  keywords: string[];
}

const KEYWORD_RULES: KeywordRule[] = [
  // Polity
  {
    key: 'polity_ambedkar',
    subjects: ['Polity', 'History'],
    keywords: ['आंबेडकर', 'अंबेडकर', 'प्रारूप समिति', 'drafting', 'ambedkar'],
  },
  {
    key: 'polity_preamble',
    subjects: ['Polity'],
    keywords: ['प्रस्तावना', 'उद्देशिका', 'पंथनिरपेक्ष', 'समाजवादी', 'संप्रभु', 'preamble', '42वाँ'],
  },
  {
    key: 'polity_constitution',
    subjects: ['Polity'],
    keywords: ['संविधान सभा', 'कैबिनेट मिशन', 'अनुसूचियाँ', 'संविधान के स्रोत', 'constitution', 'मौलिक कर्तव्य', 'नागरिकता'],
  },
  {
    key: 'polity_fundamental_rights',
    subjects: ['Polity'],
    keywords: ['मूल अधिकार', 'मौलिक अधिकार', 'समानता', 'अनुच्छेद 14', 'अनुच्छेद 19', 'अनुच्छेद 21', 'अनुच्छेद 32', 'रिट', 'नीति निदेशक', 'dpsp'],
  },
  {
    key: 'polity_parliament',
    subjects: ['Polity'],
    keywords: ['संसद', 'धन विधेयक', 'संयुक्त बैठक', 'सत्र', 'अविश्वास', 'parliament', 'विधायिका'],
  },
  {
    key: 'polity_rajya_sabha',
    subjects: ['Polity'],
    keywords: ['राज्यसभा', 'उच्च सदन', 'संविधान सदन', 'rajya sabha'],
  },
  {
    key: 'polity_lok_sabha',
    subjects: ['Polity'],
    keywords: ['लोकसभा', 'निम्न सदन', 'अध्यक्ष', 'स्पीकर', 'lok sabha', 'संसदीय समितियाँ'],
  },
  {
    key: 'polity_president',
    subjects: ['Polity'],
    keywords: ['राष्ट्रपति', 'उपराष्ट्रपति', 'प्रधानमंत्री', 'मंत्रिपरिषद', 'आपातकाल', 'अनुच्छेद 352', 'अनुच्छेद 356', 'अध्यादेश', 'क्षमादान'],
  },
  {
    key: 'polity_supreme_court',
    subjects: ['Polity'],
    keywords: ['सर्वोच्च न्यायालय', 'सुप्रीम कोर्ट', 'मुख्य न्यायाधीश', 'कॉलेजियम', 'न्यायिक समीक्षा', 'pil'],
  },
  {
    key: 'polity_high_court',
    subjects: ['Polity'],
    keywords: ['उच्च न्यायालय', 'हाई कोर्ट', 'अनुच्छेद 226', 'अधीनस्थ न्यायालय', 'लोक अदालत'],
  },
  {
    key: 'polity_election',
    subjects: ['Polity'],
    keywords: ['निर्वाचन', 'चुनाव आयोग', 'मतदान', 'अनुच्छेद 324', 'दलबदल', 'लोकपाल', 'cag', 'नियंत्रक'],
  },
  {
    key: 'polity_panchayat',
    subjects: ['Polity'],
    keywords: ['पंचायत', 'पंचायती राज', 'ग्राम सभा', 'नगरपालिका', '73वाँ', '74वाँ', 'स्थानीय स्वशासन', 'बलवंत राय'],
  },
  {
    key: 'polity_emblem',
    subjects: ['Polity'],
    keywords: ['प्रतीक', 'राष्ट्रीय ध्वज', 'अशोक चिह्न', 'वंदे मातरम', 'जन गण मन', 'संविधान संशोधन'],
  },
  {
    key: 'polity_federalism',
    subjects: ['Polity'],
    keywords: ['केंद्र-राज्य', 'संघवाद', 'राज्यपाल', 'मुख्यमंत्री', 'विधानसभा', 'विधान परिषद', 'अंतर-राज्य', 'सरकारिया', 'जम्मू'],
  },

  // Geography
  {
    key: 'geo_earth_layers',
    subjects: ['Geography'],
    keywords: ['पृथ्वी की आंतरिक', 'क्रस्ट', 'मेंटल', 'कोर', 'सियाल', 'सीमा', 'निफे', 'चट्टान', 'आग्नेय', 'अवसादी'],
  },
  {
    key: 'geo_plate_tectonics',
    subjects: ['Geography'],
    keywords: ['प्लेट', 'भूकंप', 'ज्वालामुखी', 'वेगनर', 'महाद्वीपीय विस्थापन', 'सुनामी', 'वलन', 'भ्रंश'],
  },
  {
    key: 'geo_glaciers_landforms',
    subjects: ['Geography'],
    keywords: ['हिमनद', 'ग्लेशियर', 'गौमुख', 'सियाचिन', 'अपक्षय', 'अपरदन', 'डेल्टा', 'मोरेन', 'स्थलाकृति'],
  },
  {
    key: 'geo_himalayas',
    subjects: ['Geography'],
    keywords: ['हिमालय', 'काराकोरम', 'शिवालिक', 'हिमाद्रि', 'दर्रा', 'नाथुला', 'जोजिला', 'रोहतांग', 'माउंट एवरेस्ट', 'कंचनजंघा'],
  },
  {
    key: 'geo_western_ghats',
    subjects: ['Geography'],
    keywords: ['पश्चिमी घाट', 'सह्याद्रि', 'नीलगिरि', 'अन्नाईमुडी', 'पूर्वी घाट', 'सतपुड़ा', 'विंध्य', 'अरावली'],
  },
  {
    key: 'geo_deccan_traps',
    subjects: ['Geography'],
    keywords: ['दक्कन', 'पठार', 'मालवा', 'छोटा नागपुर', 'प्रायद्वीपीय पठार', 'लावा', 'बेसाल्ट'],
  },
  {
    key: 'geo_ganga',
    subjects: ['Geography'],
    keywords: ['गंगा', 'देवप्रयाग', 'भागीरथी', 'अलकनंदा', 'यमुना', 'प्रयागराज', 'कोसी', 'सोन', 'चंबल'],
  },
  {
    key: 'geo_brahmaputra',
    subjects: ['Geography'],
    keywords: ['ब्रह्मपुत्र', 'सांगपो', 'दिहांग', 'माजुली', 'लोहित', 'असम', 'तीस्ता'],
  },
  {
    key: 'geo_indus',
    subjects: ['Geography'],
    keywords: ['सिंधु', 'झेलम', 'चिनाब', 'रावी', 'ब्यास', 'सतलुज', 'लद्दाख', 'पंचनद'],
  },
  {
    key: 'geo_india_rivers',
    subjects: ['Geography'],
    keywords: ['नदी', 'अपवाह', 'गोदावरी', 'कृष्णा', 'कावेरी', 'नर्मदा', 'ताप्ती', 'महानदी', 'झील', 'चिल्का', 'वुलर'],
  },
  {
    key: 'geo_dams',
    subjects: ['Geography'],
    keywords: ['बाँध', 'परियोजना', 'भाखड़ा', 'टिहरी', 'हीराकुंड', 'नागार्जुन', 'सरदार सरोवर', 'जलविद्युत'],
  },
  {
    key: 'geo_monsoon',
    subjects: ['Geography'],
    keywords: ['मानसून', 'वर्षा', 'अल नीनो', 'ला नीना', 'आईटीसीज़ेड', 'दक्षिण-पश्चिम', 'लू', 'कालबैसाखी', 'जलवायु'],
  },
  {
    key: 'geo_atmospheric_winds',
    subjects: ['Geography'],
    keywords: ['वायुमंडल', 'क्षोभमंडल', 'समतापमंडल', 'ओजोन', 'पवन', 'व्यापारिक पवन', 'जेट स्ट्रीम', 'चक्रवात', 'अक्षांश', 'देशांतर'],
  },
  {
    key: 'geo_oceans',
    subjects: ['Geography'],
    keywords: ['महासागर', 'धारा', 'गल्फ स्ट्रीम', 'लैब्राडोर', 'ज्वार-भाटा', 'प्रवाल', 'मेरियाना', 'लवणता'],
  },
  {
    key: 'geo_thar_desert',
    subjects: ['Geography'],
    keywords: ['थार', 'मरुस्थल', 'रेगिस्तान', 'राजस्थान', 'लूनी', 'बालूका स्तूप', 'शुष्क'],
  },
  {
    key: 'geo_sundarbans',
    subjects: ['Geography'],
    keywords: ['सुंदरबन', 'मैंग्रोव', 'राष्ट्रीय उद्यान', 'जैवमंडल', 'काजीरंगा', 'गिर', 'वन्यजीव', 'जैव विविधता', 'वन'],
  },
  {
    key: 'geo_andaman',
    subjects: ['Geography'],
    keywords: ['अंडमान', 'निकोबार', 'लक्षद्वीप', 'द्वीप', 'बैरन द्वीप', '10 डिग्री चैनल', 'तटीय मैदान', 'इंदिरा पॉइंट'],
  },
  {
    key: 'geo_soil_profile',
    subjects: ['Geography'],
    keywords: ['मृदा', 'मिट्टी', 'जलोढ़', 'काली मिट्टी', 'रेगुर', 'लाल मिट्टी', 'लैटेराइट'],
  },
  {
    key: 'geo_agriculture_wheat',
    subjects: ['Geography', 'Economics'],
    keywords: ['कृषि', 'खरीफ', 'रबी', 'जायद', 'फसल', 'गेहूँ', 'चावल', 'चाय', 'कॉफी', 'कपास', 'सिंचाई'],
  },
  {
    key: 'geo_minerals',
    subjects: ['Geography', 'Economics'],
    keywords: ['खनिज', 'कोयला', 'झरिया', 'लौह अयस्क', 'पेट्रोलियम', 'बॉक्साइट', 'ताँबा', 'ऊर्जा', 'तापीय', 'परमाणु ऊर्जा'],
  },
  {
    key: 'geo_highways',
    subjects: ['Geography'],
    keywords: ['राजमार्ग', 'सड़क', 'एक्सप्रेसवे', 'स्वर्णिम चतुर्भुज', 'nh-44', 'भारतमाला'],
  },
  {
    key: 'geo_railways',
    subjects: ['Geography'],
    keywords: ['रेल नेटवर्क', 'रेलवे जोन', 'कोंकण', 'डेडिकेटेड फ्रेट', 'जनगणना', 'लिंगानुपात', 'साक्षरता'],
  },
  {
    key: 'geo_india_transport',
    subjects: ['Geography'],
    keywords: ['रेल', 'वंदे भारत', 'मेट्रो', 'परिवहन', 'हवाई अड्डा', 'अंतरदेशीय जलमार्ग'],
  },
  {
    key: 'geo_ports',
    subjects: ['Geography'],
    keywords: ['बंदरगाह', 'पत्तन', 'कांडला', 'न्हावा शेवा', 'कोच्चि', 'विशाखापत्तनम', 'हल्दिया', 'पारादीप'],
  },
  {
    key: 'geo_india_relief',
    subjects: ['Geography'],
    keywords: ['भारत का आकार', 'सीमा', 'रेडक्लिफ', 'मैकमोहन', 'कर्क रेखा', 'मानक समय', 'पड़ोसी देश'],
  },

  // History (Ancient, Medieval, Modern)
  {
    key: 'hist_mohenjo',
    subjects: ['History'],
    keywords: ['मोहनजोदड़ो', 'सिंधु घाटी', 'हड़प्पा', 'विशाल स्नानागार', 'कांस्य नर्तकी'],
  },
  {
    key: 'hist_dholavira',
    subjects: ['History'],
    keywords: ['धोलावीरा', 'राखीगढ़ी', 'कालीबंगा', 'बनवाली', 'जल प्रबंधन'],
  },
  {
    key: 'hist_lothal',
    subjects: ['History'],
    keywords: ['लोथल', 'गोदीवाड़ा', 'बंदरगाह', 'मुहरें', 'चन्हूदड़ो', 'मनके'],
  },
  {
    key: 'hist_vedic',
    subjects: ['History', 'Static GK'],
    keywords: ['वैदिक', 'ऋग्वेद', 'सामवेद', 'यजुर्वेद', 'अथर्ववेद', 'उपनिषद', 'आर्य', 'महाजनपद', 'मगध'],
  },
  {
    key: 'hist_buddha',
    subjects: ['History'],
    keywords: ['बुद्ध', 'गौतम बुद्ध', 'बौद्ध धर्म', 'महाबोधि', 'बोधगया', 'त्रिपिटक', 'बौद्ध संगीति', 'अष्टांगिक'],
  },
  {
    key: 'hist_sarnath',
    subjects: ['History'],
    keywords: ['सारनाथ', 'धमेख स्तूप', 'धर्मचक्र प्रवर्तन', 'स्तूप'],
  },
  {
    key: 'hist_sanchi',
    subjects: ['History'],
    keywords: ['साँची', 'तोरण', 'मौर्य', 'चंद्रगुप्त मौर्य', 'कौटिल्य', 'अर्थशास्त्र', 'मेगस्थनीज'],
  },
  {
    key: 'hist_ashoka_pillar',
    subjects: ['History', 'Polity'],
    keywords: ['अशोक', 'शिलालेख', 'स्तंभ लेख', 'कलिंग युद्ध', 'धम्म', 'जेम्स प्रिंसेप'],
  },
  {
    key: 'hist_jainism',
    subjects: ['History'],
    keywords: ['जैन', 'महावीर', 'तीर्थंकर', 'पार्श्वनाथ', 'श्रवणबेलगोला', 'अहिंसा', 'स्याद्वाद'],
  },
  {
    key: 'hist_sangam_chola',
    subjects: ['History', 'Static GK'],
    keywords: ['संगम', 'चेर', 'पांड्य', 'पल्लव', 'महाबलीपुरम', 'रथ मंदिर', 'कनिष्क', 'कुषाण', 'सातवाहन'],
  },
  {
    key: 'hist_nalanda',
    subjects: ['History'],
    keywords: ['नालंदा', 'गुप्त काल', 'समुद्रगुप्त', 'चंद्रगुप्त विक्रमादित्य', 'कुमारगुप्त', 'हर्षवर्धन', 'फाहियान', 'ह्वेनसांग'],
  },
  {
    key: 'hist_deogarh',
    subjects: ['History', 'Static GK'],
    keywords: ['देवगढ़', 'दशावतार', 'भीतरगाँव', 'गुप्त मंदिर', 'कालिदास', 'आर्यभट्ट'],
  },
  {
    key: 'hist_badami_chalukya',
    subjects: ['History', 'Static GK'],
    keywords: ['बादामी', 'चालुक्य', 'एहोल', 'पट्टदकल', 'पुलाकेशिन', 'राष्ट्रकूट', 'वेसर'],
  },
  {
    key: 'hist_brihadisvara',
    subjects: ['History', 'Static GK'],
    keywords: ['बृहदेश्वर', 'राजराज चोल', 'राजेंद्र चोल', 'चोल', 'द्रविड़ शैली', 'तंजावुर'],
  },
  {
    key: 'hist_konark',
    subjects: ['History', 'Static GK'],
    keywords: ['कोणार्क', 'सूर्य मंदिर', 'कलिंग शैली', 'पुरी', 'जगन्नाथ', 'लिंगराज'],
  },
  {
    key: 'hist_khajuraho',
    subjects: ['History', 'Static GK'],
    keywords: ['खजुराहो', 'चंदेल', 'नागर शैली', 'कंदारिया महादेव', 'दिलवाड़ा', 'मोढेरा'],
  },
  {
    key: 'hist_qutb',
    subjects: ['History'],
    keywords: ['कुतुब मीनार', 'ऐबक', 'इल्तुतमिश', 'बलबन', 'रजिया', 'गुलाम वंश', 'मामलूूक', 'दिल्ली सल्तनत'],
  },
  {
    key: 'hist_alai_darwaza',
    subjects: ['History'],
    keywords: ['खिलजी', 'अलाउद्दीन', 'अलाई दरवाजा', 'तुगलक', 'मुहम्मद बिन तुगलक', 'फिरोजशाह', 'तैमूर'],
  },
  {
    key: 'hist_lodi_gardens',
    subjects: ['History'],
    keywords: ['लोदी', 'सैयद', 'सिकंदर लोदी', 'इब्राहिम लोदी', 'पानीपत का प्रथम', 'मकबरा'],
  },
  {
    key: 'hist_bhakti_sufi',
    subjects: ['History', 'Static GK'],
    keywords: ['भक्ति', 'सूफी', 'कबीर', 'नानक', 'मीराबाई', 'चैतन्य', 'निजामुद्दीन औलिया', 'चिश्ती', 'शंकराचार्य'],
  },
  {
    key: 'hist_vijayanagara',
    subjects: ['History'],
    keywords: ['विजयनगर', 'हम्पी', 'कृष्णदेव राय', 'हरिहर', 'बुक्का', 'बहमनी', 'तालीकोटा'],
  },
  {
    key: 'hist_humayun',
    subjects: ['History'],
    keywords: ['हुमायूँ', 'बाबर', 'खानवा', 'चारबाग', 'मुगल वंश'],
  },
  {
    key: 'hist_shershah',
    subjects: ['History'],
    keywords: ['शेरशाह', 'सूरी', 'सासाराम', 'जीटी रोड', 'रुपया', 'कबूलियत', 'पट्टा'],
  },
  {
    key: 'hist_fatehpur',
    subjects: ['History'],
    keywords: ['अकबर', 'फतेहपुर सीकरी', 'बुलंद दरवाजा', 'मनसबदारी', 'दीन-ए-इलाही', 'टोडरमल', 'नवरत्न', 'हल्दीघाटी'],
  },
  {
    key: 'hist_tajmahal',
    subjects: ['History'],
    keywords: ['ताजमहल', 'शाहजहाँ', 'मुगल स्थापत्य', 'पिएत्रा ड्यूरा', 'जहाँगीर'],
  },
  {
    key: 'hist_redfort',
    subjects: ['History'],
    keywords: ['लाल किला', 'औरंगजेब', 'शाहजहाँनाबाद', 'मुगल प्रशासन'],
  },
  {
    key: 'hist_maratha_raigad',
    subjects: ['History'],
    keywords: ['मराठा', 'शिवाजी', 'रायगढ़', 'पेशवा', 'अष्टप्रधान', 'चौथ', 'सरदेशमुखी', 'पुरंदर'],
  },
  {
    key: 'hist_europeans_fort',
    subjects: ['History'],
    keywords: ['पुर्तगाली', 'डच', 'अंग्रेज', 'फ्रांसीसी', 'ईस्ट इंडिया', 'वास्को', 'कर्नाटक युद्ध', 'फोर्ट'],
  },
  {
    key: 'hist_plassey_bengal',
    subjects: ['History'],
    keywords: ['प्लासी', 'बक्सर', 'बंगाल', 'सिराजुद्दौला', 'स्थायी बंदोबस्त', 'रैयतवाड़ी', 'महालवाड़ी', 'लॉर्ड क्लाइव'],
  },
  {
    key: 'hist_mysore_tipu',
    subjects: ['History'],
    keywords: ['मैसूर', 'टीपू सुल्तान', 'हैदर अली', 'रणजीत सिंह', 'सिख', 'मराठा युद्ध', 'सहायक संधि'],
  },
  {
    key: 'hist_revolt_1857',
    subjects: ['History'],
    keywords: ['1857', 'क्रांति', 'मंगल पांडे', 'झाँसी', 'लक्ष्मीबाई', 'कुँवर सिंह', 'तात्या टोपे', 'मेरठ'],
  },
  {
    key: 'hist_lucknow_residency',
    subjects: ['History'],
    keywords: ['लखनऊ', 'बेगम हजरत महल', 'अवध', 'विद्रोह', 'कैनिंग', '1858'],
  },
  {
    key: 'hist_reformers',
    subjects: ['History'],
    keywords: ['ब्रह्म समाज', 'आर्य समाज', 'राजा राममोहन', 'दयानंद', 'विवेकानंद', 'रामकृष्ण', 'ज्योतिबा फुले', 'सती प्रथा', 'सुधार'],
  },
  {
    key: 'hist_congress',
    subjects: ['History'],
    keywords: ['कांग्रेस', 'अधिवेशन', 'बंगाल विभाजन', 'स्वदेशी', 'गरम दल', 'नरम दल', 'सूरत विभाजन', 'लखनऊ पैक्ट', 'होमरूल'],
  },
  {
    key: 'hist_jallianwala',
    subjects: ['History'],
    keywords: ['जलियाँवाला', 'रॉलेट', 'असहयोग', 'खिलाफत', 'चौरी चौरा', 'स्वराज पार्टी', 'भगत सिंह', 'काकोरी'],
  },
  {
    key: 'hist_gandhi_dandi',
    subjects: ['History'],
    keywords: ['गांधी', 'दांडी', 'नमक सत्याग्रह', 'चंपारण', 'खेड़ा', 'सविनय अवज्ञा', 'साबरमती', 'पूना पैक्ट', 'भारत छोड़ो'],
  },
  {
    key: 'hist_subhas_ina',
    subjects: ['History'],
    keywords: ['सुभाष', 'आजाद हिंद', 'ina', 'क्रिप्स', 'माउंटबेटन', 'स्वतंत्रता', 'विभाजन'],
  },

  // Economics
  {
    key: 'econ_rbi',
    subjects: ['Economics'],
    keywords: ['rbi', 'रिज़र्व बैंक', 'रेपो', 'रिवर्स रेपो', 'crr', 'slr', 'मौद्रिक नीति', 'मुद्रास्फीति', 'mpc', 'बेसल'],
  },
  {
    key: 'econ_budget',
    subjects: ['Economics'],
    keywords: ['बजट', 'राजकोषीय', 'gst', 'कर प्रणाली', 'frbm', 'गरीबी', 'लॉरेंज', 'गिनी', 'mpi', 'hdi'],
  },
  {
    key: 'econ_currency',
    subjects: ['Economics'],
    keywords: ['रुपया', 'विमुद्रीकरण', 'नोटबंदी', 'मुद्रा', 'm1', 'm3', 'बैंकिंग', 'राष्ट्रीयकरण'],
  },
  {
    key: 'econ_bse',
    subjects: ['Economics'],
    keywords: ['शेयर बाजार', 'bse', 'nse', 'सेबी', 'sebi', 'gdp', 'gnp', 'राष्ट्रीय आय', 'व्यष्टि', 'समष्टि'],
  },
  {
    key: 'econ_industry_steel',
    subjects: ['Economics'],
    keywords: ['पंचवर्षीय', 'योजना आयोग', 'नीति आयोग', 'औद्योगिक नीति', 'महालनोबिस', 'भिलाई', 'राउरकेला', 'बोकारो', 'उदारीकरण', '1991'],
  },
  {
    key: 'econ_green_revolution',
    subjects: ['Economics', 'Geography'],
    keywords: ['हरित क्रांति', 'msp', 'नाबार्ड', 'nabard', 'फसल', 'स्वामीनाथन'],
  },
  {
    key: 'econ_amul_white',
    subjects: ['Economics'],
    keywords: ['श्वेत क्रांति', 'ऑपरेशन फ्लड', 'वर्गीज कुरियन', 'डेयरी', 'सहकारिता', 'नीली क्रांति'],
  },
  {
    key: 'econ_digital_infra',
    subjects: ['Economics'],
    keywords: ['डिजिटल', 'upi', 'व्यापार', 'निर्यात', 'भुगतान संतुलन', 'fdi', 'विदेशी मुद्रा', 'सेवा क्षेत्र'],
  },

  // Static GK
  {
    key: 'gk_languages_script',
    subjects: ['Static GK'],
    keywords: ['भाषा', 'शास्त्रीय भाषा', 'लिपि', 'ब्राह्मी', 'खरोष्ठी', 'देवनागरी', 'अभिलेख', 'साहित्य', 'पुस्तक', 'लेखक', 'आत्मकथा'],
  },
  {
    key: 'gk_ajanta',
    subjects: ['Static GK'],
    keywords: ['अजंता', 'भित्ति चित्र', 'जातक कथा', 'चित्रकला'],
  },
  {
    key: 'gk_ellora',
    subjects: ['Static GK'],
    keywords: ['एलोरा', 'कैलाश मंदिर', 'एलिफेंटा', 'कार्ले', 'गुफा कला'],
  },
  {
    key: 'gk_madhubani',
    subjects: ['Static GK'],
    keywords: ['मधुबनी', 'लोक चित्रकला', 'मिथिला', 'वर्ली', 'पटचित्र', 'कलमकारी', 'फड़', 'पिछवाई', 'तंजावुर चित्र'],
  },
  {
    key: 'gk_bharatanatyam',
    subjects: ['Static GK'],
    keywords: ['भरतनाट्यम', 'तमिलनाडु', 'कुचिपुड़ी', 'मोहिनीअट्टम', 'रुक्मिणी देवी', 'यामिनी कृष्णमूर्ति'],
  },
  {
    key: 'gk_kathakali',
    subjects: ['Static GK'],
    keywords: ['कथकली', 'केरल', 'लोक नृत्य', 'यक्षगान', 'गरबा', 'भांगड़ा', 'घूमर', 'कालबेलिया', 'लावणी'],
  },
  {
    key: 'gk_kathak',
    subjects: ['Static GK'],
    keywords: ['कथक', 'बिरजू महाराज', 'लखनऊ घराना', 'कठपुतली', 'नाट्य'],
  },
  {
    key: 'gk_odissi',
    subjects: ['Static GK'],
    keywords: ['ओडिसी', 'मणिपुरी', 'सत्रिया', 'बिहू', 'छऊ', 'पूर्वोत्तर', 'केलुचरण'],
  },
  {
    key: 'gk_sitar',
    subjects: ['Static GK'],
    keywords: ['सितार', 'सरोद', 'संतूर', 'वीणा', 'पंडित रविशंकर', 'घराना', 'हिंदुस्तानी संगीत', 'ख्याल', 'ध्रुपद', 'तत वाद्य'],
  },
  {
    key: 'gk_tabla',
    subjects: ['Static GK'],
    keywords: ['तबला', 'जाकिर हुसैन', 'अल्ला रक्खा', 'पखावज', 'मृदंगम', 'शहनाई', 'बांसुरी', 'अवनद्ध', 'सुषिर'],
  },
  {
    key: 'gk_carnatic',
    subjects: ['Static GK'],
    keywords: ['कर्नाटक संगीत', 'त्यागराज', 'पुरंदर दास', 'मुत्तुस्वामी', 'श्यामा शास्त्री', 'तंजावुर', 'तांबूरा', 'मेलकर्ता'],
  },
  {
    key: 'gk_festivals',
    subjects: ['Static GK'],
    keywords: ['उत्सव', 'पर्व', 'मेला', 'हॉर्नबिल', 'पोंगल', 'ओणम', 'लोसांग', 'बिहू', 'पुष्कर'],
  },

  // Science (Biology & Chemistry)
  {
    key: 'sci_mitosis',
    subjects: ['Science'],
    keywords: ['कोशिका विभाजन', 'समसूत्री', 'अर्धसूत्री', 'माइटोसिस', 'मियोसिस', 'परासरण', 'विसरण'],
  },
  {
    key: 'sci_mitochondria',
    subjects: ['Science'],
    keywords: ['माइटोकॉन्ड्रिया', 'atp', 'ऊर्जाघर', 'क्रेब्स', 'श्वसन'],
  },
  {
    key: 'sci_cell',
    subjects: ['Science'],
    keywords: ['कोशिका', 'रॉबर्ट हुक', 'लाइसोसोम', 'राइबोसोम', 'गॉल्जी', 'केंद्रक', 'प्रोकैरियोटिक', 'यूकैरियोटिक'],
  },
  {
    key: 'sci_chloroplast',
    subjects: ['Science'],
    keywords: ['प्रकाश संश्लेषण', 'हरितलवक', 'क्लोरोप्लास्ट', 'क्लोरोफिल', 'रंध्र', 'पादप जगत', 'शैवाल', 'ब्रायोफाइटा'],
  },
  {
    key: 'sci_plant_vascular',
    subjects: ['Science'],
    keywords: ['जाइलम', 'फ्लोएम', 'पादप ऊतक', 'संवहन', 'विभज्योतक', 'पादप हार्मोन', 'ऑक्सिन'],
  },
  {
    key: 'sci_heart',
    subjects: ['Science'],
    keywords: ['हृदय', 'रक्त परिसंचरण', 'धमनी', 'शिरा', 'रक्त समूह', 'हीमोग्लोबिन', 'रक्तचाप', 'ecg', 'रक्त'],
  },
  {
    key: 'sci_digestive',
    subjects: ['Science'],
    keywords: ['पाचन', 'आमाशय', 'यकृत', 'लिवर', 'अग्न्याशय', 'एंजाइम', 'पित्त रस', 'छोटी आंत', 'विटामिन', 'पोषण'],
  },
  {
    key: 'sci_kidney',
    subjects: ['Science'],
    keywords: ['वृक्क', 'किडनी', 'नेफ्रॉन', 'उत्सर्जन', 'डायलिसिस', 'यूरिया'],
  },
  {
    key: 'sci_skeleton',
    subjects: ['Science'],
    keywords: ['कंकाल', 'अस्थि', 'हड्डी', 'पेशी', 'जन्तु ऊतक', 'संधि', 'फीमर', 'स्टेप्स'],
  },
  {
    key: 'sci_brain',
    subjects: ['Science'],
    keywords: ['मस्तिष्क', 'तंत्रिका', 'न्यूरॉन', 'मेरुदंड', 'अंतःस्रावी', 'हार्मोन', 'थायरॉइड', 'पीयूष', 'नेत्र'],
  },
  {
    key: 'sci_dna',
    subjects: ['Science'],
    keywords: ['डीएनए', 'dna', 'rna', 'गुणसूत्र', 'जीन', 'वाटसन', 'क्रिक', 'रोग', 'जीवाणु', 'विषाणु'],
  },
  {
    key: 'sci_mendel',
    subjects: ['Science'],
    keywords: ['मेंडल', 'आनुवंशिकता', 'मटर', 'प्रभावी', 'अप्रभावी', 'डार्विन', 'विकासवाद'],
  },
  {
    key: 'sci_states_matter',
    subjects: ['Science'],
    keywords: ['पदार्थ की अवस्था', 'ठोस', 'द्रव', 'गैस', 'प्लाज्मा', 'गैस नियम', 'बॉयल्स', 'चार्ल्स', 'कोलाइड', 'मिश्रण', 'क्रिस्टल'],
  },
  {
    key: 'sci_atom',
    subjects: ['Science'],
    keywords: ['परमाणु', 'इलेक्ट्रॉन', 'प्रोटॉन', 'न्यूट्रॉन', 'रदरफोर्ड', 'बोर मॉडल', 'समस्थानिक', 'डाल्टन', 'मोल'],
  },
  {
    key: 'sci_periodic',
    subjects: ['Science'],
    keywords: ['आवर्त सारणी', 'मेंडेलीफ', 'मोसले', 'संयोजकता', 'बंधन', 'आयनिक', 'सहसंयोजक', 'हैलोजन', 'उत्कृष्ट गैस'],
  },
  {
    key: 'sci_acid_base',
    subjects: ['Science'],
    keywords: ['अम्ल', 'क्षार', 'लवण', 'ph', 'सूचक', 'लिटमस', 'उदासीनीकरण', 'सोडा', 'ब्लीचिंग'],
  },
  {
    key: 'sci_crystals_chem',
    subjects: ['Science'],
    keywords: ['रासायनिक अभिक्रिया', 'ऑक्सीकरण', 'अपचयन', 'समीकरण', 'उत्प्रेरक', 'यौगिक', 'कॉपर सल्फेट'],
  },
  {
    key: 'sci_electrolysis',
    subjects: ['Science'],
    keywords: ['विद्युत अपघटन', 'एनोड', 'कैथोड', 'बैटरी', 'सेल', 'फैराडे', 'ऊष्माक्षेपी', 'गिब्स'],
  },
  {
    key: 'sci_metallurgy',
    subjects: ['Science'],
    keywords: ['धातु', 'अधातु', 'मिश्रधातु', 'अयस्क', 'धातुकर्म', 'संक्षारण', 'जंग', 'गैल्वनीकरण', 'कार्बन', 'हाइड्रोकार्बन'],
  },
];

export interface ResolvedSlideVisual {
  key: string;
  imageSrc: string;
  fallbackSrc: string;
  altHindi: string;
  captionHindi: string;
  focusLabelHindi: string;
  attributionText: string;
  variant: 'stage' | 'banner';
}

function scoreRule(
  rule: KeywordRule,
  subject: SubjectCategory,
  titleText: string,
  topicSubText: string,
  fullText: string
): number {
  if (rule.subjects && !rule.subjects.includes(subject)) {
    return 0;
  }
  let score = 0;
  for (const kw of rule.keywords) {
    const q = kw.toLowerCase();
    if (titleText.includes(q)) {
      score += 8;
    } else if (topicSubText.includes(q)) {
      score += 5;
    } else if (fullText.includes(q)) {
      score += 2;
    }
  }
  return score;
}

const TOPIC_RELATED_VARIANTS: Record<string, string[]> = {
  polity_constitution: ['polity_constitution', 'polity_ambedkar', 'polity_preamble', 'polity_emblem'],
  polity_preamble: ['polity_preamble', 'polity_constitution', 'polity_fundamental_rights'],
  polity_parliament: ['polity_parliament', 'polity_lok_sabha', 'polity_rajya_sabha'],
  polity_president: ['polity_president', 'polity_parliament', 'polity_federalism'],
  polity_supreme_court: ['polity_supreme_court', 'polity_high_court', 'polity_fundamental_rights'],
  hist_mohenjo: ['hist_mohenjo', 'hist_dholavira', 'hist_lothal'],
  hist_buddha: ['hist_buddha', 'hist_sarnath', 'hist_sanchi'],
  hist_sanchi: ['hist_sanchi', 'hist_ashoka_pillar', 'hist_sarnath'],
  hist_qutb: ['hist_qutb', 'hist_alai_darwaza', 'hist_lodi_gardens'],
  hist_tajmahal: ['hist_tajmahal', 'hist_fatehpur', 'hist_redfort', 'hist_humayun'],
  hist_europeans_fort: ['hist_europeans_fort', 'hist_plassey_bengal', 'hist_mysore_tipu', 'geo_ports'],
  hist_plassey_bengal: ['hist_plassey_bengal', 'hist_europeans_fort', 'hist_lucknow_residency'],
  hist_mysore_tipu: ['hist_mysore_tipu', 'hist_maratha_raigad', 'hist_revolt_1857'],
  hist_congress: ['hist_congress', 'hist_gandhi_dandi', 'hist_jallianwala', 'hist_subhas_ina'],
  econ_rbi: ['econ_rbi', 'econ_currency', 'econ_budget', 'econ_bse'],
  econ_budget: ['econ_budget', 'econ_bse', 'econ_rbi', 'econ_digital_infra'],
  econ_industry_steel: ['econ_industry_steel', 'econ_green_revolution', 'econ_amul_white', 'econ_digital_infra'],
  gk_languages_script: ['gk_languages_script', 'hist_ashoka_pillar', 'gk_ajanta'],
  gk_madhubani: ['gk_madhubani', 'gk_ajanta', 'gk_ellora'],
  gk_bharatanatyam: ['gk_bharatanatyam', 'gk_kathakali', 'gk_kathak', 'gk_odissi'],
  gk_sitar: ['gk_sitar', 'gk_tabla', 'gk_carnatic'],
  sci_cell: ['sci_cell', 'sci_mitosis', 'sci_mitochondria'],
  sci_states_matter: ['sci_states_matter', 'sci_crystals_chem', 'sci_atom'],
  sci_atom: ['sci_atom', 'sci_periodic', 'sci_electrolysis'],
  sci_acid_base: ['sci_acid_base', 'sci_crystals_chem', 'sci_electrolysis'],
};

function pickWikimediaKey(
  subject: SubjectCategory,
  slide: Pick<
    LectureSlide,
    'slideNumber' | 'type' | 'title' | 'subtitle' | 'topic' | 'points' | 'diagram'
  >
): string {
  const titleText = (slide.title ?? '').toLowerCase();
  const topicSubText = `${slide.topic ?? ''} ${slide.subtitle ?? ''}`.toLowerCase();
  const fullText = `${titleText} ${topicSubText} ${(slide.points ?? []).slice(0, 4).join(' ')} ${
    slide.diagram?.caption ?? ''
  }`.toLowerCase();

  const slideNum = Math.max(1, slide.slideNumber ?? 1);

  const ranked: { key: string; score: number }[] = [];
  for (const rule of KEYWORD_RULES) {
    const score = scoreRule(rule, subject, titleText, topicSubText, fullText);
    if (score > 0 && CATALOG[rule.key]?.localSrc) {
      ranked.push({ key: rule.key, score });
    }
  }
  ranked.sort((a, b) => b.score - a.score);

  const diagramKey = slide.diagram?.kind ? DIAGRAM_WIKIMEDIA_MAP[slide.diagram.kind] : undefined;

  if (ranked.length >= 2) {
    const topScore = ranked[0].score;
    const nearTop = ranked.filter((r) => r.score >= topScore - 2).slice(0, 3);
    if (nearTop.length > 1) {
      return nearTop[(slideNum - 1) % nearTop.length].key;
    }
    if (!slide.diagram && topScore - ranked[1].score <= 4) {
      return slideNum % 2 === 1 ? ranked[0].key : ranked[1].key;
    }
    return ranked[0].key;
  }

  if (ranked.length === 1) {
    const primaryKey = ranked[0].key;
    const related = TOPIC_RELATED_VARIANTS[primaryKey];
    if (!slide.diagram && related && related.length > 1) {
      const validRelated = related.filter((k) => Boolean(CATALOG[k]?.localSrc));
      if (validRelated.length > 1) {
        return validRelated[(slideNum - 1) % validRelated.length];
      }
    }
    if (ranked[0].score >= 5 || slide.diagram) {
      return primaryKey;
    }
    const pool = SUBJECT_WIKIMEDIA_POOLS[subject] ?? SUBJECT_WIKIMEDIA_POOLS.Polity;
    const secondary = pool[(slideNum - 1) % pool.length];
    return slideNum % 2 === 1 ? primaryKey : secondary;
  }

  if (diagramKey && CATALOG[diagramKey]?.localSrc) {
    return diagramKey;
  }

  const pool = SUBJECT_WIKIMEDIA_POOLS[subject] ?? SUBJECT_WIKIMEDIA_POOLS.Polity;
  return pool[(slideNum - 1) % pool.length];
}

export function resolveSlideVisual(
  subject: SubjectCategory,
  slide: Pick<
    LectureSlide,
    'slideNumber' | 'type' | 'title' | 'subtitle' | 'topic' | 'points' | 'diagram'
  >
): ResolvedSlideVisual {
  const diagramKind = slide.diagram?.kind;
  const fallbackSrc = SUBJECT_SLIDE_IMAGES[subject] || SUBJECT_SLIDE_IMAGES.Polity;

  const key = pickWikimediaKey(subject, slide);
  const entry = CATALOG[key];
  const imageSrc = entry?.localSrc || fallbackSrc;

  const isStage = slide.type === 'cover' || Boolean(slide.diagram);
  const focusLabelHindi =
    entry?.label ||
    (diagramKind && DIAGRAM_TOPIC_LABELS_HINDI[diagramKind]) ||
    slide.topic ||
    slide.title;

  const captionHindi = slide.diagram?.caption || slide.title;
  const altHindi = `${focusLabelHindi} — ${slide.title}`;
  const cleanFile = entry?.file ? entry.file.replace(/^File:/, '') : '';
  const attributionText = entry
    ? `Wikimedia Commons · ${cleanFile} (${entry.width}×${entry.height})`
    : 'Parmar GK 4K Visual';

  return {
    key,
    imageSrc,
    fallbackSrc,
    altHindi,
    captionHindi,
    focusLabelHindi,
    attributionText,
    variant: isStage ? 'stage' : 'banner',
  };
}
