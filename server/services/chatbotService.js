// Validates chat input and routes supported hospital questions to safe database intents.
export const MAX_CHAT_QUESTION_LENGTH = 1200;
export const MAX_CHAT_LIST_RESULTS = 10;

export const isOpenAIConfigured = (env = process.env) => {
  const apiKey = typeof env.OPENAI_API_KEY === "string" ? env.OPENAI_API_KEY.trim() : "";
  return Boolean(apiKey) && !/^replace(?:_|-)?with/i.test(apiKey);
};

const hospitalPatientCountQuestionPatterns = [
  /^how many(?: current| total| registered)? patients?(?: (?:are )?(?:there )?(?:currently )?(?:in|at) (?:this |the |our )?hospital| do we have)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?(?:patient|patients) (?:count|number)(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?number of patients?(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
];

const hospitalDoctorCountQuestionPatterns = [
  /^how many(?: current| total| registered)? doctors?(?: (?:are )?(?:there )?(?:currently )?(?:in|at) (?:this |the |our )?hospital| do we have)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?(?:doctor|doctors) (?:count|number)(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?number of doctors?(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
];

const hospitalWardAvailabilityQuestionPatterns = [
  /^(?:which|what) wards? (?:is|are) (?:empty|available|vacant)(?: in (?:this |the |our )?hospital)?$/i,
  /^(?:which|what) wards? have (?:any )?(?:empty|available|vacant) beds?(?: in (?:this |the |our )?hospital)?$/i,
  /^(?:are there|is there) (?:any )?(?:empty|available|vacant) beds?(?: in (?:this |the |our )?hospital)?$/i,
  /^how many (?:empty|available|vacant) beds?(?: are there)?(?: in (?:this |the |our )?hospital)?$/i,
];

const doctorListPatterns = [
  /\b(?:show|list|give|display|provide|fetch|retrieve)\b.{0,30}\bdoctors?\b/i,
  /\bdoctors?\b.{0,30}\b(?:list|directory|records?)\b/i,
];

const wardListPatterns = [
  /\b(?:show|list|give|display|provide|fetch|retrieve)\b.{0,30}\bwards?\b/i,
  /\bwards?\b.{0,30}\b(?:list|directory|records?)\b/i,
];

const pharmacyInventoryPatterns = [
  /\b(?:pharmacy|medicine|medicines|drug|drugs)\b.{0,30}\b(?:stock|inventory|available|availability)\b/i,
  /\b(?:stock|inventory|available|availability)\b.{0,30}\b(?:pharmacy|medicine|medicines|drug|drugs)\b/i,
  /\b(?:show|list|give|display|provide|fetch|retrieve)\b.{0,30}\b(?:medicines?|medications?|drugs?)\b/i,
];

const pharmacySummaryPatterns = [
  /\b(?:show|list|give|display|provide|fetch|retrieve)\b.{0,30}\bpharmacy\b/i,
  /\bpharmacy\b.{0,30}\b(?:summary|overview|bill|billing|invoice|count|total)\b/i,
  /\b(?:bill|billing|invoice|count|total)\b.{0,30}\bpharmacy\b/i,
];

const patientSpecificContext = [
  /\bpatient\b/i,
  /\bmedical record\b|\bpatient chart\b/i,
  /\bpatients?\b.{0,40}\b(?:medications?|prescriptions?|appointments?|diagnoses?|medical history|test results?)\b/i,
  /\b(?:medications?|prescriptions?|appointments?|diagnoses?|medical history|test results?)\b.{0,40}\bpatients?\b/i,
  /\bprescription(?:s)?\b|\bprescribed to\b/i,
  /\b(?:lab|laboratory|test) results?\b/i,
  /\bappointment for\b/i,
  /\bdiagnos(?:e|is|ed)\s+(?:me|my)\b/i,
  /\bmy (?:symptoms?|medication|medicine|medical history|test results?)\b/i,
  /\b(?:my|i have|i take|i am taking|i was diagnosed with)\b/i,
  /\bPAT[- ]?\d{3,}\b/i,
  /\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/,
  /\b(?:\+?91[- ]?)?[6-9]\d{9}\b/,
  /\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}\b/,
  /\b[A-Z][a-z]{2,}(?:['’]s)\b/,
];

const classifyHospitalQuestion = (question) => {
  const normalizedQuestion = question
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[?.!]+$/, "");

  if (hospitalPatientCountQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_patient_count";
  }
  if (hospitalDoctorCountQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_doctor_count";
  }
  if (hospitalWardAvailabilityQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_ward_availability";
  }
  if (pharmacyInventoryPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "pharmacy_inventory";
  }
  if (pharmacySummaryPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "pharmacy_summary";
  }
  if (doctorListPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_doctor_list";
  }
  if (wardListPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_ward_list";
  }
  return null;
};

const isPatientListRequest = (question) =>
  /\bpat?ients?\s+(?:list|records?)\b/i.test(question) ||
  /\b(?:list|show|give|display|provide|fetch|retrieve)\b.{0,40}\bpat?ients?\b/i.test(question) ||
  /\bpat?ients?\b.{0,40}\b(?:list|records?)\b/i.test(question) ||
  /\bshow\s+me\s+(?:the\s+)?pat?ients?\b/i.test(question);

const hasSpecificPatientContext = (question) => {
  const patientContext = question.replace(/\bpatients?\s+(?:list|records?)\b/gi, "");
  return patientSpecificContext.slice(1).some((pattern) => pattern.test(patientContext));
};

export const validateChatRequest = ({ question, privacyConfirmed }) => {
  if (typeof question !== "string" || !question.trim()) {
    return { valid: false, message: "Enter a question to continue." };
  }
  if (question.trim().length > MAX_CHAT_QUESTION_LENGTH) {
    return {
      valid: false,
      message: `Keep questions under ${MAX_CHAT_QUESTION_LENGTH} characters.`,
    };
  }
  if (privacyConfirmed !== true) {
    return {
      valid: false,
      message: "Confirm that your question contains no patient-identifying or private health information.",
    };
  }
  if (hasSpecificPatientContext(question)) {
    return {
      valid: false,
      message: "This assistant only handles general questions and cannot process patient-specific or personal health details.",
    };
  }

  const intent = classifyHospitalQuestion(question);
  if (intent) {
    return { valid: true, question: question.trim(), intent };
  }
  if (isPatientListRequest(question)) {
    return {
      valid: true,
      question: question.trim(),
      intent: "hospital_patient_list",
    };
  }
  if (patientSpecificContext.some((pattern) => pattern.test(question))) {
    return {
      valid: false,
      message: "This assistant only handles general questions and cannot process patient-specific or personal health details.",
    };
  }

  return { valid: true, question: question.trim() };
};
