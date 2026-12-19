import { FORM_FIELDS } from "../config/fieldConfig";

export const getCustomizableForms = (pathname) => {
  if (pathname === "/" || pathname === "/customize") return Object.keys(FORM_FIELDS);
  if (pathname.startsWith("/customize/")) {
    const formKey = pathname.slice("/customize/".length);
    return FORM_FIELDS[formKey] ? [formKey] : [];
  }
  if (pathname === "/patients") return ["search"];
  if (pathname === "/patients/add") return ["patientCreate"];
  if (/^\/patients\/[^/]+$/.test(pathname)) return ["medication"];
  if (pathname === "/doctors") return ["doctorSearch"];
  if (pathname === "/doctors/add" || /^\/doctors\/edit\/[^/]+$/.test(pathname)) {
    return ["doctorProfile"];
  }
  if (pathname === "/wards") return ["wardCreate"];
  if (pathname === "/pharmacy") return ["pharmacySearch", "pharmacyBilling"];
  return [];
};
