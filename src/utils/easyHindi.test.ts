import test from 'node:test';
import assert from 'node:assert/strict';
import { simplifyHindiText, simplifySlide } from './easyHindi';
import type { LectureSlide } from '../types/lecture';

test('simplifyHindiText converts tough formal Hindi into conversational Hindi', () => {
  const tough =
    'पदार्थ को गर्म करने पर अंतःआणविक आकर्षण बल घटता है तथा गतिज ऊर्जा सर्वाधिक होती है।';
  const easy = simplifyHindiText(tough);
  assert.ok(easy.includes('कणों के बीच आपसी खिंचाव'));
  assert.ok(easy.includes('और'));
  assert.ok(easy.includes('सबसे ज़्यादा'));
});

test('simplifyHindiText cleans verbose topic connector prefix', () => {
  const raw =
    'विषय जुड़ाव (पदार्थ की पाँच अवस्थाएँ, गैस नियम एवं क्रिस्टल एकक कोष्ठिका): ठोस व द्रव का आरेख';
  const easy = simplifyHindiText(raw);
  assert.ok(easy.startsWith('खास बात:'));
});

test('simplifySlide simplifies points, keyHighlight, and examTip without mutating input', () => {
  const original: LectureSlide = {
    id: 'test-s1',
    slideNumber: 2,
    topic: 'अवधारणा एवं तथ्य',
    title: 'ऊर्ध्वपातन और निक्षेपण',
    type: 'concept',
    points: ['ठोस से सीधे गैस बनना ऊर्ध्वपातन कहलाता है।'],
    keyHighlight: 'अतः संपीड्यता सर्वाधिक होती है।',
    examTip: 'त्वरित पुनरावृत्ति के लिए यह सूत्र याद रखें।',
  };

  const simplified = simplifySlide(original);
  assert.equal(original.topic, 'अवधारणा एवं तथ्य');
  assert.equal(simplified.topic, 'आसान समझ और मुख्य बातें');
  assert.ok(simplified.keyHighlight?.includes('इसलिए'));
  assert.ok(simplified.examTip?.includes('फटाफट दोहराव'));
});
