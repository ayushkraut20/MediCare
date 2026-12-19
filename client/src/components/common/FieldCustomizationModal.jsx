import { useEffect } from "react";
import { FORM_FIELDS } from "../../config/fieldConfig";
import { useFieldConfig } from "../../context/FieldConfigContext";
import useTranslation from "../../hooks/useTranslation";

const FieldCustomizationModal = ({ formKeys, onClose }) => {
  const { config, isVisible, toggle, setDefault, resetForm } = useFieldConfig();
  const { t } = useTranslation("customize");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="field-customize-layer">
      <button
        className="field-customize-backdrop"
        type="button"
        aria-label={t("popupClose")}
        onClick={onClose}
      />
      <section
        className="field-customize-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="field-customize-title"
      >
        <header className="field-customize-header">
          <div className="field-customize-title-group">
            <span className="field-customize-icon"><i className="bi bi-sliders"></i></span>
            <div>
              <span className="field-customize-eyebrow">{t("popupEyebrow")}</span>
              <h2 id="field-customize-title">{t("popupTitle")}</h2>
              <p>{t("popupDescription")}</p>
            </div>
          </div>
          <button type="button" className="field-customize-close" onClick={onClose} aria-label={t("popupClose")}>
            <i className="bi bi-x-lg"></i>
          </button>
        </header>

        <div className="field-customize-content">
          {formKeys.map((formKey) => {
            const form = FORM_FIELDS[formKey];
            const visible = form.fields.filter((field) => isVisible(formKey, field.name));
            const hidden = form.fields.filter((field) => !isVisible(formKey, field.name));

            return (
              <section className="field-customize-section" key={formKey}>
                <div className="field-customize-section-heading">
                  <span className="field-customize-section-icon"><i className={`bi ${form.icon}`}></i></span>
                  <div>
                    <h3>{t(form.titleKey)}</h3>
                    <p>{t(form.descriptionKey)}</p>
                  </div>
                  <button
                    className="field-customize-reset"
                    type="button"
                    onClick={() => resetForm(formKey)}
                  >
                    <i className="bi bi-arrow-counterclockwise"></i>{t("popupReset")}
                  </button>
                </div>

                <div className="field-customize-group">
                  <h4>{t("popupVisibleFields")} <span>{visible.length}</span></h4>
                  {visible.length > 0 ? visible.map((field) => (
                    <div className="field-customize-row" key={field.name}>
                      <div className="field-customize-row-title">
                        <span className="field-customize-check"><i className="bi bi-check2"></i></span>
                        <span>{t(field.labelKey)}</span>
                        {field.locked && <span className="field-customize-required">{t("formRequired")}</span>}
                      </div>
                      <div className="field-customize-row-actions">
                        <DefaultValueControl
                          field={field}
                          value={config.defaults[formKey]?.[field.name] ?? field.defaultValue ?? ""}
                          onChange={(value) => setDefault(formKey, field.name, value)}
                          translate={t}
                        />
                        <button
                          type="button"
                          className="field-customize-remove"
                          onClick={() => toggle(formKey, field.name)}
                          disabled={field.locked}
                          aria-label={t("popupRemoveField", { name: t(field.labelKey) })}
                          title={field.locked ? t("formRequired") : t("popupRemove")}
                        >
                          <i className={field.locked ? "bi bi-lock-fill" : "bi bi-x-lg"}></i>
                        </button>
                      </div>
                    </div>
                  )) : <p className="field-customize-empty">{t("popupNoVisibleFields")}</p>}
                </div>

                {hidden.length > 0 && (
                  <div className="field-customize-group field-customize-hidden-group">
                    <h4>{t("popupHiddenFields")} <span>{hidden.length}</span></h4>
                    <div className="field-customize-hidden-list">
                      {hidden.map((field) => (
                        <button
                          className="field-customize-hidden-chip"
                          type="button"
                          key={field.name}
                          onClick={() => toggle(formKey, field.name)}
                        >
                          <i className="bi bi-plus-circle"></i>{t(field.labelKey)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          {formKeys.length === 0 && <p className="field-customize-empty">{t("popupNoFields")}</p>}
        </div>

        <footer className="field-customize-footer">
          <span><i className="bi bi-info-circle"></i>{t("popupDefaultNote")}</span>
          <button type="button" className="btn btn-brand" onClick={onClose}>{t("popupDone")}</button>
        </footer>
      </section>
    </div>
  );
};

const DefaultValueControl = ({ field, value, onChange, translate }) => {
  if (field.type === "select") {
    return (
      <select
        className="field-customize-default"
        aria-label={translate("popupDefaultValue", { name: translate(field.labelKey) })}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{translate("popupNoDefault")}</option>
        {field.options.map((option) => (
          <option value={option.value} key={option.value}>{translate(option.labelKey)}</option>
        ))}
      </select>
    );
  }

  return (
    <input
      className="field-customize-default"
      type={field.type}
      aria-label={translate("popupDefaultValue", { name: translate(field.labelKey) })}
      min={field.min}
      max={field.max}
      step={field.step}
      placeholder={translate("popupNoDefault")}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

export default FieldCustomizationModal;
