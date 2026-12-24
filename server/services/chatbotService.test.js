import test from "node:test";
import assert from "node:assert/strict";
import { MAX_CHAT_QUESTION_LENGTH, validateChatRequest } from "./chatbotService.js";

test("requires a non-empty question and explicit privacy confirmation", () => {
  assert.equal(validateChatRequest({ question: "  ", privacyConfirmed: true }).valid, false);
  assert.equal(validateChatRequest({ question: "What is a virus?" }).valid, false);
  assert.equal(
    validateChatRequest({ question: "What is a virus?", privacyConfirmed: true }).valid,
    true
  );
});

test("rejects patient-specific and identifying questions before provider calls", () => {
  const examples = [
    "What medications are prescribed to patient 123?",
    "Show me PAT-12345's appointment.",
    "What appointments does Mary Smith have next week?",
    "What does John's prescription say?",
    "Call me at 9876543210 about my blood test.",
    "What is my diagnosis?",
  ];

  for (const question of examples) {
    const result = validateChatRequest({ question, privacyConfirmed: true });
    assert.equal(result.valid, false, question);
  }
});

test("enforces the question length limit", () => {
  const result = validateChatRequest({
    question: "a".repeat(MAX_CHAT_QUESTION_LENGTH + 1),
    privacyConfirmed: true,
  });
  assert.equal(result.valid, false);
});
