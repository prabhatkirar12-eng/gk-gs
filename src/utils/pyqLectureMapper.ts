import type {
  LectureManifestEntry,
  PostmortemPyqQuestion,
  SubjectCategory,
} from '../types/lecture';

interface LectureKeywordProfile {
  lectureNumber: number;
  subject: SubjectCategory;
  /** High-weight exact terms/phrases (weight 5 each) */
  strong: string[];
  /** Medium-weight domain terms (weight 2 each) */
  medium: string[];
}

const LECTURE_KEYWORD_PROFILES: LectureKeywordProfile[] = [
  {
    lectureNumber: 1,
    subject: 'Polity',
    strong: [
      'प्रस्तावना', 'preamble', 'मौलिक अधिकार', 'मूल अधिकार', 'fundamental right',
      'अनुच्छेद 12', 'अनुच्छेद 14', 'अनुच्छेद 17', 'अनुच्छेद 19', 'अनुच्छेद 21', 'अनुच्छेद 32',
      'article 14', 'article 17', 'article 19', 'article 21', 'article 32',
      'अनुसूचियाँ', 'अनुसूची', 'विदेशी स्रोत', 'रिट', 'writ', 'बंदी प्रत्यक्षीकरण', 'habeas corpus',
      'अस्पृश्यता', 'संवैधानिक उपचार', 'संविधान की विशेषता', 'प्रारूप समिति', 'संविधान सभा',
    ],
    medium: ['संविधान', 'अधिकार', 'समानता', 'स्वतंत्रता', 'अल्पसंख्यक'],
  },
  {
    lectureNumber: 2,
    subject: 'Polity',
    strong: [
      'नीति निदेशक', 'dpsp', 'मौलिक कर्तव्य', 'मूल कर्तव्य', 'fundamental duties',
      'स्वर्ण सिंह', 'अनुच्छेद 40', 'अनुच्छेद 44', 'अनुच्छेद 51', 'article 40', 'article 44', 'article 51a',
      'समान नागरिक संहिता', 'uniform civil code', 'राजभाषा', 'आठवीं अनुसूची', '8वीं अनुसूची',
      'अनुच्छेद 343', 'भाग iv', 'भाग 4', '42वां संशोधन', '42वाँ संशोधन',
    ],
    medium: ['ग्राम पंचायत गठन', 'कल्याणकारी राज्य', 'भाषा', 'देवनागरी'],
  },
  {
    lectureNumber: 3,
    subject: 'Polity',
    strong: [
      'नागरिकता', 'citizenship', 'पंचायती राज', 'स्थानीय स्वशासन', 'नगर पालिका',
      '73वां संशोधन', '73वाँ संशोधन', '74वां संशोधन', '74वाँ संशोधन',
      'बलवंत राय मेहता', 'अशोक मेहता', 'ग्राम सभा', 'भाग ix', 'भाग 9', 'संघ एवं राज्य क्षेत्र',
      'अनुच्छेद 5', 'अनुच्छेद 11', 'single citizenship', 'एकल नागरिकता', 'नागौर',
    ],
    medium: ['पंचायत', 'जिला परिषद', 'नगर निगम', 'सहकारी समिति'],
  },
  {
    lectureNumber: 4,
    subject: 'Polity',
    strong: [
      'संसद', 'parliament', 'लोकसभा', 'राज्यसभा', 'धन विधेयक', 'money bill',
      'अनुच्छेद 110', 'article 110', 'संयुक्त बैठक', 'अनुच्छेद 108', 'article 108',
      'विधानमंडल', 'विधानसभा', 'विधान परिषद', 'स्पीकर', 'लोकसभा अध्यक्ष',
      'शून्य काल', 'zero hour', 'प्रश्नकाल', 'अविश्वास प्रस्ताव', 'कोरम', 'गणपूर्ति',
    ],
    medium: ['सदन', 'सांसद', 'विधेयक', 'अध्यादेश', 'सत्र'],
  },
  {
    lectureNumber: 5,
    subject: 'Polity',
    strong: [
      'राष्ट्रपति', 'president', 'उपराष्ट्रपति', 'महाभियोग', 'impeachment', 'अनुच्छेद 61',
      'क्षमादान', 'अनुच्छेद 72', 'प्रधानमंत्री', 'मंत्रिपरिषद', 'महान्यायवादी', 'attorney general',
      'अनुच्छेद 76', 'आपातकाल', 'emergency', 'अनुच्छेद 352', 'अनुच्छेद 356', 'अनुच्छेद 360',
      'संविधान संशोधन', 'अनुच्छेद 368', 'article 368', 'केंद्र-राज्य संबंध', 'सरकारिया आयोग',
      'राज्यपाल', 'governor', 'अंतरराज्यीय परिषद',
    ],
    medium: ['राष्ट्रपति शासन', 'वित्तीय आपात', 'शपथ', 'मंत्रिमंडल'],
  },
  {
    lectureNumber: 6,
    subject: 'Polity',
    strong: [
      'सुप्रीम कोर्ट', 'सर्वोच्च न्यायालय', 'उच्च न्यायालय', 'high court', 'न्यायपालिका',
      'न्यायिक समीक्षा', 'judicial review', 'जनहित याचिका', 'pil', 'कॉलेजियम',
      'चुनाव आयोग', 'निर्वाचन आयोग', 'अनुच्छेद 324', 'cag', 'नियंत्रक एवं महालेखा परीक्षक',
      'अनुच्छेद 148', 'upsc', 'अनुच्छेद 315', 'वित्त आयोग', 'अनुच्छेद 280',
      'रेगुलेटिंग एक्ट', '1773', '1935 अधिनियम', 'राज्य पुनर्गठन', 'फजल अली',
    ],
    medium: ['न्यायाधीश', 'अधिनियम', 'संवैधानिक निकाय', 'आयोग'],
  },
  {
    lectureNumber: 7,
    subject: 'Geography',
    strong: [
      'अक्षांश', 'देशांतर', 'latitude', 'longitude', 'कर्क रेखा', 'tropic of cancer',
      'मकर रेखा', 'मानक समय', 'ist', '82.5', '82°30', 'रेडक्लिफ', 'मैकमोहन', 'डूरंड',
      'पवन प्रणाली', 'व्यापारिक पवन', 'जेट स्ट्रीम', 'कोरिओलिस', 'फेरल',
      'अंडमान', 'लक्षद्वीप', 'दस डिग्री चैनल', '10 डिग्री चैनल', 'पाक जलडमरूमध्य',
    ],
    medium: ['सीमा', 'तटरेखा', 'भूमध्य रेखा', 'पवन', 'गोलार्ध'],
  },
  {
    lectureNumber: 8,
    subject: 'Geography',
    strong: [
      'हिमालय', 'हिमाद्रि', 'शिवालिक', 'काराकोरम', 'लद्दाख श्रेणी', 'दर्रा', 'दर्रे',
      'जोजिला', 'नाथूला', 'शिपकी ला', 'रोहतांग', 'लिपुलेख', 'बनिहाल',
      'प्रायद्वीपीय पठार', 'दक्कन का पठार', 'छोटानागपुर', 'अरावली', 'गुरु शिखर',
      'पश्चिमी घाट', 'पूर्वी घाट', 'नीलगिरि', 'अनाईमुडी', 'डोडाबेटा', 'भाबर', 'तराई', 'खादर', 'बांगर',
    ],
    medium: ['पर्वत', 'पठार', 'चोटी', 'मैदान', 'घाटी'],
  },
  {
    lectureNumber: 9,
    subject: 'Geography',
    strong: [
      'नदी तंत्र', 'गंगा', 'भागीरथी', 'अलकनंदा', 'देवप्रयाग', 'यमुना', 'ब्रह्मपुत्र',
      'सिंधु नदी', 'झेलम', 'चिनाब', 'रावी', 'व्यास', 'सतलुज', 'गोदावरी', 'दक्षिण गंगा',
      'कृष्णा नदी', 'कावेरी', 'नर्मदा', 'तापी', 'महानदी', 'मॉनसून', 'मानसून',
      'एल नीनो', 'ला नीना', 'पश्चिमी विक्षोभ', 'जलमार्ग', 'nw-1', 'सहायक नदी',
    ],
    medium: ['नदी', 'डेल्टा', 'ज्वारनदमुख', 'मुहाना', 'बेसिन', 'संगम'],
  },
  {
    lectureNumber: 10,
    subject: 'Geography',
    strong: [
      'जलोढ़ मिट्टी', 'काली मिट्टी', 'रेगुर', 'लाल मिट्टी', 'लैटेराइट', 'मृदा',
      'रबी', 'खरीफ', 'जायद', 'हरित क्रांति', 'श्वेत क्रांति', 'एम एस स्वामीनाथन',
      'कोपेन', 'मैंग्रोव', 'सुंदरबन', 'सवाना', 'प्रेयरी', 'पम्पास', 'स्टेपी', 'डाउन्स',
      'कृषि', 'फसल', 'सिंचाई', 'उष्णकटिबंधीय वन',
    ],
    medium: ['मिट्टी', 'खेती', 'चावल', 'गेहूँ', 'कपास', 'घास के मैदान'],
  },
  {
    lectureNumber: 11,
    subject: 'Geography',
    strong: [
      'सौरमंडल', 'solar system', 'बृहस्पति', 'शनि', 'शुक्र', 'मंगल ग्रह', 'बुध ग्रह',
      'प्लेट विवर्तनिकी', 'पृथ्वी की आंतरिक', 'भूपर्पटी', 'मैंटल', 'क्रोड', 'मोहो',
      'ज्वालामुखी', 'भूकंप', 'रिक्टर', 'सिस्मोग्राफ', 'आग्नेय शैल', 'अवसादी', 'कायांतरित',
      'महासागरीय धारा', 'गल्फ स्ट्रीम', 'लैब्राडोर', 'ज्वार-भाटा', 'चक्रवात', 'cyclone', 'अवनिच्छादन',
    ],
    medium: ['ग्रह', 'चट्टान', 'शैल', 'महासागर', 'ज्वालामुखी', 'तारा'],
  },
  {
    lectureNumber: 12,
    subject: 'Geography',
    strong: [
      'जनगणना 2011', 'census 2011', 'साक्षरता दर', 'लिंगानुपात', 'जनसंख्या घनत्व',
      'स्वर्णिम चतुर्भुज', 'बंदरगाह', 'कांडला', 'पारादीप', 'विशाखापत्तनम',
      'बाँध', 'भाखड़ा नांगल', 'हीराकुंड', 'टिहरी बाँध', 'सरदार सरोवर',
      'चिल्का झील', 'वुलर झील', 'लोकटक झील', 'सांभर झील',
      'क्षोभमंडल', 'समतापमंडल', 'ओजोन परत', 'आयनमंडल', 'कोयला', 'लौह अयस्क', 'बॉक्साइट', 'झरिया', 'कोरबा',
    ],
    medium: ['जनगणना', 'परिवहन', 'रेलवे', 'खनिज', 'झील', 'वायुमंडल'],
  },
  {
    lectureNumber: 13,
    subject: 'History',
    strong: [
      'सिंधु घाटी', 'हड़प्पा', 'मोहनजोदड़ो', 'लोथल', 'धोलावीरा', 'कालीबंगा', 'राखीगढ़ी',
      'चन्हूदड़ो', 'पाषाण काल', 'ताम्रपाषाण', 'भीमबेटका', 'मेहरगढ़',
      'वैदिक युग', 'ऋग्वेद', 'सामवेद', 'यजुर्वेद', 'अथर्ववेद', 'गायत्री मंत्र',
      'दसराज्ञ', 'सभा और समिति', 'आर्य', 'हड़प्पा सभ्यता', 'नर्तकी की मूर्ति', 'विशाल स्नानागार',
    ],
    medium: ['सिंधु', 'वेद', 'उपनिषद', 'वैदिक', 'हड़प्पा'],
  },
  {
    lectureNumber: 14,
    subject: 'History',
    strong: [
      'गौतम बुद्ध', 'बौद्ध धर्म', 'त्रिपिटक', 'अष्टांगिक मार्ग', 'बौद्ध संगीति', 'सारनाथ', 'बोधगया', 'कुशीनगर',
      'महावीर स्वामी', 'जैन धर्म', 'तीर्थंकर', 'पार्श्वनाथ', 'ऋषभदेव', 'त्रिरत्न', 'स्याद्वाद',
      'मौर्य साम्राज्य', 'चंद्रगुप्त मौर्य', 'चाणक्य', 'कौटिल्य', 'अर्थशास्त्र',
      'अशोक', 'कलिंग युद्ध', 'शिलालेख', 'मेगस्थनीज', 'इंडिका', 'महाजनपद', 'बिंबिसार', 'अजातशत्रु',
    ],
    medium: ['बौद्ध', 'जैन', 'मौर्य', 'स्तूप', 'मगध'],
  },
  {
    lectureNumber: 15,
    subject: 'History',
    strong: [
      'मौर्योत्तर', 'शुंग वंश', 'पुष्यमित्र शुंग', 'सातवाहन', 'गौतमीपुत्र सातकर्णि',
      'कनिष्क', 'कुषाण', 'शक संवत', 'रुद्रदामन', 'इंडो-ग्रीक', 'मिनैंडर',
      'संगम युग', 'चोल चेर पांड्य', 'सिलप्पादिकारम', 'तोलकाप्पियम',
      'गांधार कला', 'मथुरा कला', 'चरक संहिता', 'सुश्रुत', 'अश्वघोष', 'नागार्जुन',
    ],
    medium: ['कुषाण', 'संगम', 'चेर', 'पांड्य', 'साहित्य'],
  },
  {
    lectureNumber: 16,
    subject: 'History',
    strong: [
      'गुप्त साम्राज्य', 'समुद्रगुप्त', 'प्रयाग प्रशस्ति', 'हरिषेण', 'चंद्रगुप्त द्वितीय', 'विक्रमादित्य',
      'फाह्यान', 'कुमारगुप्त', 'नालंदा विश्वविद्यालय', 'स्कंदगुप्त', 'महरौली लौह स्तंभ',
      'आर्यभट्ट', 'वराहमिहिर', 'कालिदास', 'हर्षवर्धन', 'बाणभट्ट', 'हर्षचरित', 'ह्वेनसांग',
      'चालुक्य', 'पुलकेशिन', 'पल्लव', 'नरसिंहवर्मन', 'महाबलीपुरम', 'ऐहोल',
    ],
    medium: ['गुप्त', 'स्वर्ण युग', 'हर्ष', 'पुष्यभूति', 'शूद्रक'],
  },
  {
    lectureNumber: 17,
    subject: 'History',
    strong: [
      'दिल्ली सल्तनत', 'गुलाम वंश', 'कुतुबुद्दीन ऐबक', 'इल्तुतमिश', 'रजिया सुल्तान', 'बलबन',
      'अलाउद्दीन खिलजी', 'बाजार नियंत्रण', 'मुहम्मद बिन तुगलक', 'फिरोजशाह तुगलक',
      'इब्न बतूता', 'लोदी वंश', 'सिकंदर लोदी', 'इक्ता प्रणाली', 'चहलगानी',
      'भक्ति आंदोलन', 'सूफी', 'कबीर', 'गुरु नानक', 'मीराबाई', 'रामानुजाचार्य', 'निजामुद्दीन औलिया', 'चिश्ती',
    ],
    medium: ['सल्तनत', 'खिलजी', 'तुगलक', 'भक्ति', 'कुतुब मीनार'],
  },
  {
    lectureNumber: 18,
    subject: 'History',
    strong: [
      'मुगल साम्राज्य', 'बाबर', 'पानीपत का पहला युद्ध', '1526', 'खानवा', 'हुमायूँ',
      'शेरशाह सूरी', 'ग्रैंड ट्रंक रोड', 'अकबर', 'दीन-ए-इलाही', 'मनसबदारी', 'टोडरमल', 'बैरम खान', 'हल्दीघाटी',
      'जहाँगीर', 'शाहजहाँ', 'ताजमहल', 'औरंगजेब', 'जिंदा पीर',
      'विजयनगर', 'हरिहर और बुक्का', 'कृष्णदेवराय', 'हम्पी', 'बहमनी', 'शिवाजी', 'अष्टप्रधान', 'मराठा',
    ],
    medium: ['मुगल', 'फतेहपुर सीकरी', 'पुरंदर की संधि', 'पेशवा'],
  },
  {
    lectureNumber: 19,
    subject: 'History',
    strong: [
      'त्रिपक्षीय संघर्ष', 'पाल वंश', 'धर्मपाल', 'विक्रमशिला', 'प्रतिहार', 'मिहिर भोज',
      'राष्ट्रकूट', 'दंतिदुर्ग', 'कैलाश मंदिर एलोरा', 'अमोघवर्ष',
      'राजराज चोल', 'राजेंद्र चोल', 'बृहदीश्वर', 'तंजौर', 'गंगैकोंडचोलपुरम',
      'वास्को डी गामा', 'अल्मीडा', 'अलबुकर्क', 'ब्लू वॉटर पॉलिसी', 'पृथ्वीराज चौहान', 'तराइन', 'खजुराहो चंदेल',
    ],
    medium: ['चोल', 'राष्ट्रकूट', 'पाल', 'चंदेल', 'पुर्तगाली'],
  },
  {
    lectureNumber: 20,
    subject: 'History',
    strong: [
      'प्लासी का युद्ध', '1757', 'सिराजुद्दौला', 'रॉबर्ट क्लाइव', 'बक्सर का युद्ध', '1764',
      'इलाहाबाद की संधि', 'द्वैध शासन', 'टीपू सुल्तान', 'हैदर अली', 'श्रीरंगपट्टनम',
      'आंग्ल-मैसूर', 'आंग्ल-मराठा', 'आंग्ल-सिख', 'महाराजा रणजीत सिंह',
      'सहायक संधि', 'लॉर्ड वेलेजली', 'हड़प नीति', 'व्यपगत सिद्धांत', 'डलहौजी', 'ईस्ट इंडिया कंपनी', 'वांडीवाश',
    ],
    medium: ['बंगाल विजय', 'ब्रिटिश कंपनी', 'फ्रांसीसी', 'कर्नाटक युद्ध'],
  },
  {
    lectureNumber: 21,
    subject: 'History',
    strong: [
      'राजा राममोहन राय', 'ब्रह्म समाज', 'सती प्रथा', '1829', 'लॉर्ड विलियम बेंटिंक',
      'दयानंद सरस्वती', 'आर्य समाज', 'सत्यार्थ प्रकाश', 'वेदों की ओर लौटो',
      'स्वामी विवेकानंद', 'रामकृष्ण मिशन', '1893 शिकागो', 'ज्योतिबा फुले', 'सत्यशोधक समाज', 'गुलामगिरी',
      'अलीगढ़ आंदोलन', 'सर सैयद अहमद खान', 'थियोसोफिकल सोसायटी', 'एनी बेसेंट', 'ईश्वरचंद्र विद्यासागर', 'विधवा पुनर्विवाह',
      'स्थायी बंदोबस्त', 'कार्नवालिस', 'रैयतवाड़ी', 'थॉमस मुनरो', 'महालवाड़ी',
    ],
    medium: ['सुधार आंदोलन', 'प्रार्थना समाज', 'आत्माराम पांडुरंग', 'लगान व्यवस्था'],
  },
  {
    lectureNumber: 22,
    subject: 'History',
    strong: [
      'कांग्रेस की स्थापना', '1885', 'ए ओ ह्यूम', 'डब्ल्यू सी बनर्जी', 'बंगाल विभाजन', '1905', 'लॉर्ड कर्जन',
      'स्वदेशी आंदोलन', 'सूरत फूट', '1907', 'नरम दल', 'गरम दल', 'लाल बाल पाल', 'बाल गंगाधर तिलक',
      'मुस्लिम लीग', '1906', 'होमरूल लीग', '1916', 'लखनऊ समझौता',
      'भगत सिंह', 'चंद्रशेखर आज़ाद', 'काकोरी', 'गदर पार्टी', 'लाला हरदयाल', 'hsra', 'नौजवान भारत सभा',
      'सुभाष चंद्र बोस', 'आजाद हिंद फौज', 'अभिनव भारत', 'सावरकर',
    ],
    medium: ['क्रांतिकारी', 'कांग्रेस अधिवेशन', 'स्वराज', 'अखबार'],
  },
  {
    lectureNumber: 23,
    subject: 'History',
    strong: [
      'महात्मा गांधी', 'चंपारण सत्याग्रह', '1917', 'तिनकठिया', 'खेड़ा सत्याग्रह', 'अहमदाबाद मिल',
      'रौलेट एक्ट', 'जलियाँवाला बाग', '1919', 'जनरल डायर', 'खिलाफत आंदोलन', 'असहयोग आंदोलन', '1920',
      'चौरी-चौरा', '1922', 'स्वराज पार्टी', 'चितरंजन दास', 'मोतीलाल नेहरू', 'साइमन कमीशन', '1928',
      'लाहौर अधिवेशन', '1929', 'पूर्ण स्वराज', 'दांडी मार्च', 'सविनय अवज्ञा', '1930', 'गांधी-इर्विन',
      'पूना पैक्ट', '1932', 'भारत छोड़ो आंदोलन', '1942', 'करो या मरो',
    ],
    medium: ['सत्याग्रह', 'गांधीजी', 'गोलमेज सम्मेलन', 'नमक सत्याग्रह'],
  },
  {
    lectureNumber: 24,
    subject: 'History',
    strong: [
      '1857 की क्रांति', 'मंगल पांडे', 'मेरठ 10 मई', 'लक्ष्मीबाई', 'कुंवर सिंह', 'तात्या टोपे', 'नाना साहेब', 'बेगम हजरत महल',
      'जनजातीय विद्रोह', 'संथाल विद्रोह', 'सिदो कान्हू', 'मुंडा विद्रोह', 'बिरसा मुंडा', 'उलगुलान', 'नील विद्रोह', 'पाबना',
      'कैबिनेट मिशन', '1946', 'क्रिप्स मिशन', 'माउंटबेटन योजना', '1947',
      'रियासत एकीकरण', 'सरदार वल्लभभाई पटेल', 'ऑपरेशन पोलो', 'जूनागढ़',
    ],
    medium: ['विद्रोह', '1857', 'बिरसा', 'विभाजन'],
  },
  {
    lectureNumber: 25,
    subject: 'Economics',
    strong: [
      'आर्थिक प्रणाली', 'मिश्रित अर्थव्यवस्था', 'पूँजीवादी', 'समाजवादी',
      'प्राथमिक क्षेत्र', 'द्वितीयक क्षेत्र', 'तृतीयक क्षेत्र', 'सेवा क्षेत्र',
      'राष्ट्रीय आय', 'gdp', 'gnp', 'nnp', 'दादाभाई नौरोजी', 'प्रति व्यक्ति आय',
      'मानव विकास सूचकांक', 'hdi', 'महबूब उल हक', 'msme', 'महारत्न', 'नवरत्न', 'सकल घरेलू उत्पाद',
    ],
    medium: ['अर्थव्यवस्था', 'क्षेत्रक', 'आर्थिक संवृद्धि', 'उद्योग'],
  },
  {
    lectureNumber: 26,
    subject: 'Economics',
    strong: [
      'rbi', 'भारतीय रिजर्व बैंक', '1935', 'हिल्टन यंग आयोग', '1949 राष्ट्रीयकरण',
      'मौद्रिक नीति', 'रेपो रेट', 'repo rate', 'रिवर्स रेपो', 'crr', 'slr', 'बैंक रेट',
      'मुद्रास्फीति', 'inflation', 'अवस्फीति', 'राजकोषीय नीति', 'राजकोषीय घाटा', 'fiscal deficit',
      'gst', 'वस्तु एवं सेवा कर', '101वां संशोधन', '101वाँ संशोधन', '279a',
      'प्रत्यक्ष कर', 'अप्रत्यक्ष कर', 'आयकर', 'बजट', 'नाबार्ड', 'nabard', 'sebi', 'सेबी',
    ],
    medium: ['बैंकिंग', 'बैंक', 'कर', 'टैक्स', 'ब्याज दर'],
  },
  {
    lectureNumber: 27,
    subject: 'Economics',
    strong: [
      'गरीबी', 'तेंदुलकर समिति', 'रंगराजन समिति', 'लकड़ावाला', 'बहुआयामी गरीबी', 'mpi',
      'लॉरेंज वक्र', 'lorenz curve', 'गिनी गुणांक', 'gini coefficient', 'असमानता',
      'बेरोजगारी', 'प्रच्छन्न बेरोजगारी', 'disguised unemployment', 'मौसमी बेरोजगारी', 'संरचनात्मक बेरोजगारी',
      'मनरेगा', 'mgnrega', 'जन धन योजना', 'मुद्रा योजना', 'फिलिप्स वक्र',
    ],
    medium: ['गरीबी रेखा', 'न्यूनतम मजदूरी', 'कल्याण योजना'],
  },
  {
    lectureNumber: 28,
    subject: 'Economics',
    strong: [
      'पंचवर्षीय योजना', 'five year plan', 'योजना आयोग', '1950', 'प्रथम पंचवर्षीय', 'हैरोड-डोमर',
      'दूसरी पंचवर्षीय', 'महालनोबिस', 'महाळनोबिस', 'योजना अवकाश', 'रोलिंग प्लान', 'अनवरत योजना',
      'नीति आयोग', 'niti aayog', '2015', 'औद्योगिक नीति 1991', 'उदारीकरण', 'निजीकरण', 'वैश्वीकरण', 'lpg',
      'भुगतान संतुलन', 'balance of payments', 'bop', 'wto', 'विश्व व्यापार संगठन', 'imf', 'विश्व बैंक', 'fdi',
    ],
    medium: ['योजना', 'निर्यात', 'आयात', 'विनिर्माण'],
  },
  {
    lectureNumber: 29,
    subject: 'Static GK',
    strong: [
      'शास्त्रीय भाषा', 'classical language', 'लिपि', 'ब्राह्मी लिपि', 'खरोष्ठी', 'भाषा परिवार', 'भारोपीय', 'द्रविड़ भाषा',
      'मंदिर वास्तुकला', 'नागर शैली', 'द्रविड़ शैली', 'बेसर शैली', 'पंचायतन', 'गोपुरम', 'विमान', 'शिखर',
      'कोणार्क सूर्य मंदिर', 'खजुराहो', 'दिलवाड़ा जैन मंदिर', 'मीनाक्षी मंदिर', 'हजारा राम मंदिर',
      'यूनेस्को विश्व धरोहर', 'unesco', 'स्तूप', 'साँची स्तूप', 'ताजमहल', 'लाल किला', 'कुतुब मीनार',
    ],
    medium: ['मंदिर', 'स्थापत्य', 'वास्तुकला', 'स्मारक', 'भाषाएँ'],
  },
  {
    lectureNumber: 30,
    subject: 'Static GK',
    strong: [
      'लोक चित्रकला', 'मधुबनी', 'मिथिला पेंटिंग', 'वारली', 'पट्टचित्र', 'कलमकारी', 'फड़ चित्रकला',
      'पिथौरा', 'गोंड चित्रकला', 'पिछवाई', 'कालीघाट', 'थंगका',
      'अजंता गुफा', 'एलोरा गुफा', 'एलिफेंटा', 'बाघ गुफा', 'भीमबेटका गुफा',
      'पुस्तक के लेखक', 'पुस्तक किसने लिखी', 'आत्मकथा', 'अर्थशास्त्र पुस्तक', 'इंडीका', 'अकबरनामा', 'आइने अकबरी',
      'गीतांजलि', 'रवींद्रनाथ टैगोर', 'डिस्कवरी ऑफ इंडिया', 'विग्स ऑफ फायर', 'प्लेइंग इट माई वे', 'द टेस्ट ऑफ माई लाइफ',
    ],
    medium: ['चित्रकला', 'पेंटिंग', 'गुफा', 'पुस्तक', 'लेखक', 'उपन्यास'],
  },
  {
    lectureNumber: 31,
    subject: 'Static GK',
    strong: [
      'शास्त्रीय नृत्य', 'classical dance', 'भरतनाट्यम', 'कथक', 'कथकली', 'कुचिपुड़ी', 'ओडिसी', 'मणिपुरी', 'मोहिनीअट्टम', 'सत्रिया',
      'नाट्यशास्त्र', 'भरत मुनि', 'लास्य', 'तांडव',
      'लोक नृत्य', 'folk dance', 'गरबा', 'डांडिया', 'घूमर', 'कालबेलिया', 'भांगड़ा', 'गिद्दा',
      'बिहू नृत्य', 'छऊ नृत्य', 'लावणी', 'तमाशा', 'रौफ', 'नौटंकी', 'पंडवानी', 'यक्षगान', 'भामाकल्पम',
      'बिरजू महाराज', 'रुक्मिणी देवी अरुंडेल', 'केलुचरण महापात्र', 'सोनल मानसिंह', 'यामिनी कृष्णमूर्ति', 'श्रीमंत शंकरदेव',
    ],
    medium: ['नृत्य', 'नर्तक', 'नृत्यांगना', 'कठपुतली'],
  },
  {
    lectureNumber: 32,
    subject: 'Static GK',
    strong: [
      'शास्त्रीय संगीत', 'हिंदुस्तानी संगीत', 'कर्नाटक संगीत', 'पुरंदर दास', 'त्रिमूर्ति', 'त्यागराज',
      'घराना', 'ग्वालियर घराना', 'किराना घराना', 'बनारस घराना', 'तानसेन', 'अमीर खुसरो',
      'वाद्ययंत्र', 'तत वाद्य', 'सुषिर वाद्य', 'अवनद्ध वाद्य', 'घन वाद्य',
      'पंडित रविशंकर', 'सितार', 'बिस्मिल्लाह खान', 'शहनाई', 'हरिप्रसाद चौरसिया', 'बाँसुरी',
      'जाकिर हुसैन', 'तबला', 'अमजद अली खान', 'सरोद', 'शिवकुमार शर्मा', 'संतूर',
      'हॉर्नबिल उत्सव', 'ओणम', 'पोंगल', 'लोहड़ी', 'बिहू पर्व', 'पुष्कर मेला', 'सोनपुर मेला', 'कुंभ मेला', 'हेमिस', 'लोसर',
    ],
    medium: ['संगीत', 'वाद्य', 'लोकगीत', 'त्योहार', 'उत्सव', 'मेला', 'ग्रैमी'],
  },
  {
    lectureNumber: 33,
    subject: 'Science',
    strong: [
      'कोशिका', 'cell', 'माइटोकॉन्ड्रिया', 'mitochondria', 'लाइसोसोम', 'राइबोसोम', 'गॉल्जीकाय', 'केंद्रक',
      'dna', 'rna', 'डीएनए', 'गुणसूत्र', 'chromosome', 'जीन', 'ग्रेगर मेंडल',
      'जाइलम', 'फ्लोएम', 'xylem', 'phloem', 'प्रकाश संश्लेषण', 'photosynthesis', 'क्लोरोफिल', 'रंध्र', 'stomata',
      'विटामिन', 'vitamin', 'विटामिन a', 'विटामिन c', 'विटामिन d', 'विटामिन k', 'रतौंधी', 'स्कर्वी', 'रिकेट्स', 'बेरीबेरी',
      'मानव हृदय', 'रक्त समूह', 'blood group', 'हीमोग्लोबिन', 'आरबीसी', 'डब्ल्यूबीसी', 'प्लेटलेट्स',
      'किडनी', 'वृक्क', 'नेफ्रॉन', 'इंसुलिन', 'अग्न्याशय', 'थायरॉइड', 'पीयूष ग्रंथि',
      'एंजाइम', 'पाचन तंत्र', 'न्यूरॉन', 'मलेरिया', 'तपेदिक', 'tb', 'डेंगू', 'पोलियो', 'जीवाणु', 'विषाणु', 'प्रोटोजोआ',
    ],
    medium: ['जीव विज्ञान', 'मानव शरीर', 'पौधे', 'ऊतक', 'रोग', 'रक्त', 'हार्मोन', 'हड्डी'],
  },
  {
    lectureNumber: 34,
    subject: 'Science',
    strong: [
      'पदार्थ की अवस्था', 'ऊर्ध्वपातन', 'sublimation', 'बॉयल्स नियम', 'boyle', 'चार्ल्स नियम', 'charles',
      'गे-लुसाक', 'आवोगाद्रो', 'कोलाइड', 'निलंबन', 'टिंडल प्रभाव', 'क्रोमैटोग्राफी', 'आसवन', 'distillation',
      'परमाणु', 'इलेक्ट्रॉन', 'प्रोटॉन', 'न्यूट्रॉन', 'समस्थानिक', 'isotopes', 'समभारिक', 'रदरफोर्ड', 'बोर मॉडल', 'डाल्टन',
      'मोल संकल्पना', 'आवोगाद्रो संख्या', 'आवर्त सारणी', 'periodic table', 'मेंडलीफ', 'मोसले', 'उत्कृष्ट गैस', 'हैलोजन',
      'आयनिक बंध', 'सहसंयोजक', 'थर्माइट', 'भर्जन', 'निस्तापन', 'मिश्रधातु', 'पीतल', 'काँसा', 'सोल्डर',
      'अम्ल', 'क्षार', 'ph स्केल', 'ph scale', 'लिटमस', 'सिरका', 'एसिटिक अम्ल', 'बेकिंग सोडा', 'धावन सोडा', 'ब्लीचिंग पाउडर', 'प्लास्टर ऑफ पेरिस',
    ],
    medium: ['रसायन', 'रासायनिक अभिक्रिया', 'धातु', 'अधातु', 'गैस', 'अणु', 'ऑक्सीकरण'],
  },
];

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[।,.!?;:'"()[\]{}/\\–—-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface LectureMatchResult {
  lectureNumber: number;
  subject: SubjectCategory;
  score: number;
  confidence: 'high' | 'medium' | 'low';
  matchedKeywords: string[];
}

/**
 * Matches a PYQ question + optional answer/topic hint against all 34 lectures'
 * bilingual keyword profiles and manifest topicsCovered.
 */
export function matchQuestionToLecture(
  question: string,
  answer = '',
  topicHint = '',
  manifest: LectureManifestEntry[] = []
): LectureMatchResult {
  const haystack = normalizeForMatch(`${question} ${answer} ${topicHint}`);
  const manifestMap = new Map<number, LectureManifestEntry>();
  for (const m of manifest) {
    manifestMap.set(m.lectureNumber, m);
  }

  let bestScore = -1;
  let bestProfile = LECTURE_KEYWORD_PROFILES[0];
  let bestMatches: string[] = [];

  for (const profile of LECTURE_KEYWORD_PROFILES) {
    let score = 0;
    const matches: string[] = [];

    for (const kw of profile.strong) {
      const normKw = normalizeForMatch(kw);
      if (normKw && haystack.includes(normKw)) {
        score += 6;
        matches.push(kw);
      }
    }

    for (const kw of profile.medium) {
      const normKw = normalizeForMatch(kw);
      if (normKw && haystack.includes(normKw)) {
        score += 2;
        if (matches.length < 4) matches.push(kw);
      }
    }

    // Extra boost from manifest topicsCovered & hindiTitle words (length >= 4)
    const entry = manifestMap.get(profile.lectureNumber);
    if (entry) {
      const metaTokens = normalizeForMatch(
        `${entry.hindiTitle} ${entry.topicsCovered.join(' ')}`
      )
        .split(' ')
        .filter((w) => w.length >= 4);
      const uniqueTokens = new Set(metaTokens);
      for (const token of uniqueTokens) {
        if (haystack.includes(token)) {
          score += 1;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestProfile = profile;
      bestMatches = matches;
    }
  }

  const confidence: 'high' | 'medium' | 'low' =
    bestScore >= 6 ? 'high' : bestScore >= 2 ? 'medium' : 'low';

  return {
    lectureNumber: bestProfile.lectureNumber,
    subject: bestProfile.subject,
    score: Math.max(0, bestScore),
    confidence,
    matchedKeywords: bestMatches.slice(0, 4),
  };
}

export function scoreForSpecificLecture(
  lectureNumber: number,
  question: string,
  answer = '',
  topicHint = '',
  manifest: LectureManifestEntry[] = []
): number {
  const haystack = normalizeForMatch(`${question} ${answer} ${topicHint}`);
  const profile = LECTURE_KEYWORD_PROFILES.find((p) => p.lectureNumber === lectureNumber);
  if (!profile) return 0;

  let score = 0;
  for (const kw of profile.strong) {
    const normKw = normalizeForMatch(kw);
    if (normKw && haystack.includes(normKw)) score += 6;
  }
  for (const kw of profile.medium) {
    const normKw = normalizeForMatch(kw);
    if (normKw && haystack.includes(normKw)) score += 2;
  }
  const entry = manifest.find((m) => m.lectureNumber === lectureNumber);
  if (entry) {
    const uniqueTokens = new Set(
      normalizeForMatch(`${entry.hindiTitle} ${entry.topicsCovered.join(' ')}`)
        .split(' ')
        .filter((w) => w.length >= 4)
    );
    for (const token of uniqueTokens) {
      if (haystack.includes(token)) score += 1;
    }
  }
  return score;
}

export function resolveLectureForParsedQuestion(params: {
  question: string;
  answer?: string;
  topicHint?: string;
  aiLectureNumber?: number;
  manifest: LectureManifestEntry[];
  fallbackLectureNumber: number;
  pinToSingleLecture?: boolean;
}): { lectureNumber: number; subject: SubjectCategory; matchedTopic?: string } {
  const {
    question,
    answer = '',
    topicHint = '',
    aiLectureNumber,
    manifest,
    fallbackLectureNumber,
    pinToSingleLecture = false,
  } = params;

  const findEntry = (num: number) => manifest.find((m) => m.lectureNumber === num);

  if (pinToSingleLecture) {
    const pinned = findEntry(fallbackLectureNumber) ?? manifest[0];
    return {
      lectureNumber: pinned?.lectureNumber ?? fallbackLectureNumber,
      subject: pinned?.subject ?? 'Polity',
      matchedTopic: pinned?.topicsCovered?.[0],
    };
  }

  const matched = matchQuestionToLecture(question, answer, topicHint, manifest);
  const validAi =
    typeof aiLectureNumber === 'number' &&
    Number.isInteger(aiLectureNumber) &&
    aiLectureNumber >= 1 &&
    aiLectureNumber <= 34;

  let chosenLectureNumber: number;

  if (!validAi) {
    chosenLectureNumber =
      matched.confidence !== 'low' ? matched.lectureNumber : fallbackLectureNumber;
  } else {
    const aiScore = scoreForSpecificLecture(
      aiLectureNumber,
      question,
      answer,
      topicHint,
      manifest
    );
    // Trust AI when AI's choice matches keywords well or deterministic signal is weak;
    // override only when AI picked an unrelated lecture (score 0-1) while our matcher has strong signal (>= 6)
    if (matched.confidence === 'high' && matched.score >= aiScore + 6 && aiScore <= 2) {
      chosenLectureNumber = matched.lectureNumber;
    } else {
      chosenLectureNumber = aiLectureNumber;
    }
  }

  const resolvedEntry = findEntry(chosenLectureNumber);
  const fallbackSubject =
    LECTURE_KEYWORD_PROFILES.find((p) => p.lectureNumber === chosenLectureNumber)?.subject ??
    'Polity';

  return {
    lectureNumber: chosenLectureNumber,
    subject: resolvedEntry?.subject ?? fallbackSubject,
    matchedTopic: resolvedEntry?.topicsCovered?.[0],
  };
}

export function summarizeLectureBreakdown(
  questions: Pick<PostmortemPyqQuestion, 'lectureNumber'>[]
): {
  lectureCounts: Record<number, number>;
  sortedLectures: { lectureNumber: number; count: number }[];
} {
  const counts: Record<number, number> = {};
  for (const q of questions) {
    counts[q.lectureNumber] = (counts[q.lectureNumber] ?? 0) + 1;
  }
  const sortedLectures = Object.entries(counts)
    .map(([lec, count]) => ({ lectureNumber: Number(lec), count }))
    .sort((a, b) => a.lectureNumber - b.lectureNumber);
  return { lectureCounts: counts, sortedLectures };
}
