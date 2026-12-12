import test from 'node:test';
import assert from 'node:assert/strict';
import manifestRaw from '../data/manifest.json';
import type { LectureManifestEntry } from '../types/lecture';
import {
  matchQuestionToLecture,
  resolveLectureForParsedQuestion,
  summarizeLectureBreakdown,
} from './pyqLectureMapper';

const MANIFEST = manifestRaw as LectureManifestEntry[];

test('manifest follows reversed sequence: Lecture 01 is Polity and Lecture 34 is Science Chemistry', () => {
  assert.equal(MANIFEST.length, 34);
  assert.equal(MANIFEST[0].lectureNumber, 1);
  assert.equal(MANIFEST[0].subject, 'Polity');
  assert.ok(MANIFEST[0].hindiTitle.includes('राजव्यवस्था व्याख्यान 01'));

  assert.equal(MANIFEST[33].lectureNumber, 34);
  assert.equal(MANIFEST[33].subject, 'Science');
  assert.ok(MANIFEST[33].hindiTitle.includes('रसायन विज्ञान'));
});

test('matchQuestionToLecture accurately maps multi-subject PYQs to the reversed lectures', () => {
  const polityQ = matchQuestionToLecture(
    'भारतीय संविधान के किस अनुच्छेद में अस्पृश्यता का अंत और संवैधानिक उपचारों का अधिकार (अनुच्छेद 32) है?',
    'अनुच्छेद 17 और अनुच्छेद 32',
    'मौलिक अधिकार',
    MANIFEST
  );
  assert.equal(polityQ.lectureNumber, 1);
  assert.equal(polityQ.subject, 'Polity');
  assert.equal(polityQ.confidence, 'high');

  const riversQ = matchQuestionToLecture(
    'देवप्रयाग में भागीरथी और अलकनंदा के मिलने से कौन-सी नदी बनती है?',
    'गंगा नदी',
    'भारतीय नदी तंत्र',
    MANIFEST
  );
  assert.equal(riversQ.lectureNumber, 9);
  assert.equal(riversQ.subject, 'Geography');

  const gandhiQ = matchQuestionToLecture(
    '1917 में तिनकठिया प्रथा के खिलाफ गांधीजी का चंपारण सत्याग्रह किससे जुड़ा था?',
    'चंपारण सत्याग्रह 1917',
    'गांधी युग',
    MANIFEST
  );
  assert.equal(gandhiQ.lectureNumber, 23);
  assert.equal(gandhiQ.subject, 'History');

  const rbiQ = matchQuestionToLecture(
    'RBI द्वारा बैंकों को अल्पकालिक कर्ज किस दर पर दिया जाता है (रेपो रेट व CRR)?',
    'रेपो रेट (Repo Rate)',
    'मौद्रिक नीति',
    MANIFEST
  );
  assert.equal(rbiQ.lectureNumber, 26);
  assert.equal(rbiQ.subject, 'Economics');

  const bioQ = matchQuestionToLecture(
    'कोशिका का पावरहाउस किसे कहा जाता है और जाइलम पौधे में क्या ले जाता है?',
    'माइटोकॉन्ड्रिया और पानी',
    'जीव विज्ञान',
    MANIFEST
  );
  assert.equal(bioQ.lectureNumber, 33);
  assert.equal(bioQ.subject, 'Science');

  const chemQ = matchQuestionToLecture(
    'बॉयल्स नियम, ऊर्ध्वपातन और pH स्केल पर सिरका (एसिटिक अम्ल) किस विषय से जुड़ा है?',
    'रसायन विज्ञान',
    'पदार्थ और अम्ल-क्षार',
    MANIFEST
  );
  assert.equal(chemQ.lectureNumber, 34);
  assert.equal(chemQ.subject, 'Science');
});

test('resolveLectureForParsedQuestion corrects obvious AI lecture mismatches and syncs subject', () => {
  const corrected = resolveLectureForParsedQuestion({
    question: 'थर्माइट अभिक्रिया और बॉयल्स नियम किससे जुड़े हैं?',
    answer: 'रसायन विज्ञान धातुकर्म व गैस नियम',
    aiLectureNumber: 1, // wrong AI guess
    manifest: MANIFEST,
    fallbackLectureNumber: 1,
    pinToSingleLecture: false,
  });
  assert.equal(corrected.lectureNumber, 34);
  assert.equal(corrected.subject, 'Science');

  const pinned = resolveLectureForParsedQuestion({
    question: 'कोई भी प्रश्न',
    manifest: MANIFEST,
    fallbackLectureNumber: 1,
    pinToSingleLecture: true,
  });
  assert.equal(pinned.lectureNumber, 1);
  assert.equal(pinned.subject, 'Polity');
});

test('summarizeLectureBreakdown groups counts ascending by lectureNumber', () => {
  const summary = summarizeLectureBreakdown([
    { lectureNumber: 34 },
    { lectureNumber: 1 },
    { lectureNumber: 9 },
    { lectureNumber: 1 },
  ]);
  assert.deepEqual(summary.sortedLectures, [
    { lectureNumber: 1, count: 2 },
    { lectureNumber: 9, count: 1 },
    { lectureNumber: 34, count: 1 },
  ]);
  assert.deepEqual(summary.lectureCounts, { 1: 2, 9: 1, 34: 1 });
});
