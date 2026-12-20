import { useContext } from "react";
import PageCustomizationContext from "../../context/PageCustomizationContext";
import useTranslation from "../../hooks/useTranslation";

const PageCustomizationButton = () => {
  const openCustomization = useContext(PageCustomizationContext);
  const { t } = useTranslation("common");

  return (
    <button
      type="button"
      className="btn btn-outline-brand page-customize-button"
      onClick={openCustomization}
    >
      <i className="bi bi-sliders me-2"></i>{t("customizeFields")}
    </button>
  );
};

export default PageCustomizationButton;
