import test from "node:test";
import assert from "node:assert/strict";
import { askChatbot } from "./chatbotController.js";

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("rejects patient-specific questions before contacting the AI provider", async () => {
  const response = createResponse();

  await askChatbot({
    body: {
      question: "What medications are prescribed to patient 123?",
      privacyConfirmed: true,
    },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /cannot process patient-specific/);
});

test("rejects unconfirmed questions before contacting the AI provider", async () => {
  const response = createResponse();

  await askChatbot({ body: { question: "What is a virus?" } }, response);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /Confirm that your question/);
});
