import test from "node:test";
import assert from "node:assert/strict";
import { askChatbot } from "./chatbotController.js";
import Admission from "../model/admissionModel.js";
import Doctor from "../model/doctorModel.js";
import Patient from "../model/patientModel.js";
import PharmacyBill from "../model/pharmacyBillModel.js";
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

test("returns a limited patient list directly from the database without calling the AI", async (t) => {
  const patients = [
    { barcode: "PAT001", givenName: "Asha", familyName: "Patil" },
    { barcode: "PAT002", givenName: "Ravi", familyName: "Shah" },
  ];
  const patientRead = t.mock.method(Patient, "find", (filter, projection) => {
    assert.deepEqual(filter, {});
    assert.equal(projection, "barcode givenName familyName");
    return {
      sort(sort) {
        assert.deepEqual(sort, { createdAt: -1 });
        return this;
      },
      limit(limit) {
        assert.equal(limit, 10);
        return this;
      },
      lean: async () => patients,
    };
  });
  const patientCount = t.mock.method(Patient, "countDocuments", async () => 25);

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

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.answer, "Showing 2 of 25 patient records:");
    assert.deepEqual(response.body.patients, patients);
    assert.deepEqual(response.body.sources, [
      { id: "DB1", title: "Live patient registry" },
    ]);
  }
  assert.equal(patientRead.mock.callCount(), 3);
  assert.equal(patientCount.mock.callCount(), 3);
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

test("returns only doctor names for a doctor-list request", async (t) => {
  const doctors = [{ drName: "Asha", drSurname: "Rao", drMobile: "private-number" }];
  const doctorRead = t.mock.method(Doctor, "find", (filter, projection) => {
    assert.deepEqual(filter, {});
    assert.equal(projection, "drName drSurname");
    return {
      sort(sort) {
        assert.deepEqual(sort, { drName: 1, drSurname: 1 });
        return this;
      },
      limit(limit) {
        assert.equal(limit, 10);
        return this;
      },
      lean: async () => doctors,
    };
  });
  t.mock.method(Doctor, "countDocuments", async () => 11);
  const response = createResponse();

  await askChatbot({
    body: { question: "Show me doctors", privacyConfirmed: true },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.answer, "Showing 1 of 11 doctors:");
  assert.deepEqual(response.body.records, [{ label: "Asha Rao" }]);
  assert.equal(JSON.stringify(response.body).includes("private-number"), false);
  assert.equal(doctorRead.mock.callCount(), 1);
});

test("returns ward capacity without disclosing admissions or patient details", async (t) => {
  const wards = [{
    _id: "ward-1",
    name: "ICU-1",
    wardType: "ICU",
    floor: "2",
    beds: [{ _id: "bed-1" }, { _id: "bed-2" }],
  }];
  t.mock.method(Ward, "find", (_filter, projection) => {
    assert.equal(projection, "name wardType floor beds");
    return {
      sort(sort) {
        assert.deepEqual(sort, { name: 1 });
        return this;
      },
      limit(limit) {
        assert.equal(limit, 10);
        return this;
      },
      lean: async () => wards,
    };
  });
  t.mock.method(Ward, "countDocuments", async () => 1);
  t.mock.method(Admission, "find", (filter, projection) => {
    assert.deepEqual(filter, { dischargedAt: null });
    assert.equal(projection, "wardId bedId");
    return { lean: async () => [{ wardId: "ward-1", bedId: "bed-1", patientId: "private-id" }] };
  });
  const response = createResponse();

  await askChatbot({
    body: { question: "Show me wards", privacyConfirmed: true },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.records, [{
    label: "ICU-1",
    details: "ICU, floor 2; 1 of 2 beds available",
  }]);
  assert.equal(JSON.stringify(response.body).includes("private-id"), false);
});

test("returns an aggregate pharmacy billing summary without patient details", async (t) => {
  const pharmacySummary = t.mock.method(PharmacyBill, "aggregate", async (pipeline) => {
    assert.deepEqual(pipeline, [{
      $group: {
        _id: null,
        billCount: { $sum: 1 },
        totalPaise: { $sum: "$totalPaise" },
      },
    }]);
    return [{ billCount: 3, totalPaise: 12345 }];
  });
  const response = createResponse();

  await askChatbot({
    body: { question: "Show me pharmacy", privacyConfirmed: true },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.answer, "The pharmacy has 3 bills totaling INR 123.45.");
  assert.equal(pharmacySummary.mock.callCount(), 1);
});

test("does not claim pharmacy stock data that the database does not store", async () => {
  const response = createResponse();

  await askChatbot({
    body: { question: "Show medicines in stock", privacyConfirmed: true },
    user: { _id: "test-account" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.match(response.body.answer, /does not track pharmacy stock or inventory/);
  assert.deepEqual(response.body.sources, []);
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
