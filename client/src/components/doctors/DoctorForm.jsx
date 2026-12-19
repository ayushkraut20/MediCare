import { useFormik } from "formik";
import * as Yup from "yup";
import InputField from "../common/InputField";
import { onlyAlphabets, onlyNumbers } from "../../utils/inputFilters";
import useTranslation from "../../hooks/useTranslation";
import { useFieldConfig } from "../../context/FieldConfigContext";
import useConfiguredForm from "../../hooks/useConfiguredForm";

const empty = {
  drName: "",
  drSurname: "",
  drMobile: "",
  drEmail: "",
};

const DoctorForm = ({ initialData, onSubmit, loading, submitText }) => {
  const { t } = useTranslation("doctors");
  const { getDefaultValue } = useFieldConfig();
  const defaults = Object.fromEntries(
    Object.keys(empty).map((name) => [name, getDefaultValue("doctorProfile", name, empty[name])])
  );
  const formik = useFormik({
    initialValues: { ...defaults, ...initialData },
    enableReinitialize: true,
    validateOnChange: false,
    validateOnBlur: false,
    validationSchema: Yup.object({
      drName: Yup.string().trim().required(t("firstNameRequired")),
      drSurname: Yup.string().trim().required(t("surnameRequired")),
      drMobile: Yup.string()
        .matches(/^\d{10}$/, t("mobileDigits"))
        .required(t("mobileDigits")),
      drEmail: Yup.string()
        .matches(/^\S+@\S+\.\S+$/, t("emailInvalid"))
        .required(t("emailInvalid")),
    }),
    onSubmit: async (values) => {
      await onSubmit(values);
    },
  });
  const { isVisible: show } = useConfiguredForm("doctorProfile", formik, !initialData);

  return (
    <form onSubmit={formik.handleSubmit} noValidate>
      <div className="row g-3">
        {show("drName") && <InputField
          column={6}
          label={t("firstName")}
          name="drName"
          value={formik.values.drName}
          onChange={(event) => formik.setFieldValue("drName", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drName}
          touched={formik.touched.drName}
          required
        />}
        {show("drSurname") && <InputField
          column={6}
          label={t("surname")}
          name="drSurname"
          value={formik.values.drSurname}
          onChange={(event) => formik.setFieldValue("drSurname", onlyAlphabets(event.target.value))}
          onBlur={formik.handleBlur}
          error={formik.errors.drSurname}
          touched={formik.touched.drSurname}
          required
        />}
        {show("drMobile") && <InputField
          column={6}
          label={t("mobile")}
          name="drMobile"
          inputMode="numeric"
          maxLength={10}
          value={formik.values.drMobile}
          onChange={(event) => formik.setFieldValue("drMobile", onlyNumbers(event.target.value).slice(0, 10))}
          onBlur={formik.handleBlur}
          error={formik.errors.drMobile}
          touched={formik.touched.drMobile}
          required
        />}
        {show("drEmail") && <InputField
          column={6}
          label={t("email")}
          name="drEmail"
          type="email"
          value={formik.values.drEmail}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.errors.drEmail}
          touched={formik.touched.drEmail}
          required
        />}
      </div>
      <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
        <button className="btn btn-brand" disabled={loading || formik.isSubmitting}>
          {loading ? t("createSaving") : submitText}
        </button>
      </div>
    </form>
  );
}

export default DoctorForm;
