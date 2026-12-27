export const MAX_CHAT_QUESTION_LENGTH = 1200;
export const MAX_CHAT_PATIENT_RESULTS = 10;

export const isOpenAIConfigured = (env = process.env) => {
  const apiKey = typeof env.OPENAI_API_KEY === "string" ? env.OPENAI_API_KEY.trim() : "";
  return Boolean(apiKey) && !/^replace(?:_|-)?with/i.test(apiKey);
};

const hospitalPatientCountQuestionPatterns = [
  /^how many(?: current| total| registered)? patients?(?: (?:are )?(?:there )?(?:currently )?(?:in|at) (?:this |the |our )?hospital| do we have)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?(?:patient|patients) (?:count|number)(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?number of patients?(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:(?:in|at) (?:my|our|the) hospital |(?:(?:my|our|mazya|majhya|amchya|aplya) hospital) (?:madhe|madhye) |hospital (?:madhe|madhye) )?kiti patients? (?:aahet|ahet|ahe)$/i,
  /^how many patients? (?:aahet|ahet)(?: (?:in|at) (?:my|our|the) hospital)?$/i,
  /^हॉस्पिटलमध्ये किती पेशंट आहेत$/,
  /^हॉस्पिटलमध्ये किती रुग्ण आहेत$/,
  /^रुग्णालयात किती रुग्ण आहेत$/,
];

const hospitalDoctorCountQuestionPatterns = [
  /^how many(?: current| total| registered)? doctors?(?: (?:are )?(?:there )?(?:currently )?(?:in|at) (?:this |the |our )?hospital| do we have)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?(?:doctor|doctors) (?:count|number)(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:what is|what's) (?:the )?(?:current |total )?number of doctors?(?: (?:in|at) (?:this |the |our )?hospital)?$/i,
  /^(?:(?:in|at) (?:my|our|the) hospital |(?:(?:my|our|mazya|majhya|amchya|aplya) hospital) (?:madhe|madhye) |hospital (?:madhe|madhye) )?kiti doctors? (?:aahet|ahet|ahe)$/i,
  /^हॉस्पिटलमध्ये किती डॉक्टर आहेत$/,
  /^रुग्णालयात किती डॉक्टर आहेत$/,
];

const hospitalWardAvailabilityQuestionPatterns = [
  /^(?:which|what) wards? (?:is|are) (?:empty|available|vacant)(?: in (?:this |the |our )?hospital)?$/i,
  /^(?:which|what) wards? have (?:any )?(?:empty|available|vacant) beds?(?: in (?:this |the |our )?hospital)?$/i,
  /^(?:are there|is there) (?:any )?(?:empty|available|vacant) beds?(?: in (?:this |the |our )?hospital)?$/i,
  /^how many (?:empty|available|vacant) beds?(?: are there)?(?: in (?:this |the |our )?hospital)?$/i,
  /^(?:(?:in|at) (?:my|our|the) hospital |(?:my|our) hospital )?(?:konta|konata|kontya) wards? (?:khali|rikama|rikami|available) (?:aahe|ahe|aahet|ahet)(?: ka)?$/i,
  /^(?:(?:in|at) (?:my|our|the) hospital )?wards? madhe beds? available (?:aahet|ahet)(?: ka)?$/i,
  /^कुठला वार्ड खाली आहे$/,
  /^कोणता वार्ड खाली आहे$/,
  /^कोणता वॉर्ड खाली आहे$/,
  /^कोणत्या वार्डमध्ये बेड उपलब्ध आहेत$/,
  /^कोणत्या वॉर्डमध्ये बेड उपलब्ध आहेत$/,
  /^किती बेड रिकामे आहेत$/,
];

const patientSpecificContext = [
  /\bpatient\b/i,
  /\bmedical record\b|\bpatient chart\b/i,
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

const isHospitalPatientCountQuestion = (question) => {
  const normalizedQuestion = question
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[?.!]+$/, "");
  return hospitalPatientCountQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion));
};

const classifyHospitalQuestion = (question) => {
  const normalizedQuestion = question
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[?.!]+$/, "");

  if (isHospitalPatientCountQuestion(normalizedQuestion)) return "hospital_patient_count";
  if (hospitalDoctorCountQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_doctor_count";
  }
  if (hospitalWardAvailabilityQuestionPatterns.some((pattern) => pattern.test(normalizedQuestion))) {
    return "hospital_ward_availability";
  }
  return null;
};

const isPatientListRequest = (question) =>
  /\bpat?ients?\s+(?:list|records?)\b/i.test(question) ||
  /\b(?:list|show|give|display|provide|fetch|retrieve)\b.{0,40}\bpat?ients?\b/i.test(question) ||
  /\bpat?ients?\b.{0,40}\b(?:list|records?)\b/i.test(question) ||
  /\b(?:patients?|rugna)\s+(?:chi\s+)?(?:list|yadi)\b/i.test(question) ||
  /रुग्ण.{0,20}(?:यादी|लिस्ट)/i.test(question);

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
  const intent = classifyHospitalQuestion(question);
  if (intent) {
    return { valid: true, question: question.trim(), intent };
  }
  if (isPatientListRequest(question)) {
    return { valid: true, question: question.trim(), intent: "hospital_patient_list" };
  }
  if (patientSpecificContext.some((pattern) => pattern.test(question))) {
    return {
      valid: false,
      message: "This assistant only handles general questions and cannot process patient-specific or personal health details.",
    };
  }

  return { valid: true, question: question.trim() };
};
