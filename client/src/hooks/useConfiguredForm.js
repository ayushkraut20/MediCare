import { useEffect, useMemo, useRef } from "react";
import { FORM_FIELDS } from "../config/fieldConfig";
import { useFieldConfig } from "../context/FieldConfigContext";

const EMPTY_DEFAULTS = {};
const BUILT_IN_DEFAULTS = Object.fromEntries(
  Object.entries(FORM_FIELDS).map(([form, { fields }]) => [
    form,
    Object.fromEntries(fields.map((field) => [field.name, field.defaultValue ?? ""])),
  ])
);

const useConfiguredForm = (formKey, formik, enabled = true) => {
  const { config, isVisible } = useFieldConfig();
  const formDefaults = config.defaults[formKey] || EMPTY_DEFAULTS;
  const defaults = useMemo(
    () => ({ ...BUILT_IN_DEFAULTS[formKey], ...formDefaults }),
    [formDefaults, formKey]
  );
  const setFieldValue = formik.setFieldValue;
  const currentValues = useRef(formik.values);
  const previousDefaults = useRef(defaults);
  currentValues.current = formik.values;

  useEffect(() => {
    if (!enabled) return;
    for (const field of FORM_FIELDS[formKey].fields) {
      const currentValue = currentValues.current[field.name] ?? "";
      const previousValue = previousDefaults.current[field.name] ?? "";
      if (currentValue === "" || currentValue === previousValue) {
        setFieldValue(field.name, defaults[field.name] ?? "", false);
      }
    }
    previousDefaults.current = defaults;
  }, [defaults, enabled, formKey, setFieldValue]);

  return {
    isVisible: (name) => isVisible(formKey, name),
  };
};

export default useConfiguredForm;
