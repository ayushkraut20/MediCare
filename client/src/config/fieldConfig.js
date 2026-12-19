export const FORM_FIELDS = {
  search: {
    titleKey: "formSearchTitle",
    icon: "bi-search",
    descriptionKey: "formSearchDescription",
    fields: [
      { name: "barcode", labelKey: "barcode", type: "text" },
      { name: "givenName", labelKey: "givenName", type: "text" },
      { name: "familyName", labelKey: "familyName", type: "text" },
      {
        name: "sex",
        labelKey: "sex",
        type: "select",
        options: [
          { value: "Male", labelKey: "sexMale" },
          { value: "Female", labelKey: "sexFemale" },
          { value: "Other", labelKey: "sexOther" },
        ],
      },
      { name: "birthDate", labelKey: "birthDate", type: "date" },
      { name: "mobile", labelKey: "mobile", type: "tel" },
    ],
  },
  patientCreate: {
    titleKey: "formPatientCreateTitle",
    icon: "bi-person-plus",
    descriptionKey: "formPatientCreateDescription",
    fields: [
      { name: "givenName", labelKey: "givenName", type: "text", locked: true },
      { name: "familyName", labelKey: "familyName", type: "text", locked: true },
      {
        name: "sex",
        labelKey: "sex",
        type: "select",
        locked: true,
        options: [
          { value: "Male", labelKey: "sexMale" },
          { value: "Female", labelKey: "sexFemale" },
          { value: "Other", labelKey: "sexOther" },
        ],
      },
      { name: "birthDate", labelKey: "birthDate", type: "date", locked: true },
      { name: "mobile", labelKey: "mobile", type: "tel", locked: true },
    ],
  },
  doctorSearch: {
    titleKey: "formDoctorSearchTitle",
    icon: "bi-heart-pulse",
    descriptionKey: "formDoctorSearchDescription",
    fields: [
      { name: "drName", labelKey: "firstName", type: "text" },
      { name: "drSurname", labelKey: "surname", type: "text" },
      { name: "drMobile", labelKey: "mobile", type: "tel" },
      { name: "drEmail", labelKey: "email", type: "email" },
    ],
  },
  doctorProfile: {
    titleKey: "formDoctorProfileTitle",
    icon: "bi-person-vcard",
    descriptionKey: "formDoctorProfileDescription",
    fields: [
      { name: "drName", labelKey: "firstName", type: "text", locked: true },
      { name: "drSurname", labelKey: "surname", type: "text", locked: true },
      { name: "drMobile", labelKey: "mobile", type: "tel", locked: true },
      { name: "drEmail", labelKey: "email", type: "email", locked: true },
    ],
  },
  wardCreate: {
    titleKey: "formWardTitle",
    icon: "bi-hospital",
    descriptionKey: "formWardDescription",
    fields: [
      { name: "name", labelKey: "wardName", type: "text", locked: true },
      {
        name: "wardType",
        labelKey: "wardType",
        type: "select",
        locked: true,
        defaultValue: "General",
        options: [
          { value: "General", labelKey: "wardGeneral" },
          { value: "ICU", labelKey: "wardIcu" },
          { value: "Maternity", labelKey: "wardMaternity" },
          { value: "Pediatric", labelKey: "wardPediatric" },
          { value: "Emergency", labelKey: "wardEmergency" },
          { value: "Other", labelKey: "wardOther" },
        ],
      },
      { name: "floor", labelKey: "wardFloor", type: "text", locked: true },
      { name: "bedCount", labelKey: "bedCount", type: "number", min: 1, max: 200, locked: true, defaultValue: "10" },
    ],
  },
  medication: {
    titleKey: "formMedicationTitle",
    icon: "bi-capsule",
    descriptionKey: "formMedicationDescription",
    fields: [
      { name: "medicineName", labelKey: "medicineName", type: "text", locked: true },
      { name: "dosage", labelKey: "dosageExample", type: "text", locked: true },
      {
        name: "frequency",
        labelKey: "frequency",
        type: "select",
        locked: true,
        options: [
          { value: "Once a day", labelKey: "frequencyOnce" },
          { value: "Twice a day", labelKey: "frequencyTwice" },
          { value: "Thrice a day", labelKey: "frequencyThrice" },
          { value: "Every 6 hours", labelKey: "frequencyEverySixHours" },
          { value: "As needed", labelKey: "frequencyAsNeeded" },
        ],
      },
      { name: "startDate", labelKey: "startDate", type: "date", locked: true },
      { name: "endDate", labelKey: "endDate", type: "date" },
      { name: "notes", labelKey: "notes", type: "text" },
    ],
  },
  pharmacySearch: {
    titleKey: "formPharmacySearchTitle",
    icon: "bi-capsule",
    descriptionKey: "formPharmacySearchDescription",
    fields: [
      { name: "givenName", labelKey: "givenName", type: "text" },
      { name: "familyName", labelKey: "familyName", type: "text" },
      { name: "barcode", labelKey: "barcode", type: "text" },
    ],
  },
  pharmacyBilling: {
    titleKey: "formPharmacyBillingTitle",
    icon: "bi-receipt",
    descriptionKey: "formPharmacyBillingDescription",
    fields: [
      { name: "quantity", labelKey: "recordsQuantity", type: "number", min: 1, locked: true, defaultValue: "1" },
      { name: "unitPrice", labelKey: "recordsUnitPrice", type: "number", min: 0, step: "0.01", locked: true },
    ],
  },
};

export const getDefaultConfig = () => ({
  visibility: Object.fromEntries(
    Object.entries(FORM_FIELDS).map(([form, { fields }]) => [
      form,
      Object.fromEntries(fields.map((field) => [field.name, true])),
    ])
  ),
  defaults: {},
});
