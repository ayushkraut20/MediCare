import { useState } from "react";
import { Link } from "react-router-dom";
import PatientSearchForm from "../components/patients/PatientSearchForm";
import PatientList from "../components/patients/PatientList";
import Pagination from "../components/common/Pagination";
import PageCustomizationButton from "../components/common/PageCustomizationButton";
import usePatientApi from "../hooks/usePatientApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const LIMIT = 10;

const PatientSearchPage = () => {
  const [patients, setPatients] = useState([]);
  const [searched, setSearched] = useState(false);
  const [lastValues, setLastValues] = useState({}); // last search filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const {
    searchPatients,
    searchingPatients: loading,
    searchError,
    clearSearchError,
  } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();

  const fetchPatients = async (values, pageNo = 1) => {
    try {
      const filters = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
      const result = await searchPatients({ ...filters, page: pageNo, limit: LIMIT });
      setPatients(result.patients);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setPage(result.page);
      setLastValues(values);
      setSearched(true);
      showSnackbar(t("patientSearchResultsReady"));
    } catch {
      setPatients([]);
      setSearched(true);
    }
  };

  // Search button: nehmi page 1 pasun
  const handleSearch = (values) => fetchPatients(values, 1);

  // Page change: same filters, vegla page
  const handlePageChange = (p) => {
    fetchPatients(lastValues, p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClear = () => {
    setPatients([]);
    setSearched(false);
    setLastValues({});
    setPage(1);
    setTotal(0);
    setTotalPages(1);
    clearSearchError();
  };

  return (
    <div className="patient-search-page">
      <section className="patient-page-heading">
        <div>
          <span className="page-eyebrow"><i className="bi bi-people-fill"></i>{t("patientWorkspaceLabel")}</span>
          <h1>{t("searchPageTitle")}</h1>
          <p>{t("searchPageDescription")}</p>
        </div>
        <div className="page-heading-actions">
          <PageCustomizationButton />
          <Link to="/patients/add" className="btn btn-brand patient-add-button">
            <i className="bi bi-person-plus me-2"></i>{t("searchAddPatient")}
          </Link>
        </div>
      </section>

      <section className="patient-search-card">
        <div className="patient-search-card-heading">
          <span className="patient-search-card-icon"><i className="bi bi-search"></i></span>
          <div>
            <h2>{t("searchPanelTitle")}</h2>
            <p>{t("searchPanelDescription")}</p>
          </div>
        </div>
        <div className="patient-search-form">
          <PatientSearchForm onSearch={handleSearch} onClear={handleClear} />
        </div>
      </section>

      {searchError && <div className="alert alert-danger" role="alert">{searchError}</div>}

      {loading && (
        <div className="patient-search-loading" role="status" aria-live="polite">
          <span className="spinner-border" aria-hidden="true"></span>
          <span>{t("searchLoading")}</span>
        </div>
      )}

      {searched && !loading && (
        <section className="patient-search-results fade-in">
          <div className="patient-results-heading">
            <div>
              <span className="page-eyebrow"><i className="bi bi-clipboard2-check"></i>{t("searchResultsLabel")}</span>
              <h2>{t("searchResultsHeading")}</h2>
            </div>
            <span className="patient-results-count">{t("searchResultsCount", { count: total })}</span>
          </div>
          <div className="patient-results-table">
            <PatientList patients={patients} />
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={LIMIT}
            onPageChange={handlePageChange}
          />
        </section>
      )}

      {!searched && !loading && (
        <section className="patient-search-empty">
          <span className="patient-empty-icon"><i className="bi bi-person-lines-fill"></i></span>
          <div>
            <h2>{t("searchEmptyTitle")}</h2>
            <p>{t("searchEmptyDescription")}</p>
          </div>
        </section>
      )}
    </div>
  );
}

export default PatientSearchPage;
