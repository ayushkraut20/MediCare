import test from "node:test";
import assert from "node:assert/strict";
import { askChatbot } from "./chatbotController.js";
import Admission from "../model/admissionModel.js";
import Doctor from "../model/doctorModel.js";
import Patient from "../model/patientModel.js";
import Ward from "../model/wardModel.js";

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

test("routes patient-list requests away from the AI and to the Patients section", async () => {
  for (const question of [
    "give me list of pAIENT",
    "give me a list of patient?",
    "Give me Patient List",
  ]) {
    const response = createResponse();

    await askChatbot({
      body: { question, privacyConfirmed: true },
      user: { _id: "test-account" },
    }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(
      response.body.message,
      "Patient records aren't available in chat. Authorized staff can view them in the Patients section."
    );
  }
});

test("rejects unconfirmed questions before contacting the AI provider", async () => {
  const response = createResponse();

  await askChatbot({ body: { question: "What is a virus?" } }, response);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /Confirm that your question/);
});

test("answers hospital-wide patient counts from the database", async (t) => {
  const patientCount = t.mock.method(Patient, "countDocuments", async () => 24);
  const admissionCount = t.mock.method(Admission, "countDocuments", async (filter) => {
    assert.deepEqual(filter, { dischargedAt: null });
    return 3;
  });
  const response = createResponse();

  await askChatbot({
    body: {
      question: "How many patients are there in this hospital?",
      privacyConfirmed: true,
    },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(
    response.body.answer,
    "There are 24 patient records in the hospital system. 3 patients are currently admitted."
  );
  assert.deepEqual(response.body.sources, [
    { id: "DB1", title: "Live patient registry and admissions" },
  ]);
  assert.equal(patientCount.mock.callCount(), 1);
  assert.equal(admissionCount.mock.callCount(), 1);
});

test("answers hospital-wide doctor counts from the database", async (t) => {
  const doctorCount = t.mock.method(Doctor, "countDocuments", async () => 8);
  const response = createResponse();

  await askChatbot({
    body: {
      question: "How many doctors are there in this hospital?",
      privacyConfirmed: true,
    },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.answer, "There are 8 doctors registered in the hospital system.");
  assert.deepEqual(response.body.sources, [
    { id: "DB1", title: "Live doctor registry" },
  ]);
  assert.equal(doctorCount.mock.callCount(), 1);
});

test("answers ward availability using beds and active admissions without patient details", async (t) => {
  const wards = [
    {
      _id: "ward-1",
      name: "ICU-1",
      wardType: "ICU",
      floor: "2",
      beds: [{ _id: "bed-1" }, { _id: "bed-2" }, { _id: "bed-3" }],
    },
    {
      _id: "ward-2",
      name: "General-1",
      wardType: "General",
      floor: "1",
      beds: [{ _id: "bed-4" }],
    },
  ];
  const activeAdmissions = [
    { wardId: "ward-1", bedId: "bed-1", patientId: "private-patient-id" },
    { wardId: "ward-2", bedId: "bed-4", patientId: "another-private-patient-id" },
  ];
  const wardRead = t.mock.method(Ward, "find", (_filter, projection) => {
    assert.equal(projection, "name wardType floor beds");
    return { lean: async () => wards };
  });
  const admissionRead = t.mock.method(Admission, "find", (filter, projection) => {
    assert.deepEqual(filter, { dischargedAt: null });
    assert.equal(projection, "wardId bedId");
    return { lean: async () => activeAdmissions };
  });
  const response = createResponse();

  await askChatbot({
    body: {
      question: "Which ward is empty?",
      privacyConfirmed: true,
    },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.answer, "There are 2 vacant beds: ICU-1 (ICU, floor 2): 2.");
  assert.deepEqual(response.body.sources, [
    { id: "DB1", title: "Live ward and admission records" },
  ]);
  assert.equal(JSON.stringify(response.body).includes("private-patient-id"), false);
  assert.equal(wardRead.mock.callCount(), 1);
  assert.equal(admissionRead.mock.callCount(), 1);
});

test("reports when all registered ward beds are occupied", async (t) => {
  t.mock.method(Ward, "find", () => ({
    lean: async () => [{
      _id: "ward-1",
      name: "ICU-1",
      wardType: "ICU",
      floor: "2",
      beds: [{ _id: "bed-1" }],
    }],
  }));
  t.mock.method(Admission, "find", () => ({
    lean: async () => [{ wardId: "ward-1", bedId: "bed-1" }],
  }));
  const response = createResponse();

  await askChatbot({
    body: { question: "Which ward is empty?", privacyConfirmed: true },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(
    response.body.answer,
    "There are currently no vacant beds in the registered wards."
  );
});
