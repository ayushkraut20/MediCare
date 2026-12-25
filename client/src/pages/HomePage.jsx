import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useTranslation from "../hooks/useTranslation";

const HomePage = () => {
  const { user } = useAuth();
  const { t } = useTranslation("home");
  const firstName = user?.name?.split(" ")[0];

  const domains = [
    {
      title: t("searchPatients"),
      description: t("patientsOverview"),
      icon: "bi-people",
      to: "/patients",
      action: t("openPatients"),
      secondaryTo: "/patients/add",
      secondaryAction: t("addPatient"),
    },
    {
      title: t("doctors"),
      description: t("manageDoctors"),
      icon: "bi-heart-pulse",
      to: "/doctors",
      action: t("openDoctors"),
    },
    {
      title: t("wardsAndBeds"),
      description: t("manageWards"),
      icon: "bi-hospital",
      to: "/wards",
      action: t("openWards"),
    },
    {
      title: t("pharmacy"),
      description: t("pharmacyDescription"),
      icon: "bi-capsule",
      to: "/pharmacy",
      action: t("openPharmacy"),
    },
    {
      title: t("aiAssistant"),
      description: t("assistantDescription"),
      icon: "bi-stars",
      to: "/assistant",
      action: t("openAssistant"),
    },
  ];

  return (
    <div className="home-page">
      <section className="home-welcome">
        <div>
          <span className="page-eyebrow"><i className="bi bi-heart-pulse-fill"></i>{t("workspaceLabel")}</span>
          <h1>{t("welcome", { name: firstName || "" })}</h1>
          <p>{t("homeIntro")}</p>
        </div>
        <div className="home-welcome-mark" aria-hidden="true">
          <i className="bi bi-hospital"></i>
        </div>
      </section>

      <div className="home-section-heading">
        <div>
          <h2>{t("hospitalServices")}</h2>
          <p>{t("chooseService")}</p>
        </div>
        <span className="home-domain-count">{domains.length} {t("servicesLabel")}</span>
      </div>

      <section className="home-domain-grid" aria-label={t("hospitalServices")}>
        {domains.map((domain) => (
          <article className="home-domain-card" key={domain.to}>
            <Link to={domain.to} className="home-domain-main">
              <span className="home-domain-icon"><i className={`bi ${domain.icon}`}></i></span>
              <span className="home-domain-arrow"><i className="bi bi-arrow-up-right"></i></span>
              <h3>{domain.title}</h3>
              <p>{domain.description}</p>
              <span className="home-domain-action">{domain.action}<i className="bi bi-arrow-right"></i></span>
            </Link>
            {domain.secondaryTo && (
              <Link to={domain.secondaryTo} className="home-domain-secondary">
                <i className="bi bi-person-plus"></i>{domain.secondaryAction}
              </Link>
            )}
          </article>
        ))}
      </section>
    </div>
  );
};

export default HomePage;
