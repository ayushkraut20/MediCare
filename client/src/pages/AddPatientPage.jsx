import { useNavigate } from "react-router-dom";
import AddPatientForm from "../components/patients/AddPatientForm";
import BackButton from "../components/common/BackButton";
import PageCustomizationButton from "../components/common/PageCustomizationButton";
import useTranslation from "../hooks/useTranslation";

const AddPatientPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation("patients");

    return (
        <div className="clinical-page">
            <section className="patient-page-heading">
                <div>
                    <span className="page-eyebrow"><i className="bi bi-person-plus"></i>{t("addPatientWorkspaceLabel")}</span>
                    <h1>{t("searchAddPatient")}</h1>
                    <p>{t("addPatientDescription")}</p>
                </div>
                <div className="page-heading-actions">
                    <PageCustomizationButton />
                    <BackButton to="/patients">{t("detailBackToSearch")}</BackButton>
                </div>
            </section>

            <section className="patient-search-card">
                <div className="patient-search-card-heading">
                    <span className="patient-search-card-icon"><i className="bi bi-clipboard2-plus"></i></span>
                    <div>
                        <h2>{t("addPatientFormTitle")}</h2>
                        <p>{t("addPatientFormDescription")}</p>
                    </div>
                </div>
                <div className="patient-search-form">
                    <AddPatientForm
                        onSuccess={(patient) => navigate(`/patients/${patient._id}`)}
                        onCancel={() => navigate(-1)}
                    />
                </div>
            </section>
        </div>
    );
}

export default AddPatientPage;
