// Covers chatbot input validation and English intent classification.
import test from "node:test";
import assert from "node:assert/strict";
import {
  isOpenAIConfigured,
  MAX_CHAT_QUESTION_LENGTH,
  validateChatRequest,
} from "./chatbotService.js";

test("detects missing and placeholder OpenAI keys", () => {
  assert.equal(isOpenAIConfigured({}), false);
  assert.equal(isOpenAIConfigured({ OPENAI_API_KEY: "   " }), false);
  assert.equal(
    isOpenAIConfigured({ OPENAI_API_KEY: "replace_with_your_server_side_openai_key" }),
    false
  );
  assert.equal(isOpenAIConfigured({ OPENAI_API_KEY: "sk-example" }), true);
});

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
    "How many patients named Mary Smith are there?",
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

test("classifies patient-list requests for direct database lookup", () => {
  const examples = [
    "give me list of pAIENT",
    "give me a list of patient?",
    "Give me Patient List",
    "Show all patients",
    "Show me patient",
  ];

  for (const question of examples) {
    assert.deepEqual(validateChatRequest({ question, privacyConfirmed: true }), {
      valid: true,
      question,
      intent: "hospital_patient_list",
    });
  }
});

test("classifies doctor and ward list requests for direct database lookups", () => {
  const examples = [
    ["Show me doctor", "hospital_doctor_list"],
    ["List doctors", "hospital_doctor_list"],
    ["Show me wards", "hospital_ward_list"],
    ["List ward directory", "hospital_ward_list"],
  ];

  for (const [question, intent] of examples) {
    assert.deepEqual(validateChatRequest({ question, privacyConfirmed: true }), {
      valid: true,
      question,
      intent,
    });
  }
});

test("routes pharmacy inventory questions away from patient medication records", () => {
  for (const question of [
    ["Show me pharmacy", "pharmacy_summary"],
    ["Show medicines in stock", "pharmacy_inventory"],
    ["List medicines", "pharmacy_inventory"],
  ]) {
    const [prompt, intent] = question;
    const result = validateChatRequest({ question: prompt, privacyConfirmed: true });
    assert.equal(result.valid, true);
    assert.equal(result.intent, intent);
  }
});

test("classifies hospital-wide patient-count questions for database answers", () => {
  const questions = [
    "How many patient in this hospital?",
    "How many patients are there in this hospital?",
    "What is the total number of patients in the hospital?",
    "What is the patient count?",
  ];

  for (const question of questions) {
    assert.deepEqual(
      validateChatRequest({ question, privacyConfirmed: true }),
      { valid: true, question, intent: "hospital_patient_count" }
    );
  }
});

test("classifies hospital-wide doctor-count questions for database answers", () => {
  const questions = [
    "How many doctors are there in this hospital?",
    "What is the doctor count?",
  ];

  for (const question of questions) {
    assert.deepEqual(
      validateChatRequest({ question, privacyConfirmed: true }),
      { valid: true, question, intent: "hospital_doctor_count" }
    );
  }
});

test("classifies ward and vacant-bed questions for live availability answers", () => {
  const questions = [
    "Which ward is empty?",
    "How many available beds are there in this hospital?",
  ];

  for (const question of questions) {
    assert.deepEqual(
      validateChatRequest({ question, privacyConfirmed: true }),
      { valid: true, question, intent: "hospital_ward_availability" }
    );
  }
});

test("enforces the question length limit", () => {
  const result = validateChatRequest({
    question: "a".repeat(MAX_CHAT_QUESTION_LENGTH + 1),
    privacyConfirmed: true,
  });
  assert.equal(result.valid, false);
});
