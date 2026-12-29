import assert from "node:assert/strict";
import test from "node:test";

import { measureDelivery } from "../lib/delivery.ts";

test("counts the candidate's words and fillers, not the interviewer's", () => {
  const result = measureDelivery(
    [
      { role: "assistant", content: "Um, tell me about yourself." },
      { role: "user", content: "Um, I actually build web apps. You know, um, fast ones." },
    ],
    90.4
  );
  assert.equal(result.seconds, 90);
  assert.equal(result.answers, 1);
  assert.equal(result.wordsPerAnswer, 11);
  assert.equal(result.talkShare, 69);
  assert.deepEqual(result.fillers, [
    { word: "um", count: 2 },
    { word: "you know", count: 1 },
    { word: "actually", count: 1 },
  ]);
});

test("does not find fillers inside other words", () => {
  const { fillers } = measureDelivery(
    [{ role: "user", content: "The album has a number of factually true songs." }],
    10
  );
  assert.deepEqual(fillers, []);
});

test("copes with an empty call and impossible durations", () => {
  assert.deepEqual(measureDelivery([], Number.NaN), {
    seconds: 0,
    answers: 0,
    wordsPerAnswer: 0,
    talkShare: 0,
    fillers: [],
  });
  assert.equal(measureDelivery([], 1e9).seconds, 3600);
});
