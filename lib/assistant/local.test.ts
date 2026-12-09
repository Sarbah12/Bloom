import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  BUDGET,
  buildPrompt,
  comfortLine,
  feelingOf,
  findArticles,
  isPregnancyQuestion,
  libraryAnswer,
  urgentAdvice,
  type ChatTurn,
} from './local.ts';

test('urgent messages get fixed safety guidance', () => {
  assert.match(urgentAdvice('I fainted and I am soaking a pad every hour') ?? '', /emergency/);
  assert.match(urgentAdvice('sharp shoulder tip pain and my period is late') ?? '', /urgent/);
  assert.match(urgentAdvice('some days I want to kill myself') ?? '', /crisis line/);
  assert.equal(urgentAdvice('why are my cramps worse this month?'), null);
});

test('finds the right article for everyday questions', () => {
  assert.equal(findArticles('Why are my cramps so bad?')[0]?.slug, 'period-pain');
  assert.equal(findArticles('Is a 35 day cycle normal?')[0]?.slug, 'typical-cycle');
  assert.equal(findArticles('hot flushes at night')[0]?.slug, 'hot-flushes');
  assert.deepEqual(findArticles('best pizza in town'), []);
});

test('library answers quote an article and link it', () => {
  const a = libraryAnswer('what helps period pain?');
  assert.equal(a.articles[0].slug, 'period-pain');
  assert.match(a.text, /Bloom’s guide “Period pain: what helps” says:/);
  const none = libraryAnswer('tell me a joke');
  assert.equal(none.articles.length, 0);
  assert.match(none.text, /couldn’t find/);
});

test('library answers lead with urgent guidance', () => {
  const a = libraryAnswer('heavy period and I passed out');
  assert.match(a.text.split('\n')[0], /urgent care/);
});

test('prompt keeps recent history within budget and the summary only when shared', () => {
  const long = 'x'.repeat(500);
  const turns: ChatTurn[] = [];
  for (let i = 0; i < 20; i++) turns.push({ role: i % 2 ? 'assistant' : 'user', content: `${i} ${long}` });
  turns.push({ role: 'user', content: 'What helps cramps?' });

  const { instructions, prompt } = buildPrompt(turns, null);
  assert.equal(prompt, 'What helps cramps?');
  const history = instructions.split('Conversation so far:\n')[1];
  assert.ok(history.length <= BUDGET.history + 50);
  assert.match(history, /19 x/); // newest kept
  assert.doesNotMatch(history, /^Person: 0 /m); // oldest dropped
  assert.doesNotMatch(instructions, /About me \(from/);
  assert.match(instructions, /Bloom article \("Period pain/);

  assert.match(buildPrompt([{ role: 'user', content: 'hi' }], 'Average cycle: 29 days').instructions, /About me[^]*29 days/);
});

test('notices pain and low moods, and leads with kindness', () => {
  assert.equal(feelingOf('my cramps are killing me'), 'pain');
  assert.equal(feelingOf('I feel so low and keep crying before my period'), 'low');
  assert.equal(feelingOf('is a 30 day cycle normal?'), null);
  assert.match(comfortLine('my period really hurts') ?? '', /sorry you’re hurting/);

  const a = libraryAnswer('my cramps hurt so much, what helps?');
  assert.match(a.text.split('\n\n')[0], /sorry you’re hurting/);
  assert.match(a.text, /see a doctor/);
});

test('urgent guidance still comes first, without a soft opener in front of it', () => {
  const a = libraryAnswer('severe pelvic pain and I fainted');
  assert.match(a.text.split('\n\n')[0], /urgent care/);
  assert.doesNotMatch(a.text, /sorry you’re hurting/);
});

test('instructions ask for warmth and practical comfort', () => {
  const { instructions } = buildPrompt([{ role: 'user', content: 'cramps' }], null);
  assert.match(instructions, /kind, knowledgeable friend/);
  assert.match(instructions, /empathy/);
  assert.match(instructions, /not something they have to put up with/);
});

test('pain questions get the practical part of the article', () => {
  const a = libraryAnswer('My cramps really hurt — what can I do right now?');
  assert.match(a.text, /heat|warm/i);
});

test('pregnancy and conception questions find the pregnancy guides', () => {
  assert.equal(findArticles('How can I get pregnant faster?')[0]?.slug, 'trying-to-conceive');
  assert.equal(findArticles('I have morning sickness, what helps?')[0]?.slug, 'pregnancy-first-trimester');
  assert.equal(findArticles('Second trimester tips')[0]?.slug, 'pregnancy-second-trimester');
  assert.equal(findArticles('I’m 32 weeks pregnant, how do I prepare for birth?')[0]?.slug, 'pregnancy-third-trimester');
  assert.equal(findArticles('When should I go to the hospital when pregnant?')[0]?.slug, 'pregnancy-when-to-go-to-hospital');
  assert.equal(findArticles('How many antenatal visits do I need?')[0]?.slug, 'antenatal-visits');
  assert.equal(findArticles('What foods should I avoid when pregnant?')[0]?.slug, 'pregnancy-precautions');
  assert.equal(findArticles('Can I take painkillers while pregnant?')[0]?.slug, 'pregnancy-precautions');
  assert.equal(findArticles('What are the signs of labour?')[0]?.slug, 'pregnancy-third-trimester');
});

test('pregnancy questions never get period advice', () => {
  for (const q of ['my belly hurts and I am pregnant, what helps?', 'pregnant and cramping, can I take something?']) {
    const a = libraryAnswer(q);
    assert.ok(
      a.articles.every((x) => !['period-pain', 'heavy-periods'].includes(x.slug)),
      q,
    );
    assert.doesNotMatch(a.text, /ibuprofen/i, q);
    assert.doesNotMatch(a.text, /period pain can be really rough/, q);
  }
  assert.match(libraryAnswer('I have morning sickness, what helps?').text, /small meals/);
  assert.match(libraryAnswer('what should I avoid in pregnancy?').text, /antenatal clinic/);
  assert.equal(isPregnancyQuestion('Why are my cramps so bad?'), false);
  assert.equal(isPregnancyQuestion('trying to conceive tips'), true);
});

test('pregnancy danger signs send someone to hospital first', () => {
  for (const q of [
    'I am 30 weeks pregnant and my baby is moving less',
    'pregnant and I have a severe headache and blurred vision',
    'my waters broke at 33 weeks pregnant',
    'I am pregnant and bleeding',
    'pregnant with a fever and chills',
  ]) {
    assert.match(urgentAdvice(q) ?? '', /hospital now or call 112/, q);
    assert.match(libraryAnswer(q).text.split('\n\n')[0], /112/, q);
  }
  assert.equal(urgentAdvice('my period is 2 weeks late and I am bleeding a bit'), null);
  assert.equal(urgentAdvice('what helps with heartburn in pregnancy'), null);
  assert.match(urgentAdvice('I am pregnant and want to kill myself') ?? '', /crisis line/);
});

test('instructions cover pregnancy safety', () => {
  const { instructions } = buildPrompt([{ role: 'user', content: 'pregnant' }], null);
  assert.match(instructions, /trying to conceive, pregnancy/);
  assert.match(instructions, /baby moving less/);
  assert.match(instructions, /don't suggest ibuprofen/);
});

test('someone already pregnant gets pregnancy guides, not conception tips', () => {
  for (const q of ['I’m pregnant. What should I avoid?', "I'm pregnant, what can I eat?", 'What can I eat during pregnancy?']) {
    const found = findArticles(q).map((a) => a.slug);
    assert.equal(found[0], 'pregnancy-precautions', q);
    assert.ok(!found.includes('trying-to-conceive'), q);
  }
  assert.equal(findArticles('I am 8 weeks pregnant and feel sick')[0]?.slug, 'pregnancy-first-trimester');
  assert.equal(findArticles('I’m 20 weeks, what should I do?')[0]?.slug, 'pregnancy-second-trimester');
  assert.equal(findArticles('I am trying to get pregnant')[0]?.slug, 'trying-to-conceive');
});
