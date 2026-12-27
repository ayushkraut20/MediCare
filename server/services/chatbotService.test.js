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

test("directs patient-list requests to the authorized Patients section", () => {
  const result = validateChatRequest({
    question: "Give me Patient List",
    privacyConfirmed: true,
  });

  assert.deepEqual(result, {
    valid: false,
    message: "Patient records aren't available in chat. Authorized staff can view them in the Patients section.",
  });
});

test("classifies hospital-wide patient-count questions for database answers", () => {
  const questions = [
    "How many patient in this hospital?",
    "How many patients are there in this hospital?",
    "What is the total number of patients in the hospital?",
    "What is the patient count?",
    "hospital madhe kiti patient ahe",
    "हॉस्पिटलमध्ये किती रुग्ण आहेत",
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
    "mazya hospital madhe kiti doctor ahe",
    "रुग्णालयात किती डॉक्टर आहेत",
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
    "konta ward khali aahe",
    "कोणत्या वॉर्डमध्ये बेड उपलब्ध आहेत",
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
