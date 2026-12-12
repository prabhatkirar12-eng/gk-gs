import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSlideMemoryMap } from './slideMemoryMap';
import type { LectureSlide } from '../types/lecture';

test('buildSlideMemoryMap extracts article and year cues for concept slides', () => {
  const slide: LectureSlide = {
    id: 'l1-s2',
    slideNumber: 2,
    type: 'concept',
    topic: 'मूल अधिकार',
    title: 'संवैधानिक उपचारों का अधिकार',
    points: [
      'अनुच्छेद 32: डॉ. आंबेडकर ने इसे संविधान की आत्मा कहा।',
      '42वाँ संशोधन (1976): मूल कर्तव्य जोड़े गए।',
      'भारत छोड़ो आंदोलन 1942 ई. में शुरू हुआ।',
    ],
    examTip: 'अनुच्छेद 32 से सुप्रीम कोर्ट और अनुच्छेद 226 से हाई कोर्ट रिट जारी करता है।',
  };

  const map = buildSlideMemoryMap(slide);
  assert.equal(map.mode, 'mindmap');
  assert.equal(map.nodes.length, 3);
  assert.equal(map.nodes[0].cueBadge, 'अनुच्छेद 32');
  assert.equal(map.nodes[1].cueBadge, '42वाँ संशोधन');
  assert.equal(map.nodes[2].cueBadge, '1942 ई.');
  assert.ok(map.memoryHook?.includes('अनुच्छेद 32'));
});

test('buildSlideMemoryMap builds connected timeline flow for timeline slides', () => {
  const slide: LectureSlide = {
    id: 'l23-s4',
    slideNumber: 4,
    type: 'timeline',
    topic: 'गांधीजी के आंदोलन',
    title: 'प्रमुख सत्याग्रह क्रम',
    timeline: [
      { date: '1917 ई.', title: 'चंपारण सत्याग्रह', detail: 'नील किसानों के समर्थन में पहला सत्याग्रह।' },
      { date: '1930 ई.', title: 'दांडी मार्च', detail: 'नमक कानून तोड़ने की ऐतिहासिक यात्रा।' },
    ],
  };

  const map = buildSlideMemoryMap(slide);
  assert.equal(map.mode, 'timeline');
  assert.equal(map.nodes[0].cueBadge, '1917 ई.');
  assert.equal(map.nodes[1].heading, 'दांडी मार्च');
});

test('buildSlideMemoryMap builds structured comparison rows for table slides', () => {
  const slide: LectureSlide = {
    id: 'l33-s2',
    slideNumber: 2,
    type: 'comparison',
    topic: 'कोशिका तुलना',
    title: 'पादप बनाम जन्तु कोशिका',
    table: {
      headers: ['गुण', 'पादप कोशिका', 'जन्तु कोशिका'],
      rows: [
        ['कोशिका भित्ति', 'सेलुलोज की बनी', 'अनुपस्थित'],
        ['हरितलवक', 'उपस्थित', 'अनुपस्थित'],
      ],
    },
  };

  const map = buildSlideMemoryMap(slide);
  assert.equal(map.mode, 'comparison');
  assert.equal(map.comparisonHeaders.length, 3);
  assert.equal(map.comparisonRows.length, 2);
  assert.equal(map.comparisonRows[0].lead, 'कोशिका भित्ति');
});
