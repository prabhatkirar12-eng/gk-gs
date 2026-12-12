import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLecturePostmortemQuestions,
  calculatePostmortemStats,
} from './postmortemEngine';
import type { LectureDeck } from '../types/lecture';

const MOCK_DECK: LectureDeck = {
  lectureNumber: 1,
  filename: 'lec01.txt',
  originalTitle: 'Chemistry Lecture 1',
  hindiTitle: 'रसायन विज्ञान',
  subject: 'Science',
  hindiSubject: 'विज्ञान',
  youtubeUrl: 'https://youtube.com/watch?v=test',
  wordCount: 1000,
  extractedFactsCount: 10,
  totalSlides: 3,
  verificationStatus: 'Verified',
  topicsCovered: ['गैस नियम', 'पदार्थ की अवस्थाएँ'],
  asrDiscrepancies: [],
  coverageChecklist: [],
  slides: [
    {
      id: 's1',
      slideNumber: 1,
      topic: 'गैस नियम',
      title: 'बॉयल्स और चार्ल्स नियम',
      type: 'comparison',
      table: {
        headers: ['नियम', 'नियत राशि'],
        rows: [
          ['बॉयल्स नियम', 'नियत तापमान (T)'],
          ['चार्ल्स नियम', 'नियत दाब (P)'],
          ['गे-लुसाक नियम', 'नियत आयतन (V)'],
        ],
      },
      pyqs: [
        {
          question: '1. नियत तापमान पर गैस के दाब और आयतन में संबंध किस नियम से जुड़ा है?',
          answer: 'बॉयल्स नियम (1662)',
          explanation: 'तापमान स्थिर रहने पर दबाव बढ़ने से आयतन घटता है।',
        },
        {
          question: '2. ऊर्ध्वपातन (Sublimation) किसका उदाहरण है?',
          answer: 'कपूर का सीधे ठोस से गैस बनना',
          explanation: 'कपूर और नेफ्थलीन बिना द्रव बने सीधे गैस में बदल जाते हैं।',
        },
      ],
    },
  ],
};

test('buildLecturePostmortemQuestions produces 5 options (1 correct + 4 distractors with relatedNote)', () => {
  const questions = buildLecturePostmortemQuestions(MOCK_DECK);
  assert.equal(questions.length, 2);

  for (const q of questions) {
    assert.equal(q.options.length, 5);
    assert.deepEqual(
      q.options.map((o) => o.label),
      ['A', 'B', 'C', 'D', 'E']
    );
    const correctOnes = q.options.filter((o) => o.isCorrect);
    const wrongOnes = q.options.filter((o) => !o.isCorrect);
    assert.equal(correctOnes.length, 1);
    assert.equal(wrongOnes.length, 4);
    for (const w of wrongOnes) {
      assert.ok(w.relatedNote.length > 10, 'Each wrong option must explain what it relates to');
    }
  }
});

test('calculatePostmortemStats computes answered, correct, wrong, and accuracy', () => {
  const questions = buildLecturePostmortemQuestions(MOCK_DECK);
  const firstCorrectIdx = questions[0].options.findIndex((o) => o.isCorrect);
  const secondWrongIdx = questions[1].options.findIndex((o) => !o.isCorrect);

  const stats = calculatePostmortemStats(questions, {
    [questions[0].id]: {
      selectedIndex: firstCorrectIdx,
      isCorrect: true,
      answeredAt: '2026-12-11T00:00:00.000Z',
    },
    [questions[1].id]: {
      selectedIndex: secondWrongIdx,
      isCorrect: false,
      answeredAt: '2026-12-11T00:00:00.000Z',
    },
  });

  assert.equal(stats.total, 2);
  assert.equal(stats.answered, 2);
  assert.equal(stats.correct, 1);
  assert.equal(stats.wrong, 1);
  assert.equal(stats.accuracyPct, 50);
});
