import { useFormik } from "formik";
import DateField from "../common/DateField";
import InputField from "../common/InputField";
import PageCustomizationButton from "../common/PageCustomizationButton";
import SelectField from "../common/SelectField";
import { useFieldConfig } from "../../context/FieldConfigContext";
import { onlyNumbers, onlyAlphabets } from "../../utils/inputFilters";
import { PATIENT_SEX_OPTIONS } from "./data/patientOptions";
import useTranslation from "../../hooks/useTranslation";
import useConfiguredForm from "../../hooks/useConfiguredForm";

const initialValues = {
  barcode: "",
  givenName: "",
  familyName: "",
  sex: "",
  birthDate: "",
  mobile: "",
};

const PatientSearchForm = ({ onSearch, onClear }) => {
  const { getDefaultValue, isVisible } = useFieldConfig();
  const { t } = useTranslation("patients");
  const defaultValues = Object.fromEntries(
    Object.keys(initialValues).map((name) => [name, getDefaultValue("search", name, initialValues[name])])
  );
  const formik = useFormik({
    initialValues: defaultValues,
    onSubmit: (values) => onSearch(
      Object.fromEntries(Object.entries(values).filter(([name]) => isVisible("search", name)))
    ),
  });
  const { isVisible: show } = useConfiguredForm("search", formik);

  const noFields = Object.keys(initialValues).every((name) => !show(name));

  return (
    <form onSubmit={formik.handleSubmit}>
      {noFields && (
        <div className="alert alert-warning py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span>{t("searchHiddenFieldsBefore")} {t("searchHiddenFieldsAfter")}</span>
          <PageCustomizationButton />
        </div>
      )}

      <div className="row g-3">
        {show("barcode") && (
          <InputField
            column={6}
            label={t("barcode")}
            name="barcode"
            type="text"
            inputMode="numeric"
            value={formik.values.barcode}
            onChange={(event) => formik.setFieldValue("barcode", onlyNumbers(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.barcode}
            touched={formik.touched.barcode}
          />
        )}
        {show("givenName") && (
          <InputField
            column={6}
            label={t("givenName")}
            name="givenName"
            type="text"
            value={formik.values.givenName}
            onChange={(event) => formik.setFieldValue("givenName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.givenName}
            touched={formik.touched.givenName}
          />
        )}
        {show("familyName") && (
          <InputField
            column={6}
            label={t("familyName")}
            name="familyName"
            type="text"
            value={formik.values.familyName}
            onChange={(event) => formik.setFieldValue("familyName", onlyAlphabets(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.familyName}
            touched={formik.touched.familyName}
          />
        )}
        {show("sex") && (
          <SelectField
            column={6}
            label={t("sex")}
            name="sex"
            value={formik.values.sex}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.sex}
            touched={formik.touched.sex}
            options={PATIENT_SEX_OPTIONS.map((sex) => ({
              value: sex,
              label: t(`sex${sex}`),
            }))}
          />
        )}
        {show("birthDate") && (
          <DateField
            column={6}
            label={t("birthDate")}
            name="birthDate"
            value={formik.values.birthDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.errors.birthDate}
            touched={formik.touched.birthDate}
          />
        )}
        {show("mobile") && (
          <InputField
            column={6}
            label={t("mobile")}
            name="mobile"
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={formik.values.mobile}
            onChange={(event) => formik.setFieldValue("mobile", onlyNumbers(event.target.value))}
            onBlur={formik.handleBlur}
            error={formik.errors.mobile}
            touched={formik.touched.mobile}
          />
        )}
      </div>

      <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
        <button type="submit" className="btn btn-brand">
          <i className="bi bi-search me-1"></i>{t("searchSubmit")}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => {
            formik.resetForm();
            onClear();
          }}
        >
          {t("searchClear")}
        </button>
      </div>
    </form>
  );
}

export default PatientSearchForm;
