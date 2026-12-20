import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import PageCustomizationButton from "../components/common/PageCustomizationButton";
import useDoctorApi from "../hooks/useDoctorApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const EditDoctorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation("doctors");
  const { showSnackbar } = useSnackbar();
  const [doctor, setDoctor] = useState(null);
  const {
    getDoctorById,
    updateDoctor,
    loadingDoctor,
    doctorError,
    updatingDoctor,
    updateError,
  } = useDoctorApi();

  useEffect(() => {
    const loadDoctor = async () => {
      try {
        setDoctor(await getDoctorById(id));
      } catch {
        // The API hook stores the request error for display.
      }
    };

    loadDoctor();
  }, [getDoctorById, id]);

  const handleSubmit = async (data) => {
    try {
      await updateDoctor(id, data);
      showSnackbar(t("doctorUpdated"));
      navigate("/doctors");
    } catch {
      // The API hook stores the request error for display.
    }
  };

  return (
    <div className="clinical-page">
      <section className="patient-page-heading">
        <div>
          <span className="page-eyebrow"><i className="bi bi-pencil-square"></i>{t("editWorkspaceLabel")}</span>
          <h1>{t("editTitle")}</h1>
          <p>{t("editDescription")}</p>
        </div>
        <div className="page-heading-actions">
          <PageCustomizationButton />
          <BackButton to="/doctors">{t("createBack")}</BackButton>
        </div>
      </section>

      <section className="patient-search-card">
        <div className="patient-search-card-heading">
          <span className="patient-search-card-icon"><i className="bi bi-person-vcard"></i></span>
          <div>
            <h2>{t("editFormTitle")}</h2>
            <p>{t("editFormDescription")}</p>
          </div>
        </div>
        <div className="patient-search-form">
          {(doctorError || updateError) && (
            <div className="alert alert-danger">{updateError || doctorError}</div>
          )}
          {loadingDoctor && <div className="spinner-border text-primary" role="status" />}
          {doctor && (
            <DoctorForm
              initialData={doctor}
              onSubmit={handleSubmit}
              loading={updatingDoctor}
              submitText={t("editSubmit")}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default EditDoctorPage;
