import { createContext, useContext, useState } from "react";
import { FORM_FIELDS, getDefaultConfig } from "../config/fieldConfig";

const FieldConfigContext = createContext(null);
export const useFieldConfig = () => useContext(FieldConfigContext);

const KEY = "fieldConfig";

const loadConfig = () => {
  const defaults = getDefaultConfig();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!saved) return defaults;

    const savedVisibility = saved.visibility || saved;
    for (const form of Object.keys(defaults.visibility)) {
      defaults.visibility[form] = {
        ...defaults.visibility[form],
        ...(savedVisibility[form] || {}),
      };
    }
    defaults.defaults = saved.defaults && typeof saved.defaults === "object" ? saved.defaults : {};
    return defaults;
  } catch {
    return defaults;
  }
};

export const FieldConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(loadConfig);

  const save = (next) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setConfig(next);
  };

  const isVisible = (form, name) => {
    const field = FORM_FIELDS[form]?.fields.find((item) => item.name === name);
    if (!field) return true;
    if (field.locked) return true;
    return config.visibility[form]?.[name] !== false;
  };

  const toggle = (form, name) => {
    const field = FORM_FIELDS[form]?.fields.find((item) => item.name === name);
    if (!field || field.locked) return;
    save({
      ...config,
      visibility: {
        ...config.visibility,
        [form]: { ...config.visibility[form], [name]: !isVisible(form, name) },
      },
    });
  };

  const setAll = (form, value) => {
    const fields = FORM_FIELDS[form]?.fields;
    if (!fields) return;
    const visibility = Object.fromEntries(
      fields.map((field) => [field.name, field.locked || value])
    );
    save({ ...config, visibility: { ...config.visibility, [form]: visibility } });
  };

  const setDefault = (form, name, value) => {
    if (!FORM_FIELDS[form]?.fields.some((field) => field.name === name)) return;
    const defaults = { ...config.defaults[form], [name]: value };
    if (value === "") delete defaults[name];
    save({ ...config, defaults: { ...config.defaults, [form]: defaults } });
  };

  const getDefaultValue = (form, name, fallback = "") =>
    config.defaults[form]?.[name] ?? fallback;

  const resetForm = (form) => {
    const next = getDefaultConfig();
    const visibility = {
      ...config.visibility,
      [form]: next.visibility[form],
    };
    const defaults = { ...config.defaults };
    delete defaults[form];
    save({ ...config, visibility, defaults });
  };

  const resetAll = () => save(getDefaultConfig());

  return (
    <FieldConfigContext.Provider
      value={{ config, isVisible, toggle, setAll, setDefault, getDefaultValue, resetForm, resetAll }}
    >
      {children}
    </FieldConfigContext.Provider>
  );
};
