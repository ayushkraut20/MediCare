import { useNavigate } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import PageCustomizationButton from "../components/common/PageCustomizationButton";
import useDoctorApi from "../hooks/useDoctorApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const AddDoctorPage = () => {
  const { createDoctor, creatingDoctor, createError } = useDoctorApi();
  const { t } = useTranslation("doctors");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      await createDoctor(data);
      showSnackbar(t("doctorAdded"));
      navigate("/doctors");
    } catch {
      // The API hook stores the request error for display.
    }
  };

  return (
    <div className="clinical-page">
      <section className="patient-page-heading">
        <div>
          <span className="page-eyebrow"><i className="bi bi-person-plus"></i>{t("createWorkspaceLabel")}</span>
          <h1>{t("createTitle")}</h1>
          <p>{t("createDescription")}</p>
        </div>
        <div className="page-heading-actions">
          <PageCustomizationButton />
          <BackButton to="/doctors">{t("createBack")}</BackButton>
        </div>
      </section>

      <section className="patient-search-card">
        <div className="patient-search-card-heading">
          <span className="patient-search-card-icon"><i className="bi bi-clipboard2-plus"></i></span>
          <div>
            <h2>{t("createFormTitle")}</h2>
            <p>{t("createFormDescription")}</p>
          </div>
        </div>
        <div className="patient-search-form">
          {createError && <div className="alert alert-danger">{createError}</div>}
          <DoctorForm onSubmit={handleSubmit} loading={creatingDoctor} submitText={t("createSubmit")} />
        </div>
      </section>
    </div>
  );
}

export default AddDoctorPage;
