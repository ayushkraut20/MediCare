import { useCallback, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useTranslation from "../../hooks/useTranslation";
import { getCustomizableForms } from "../../utils/customizableForms";
import FieldCustomizationModal from "./FieldCustomizationModal";

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [customizationOpen, setCustomizationOpen] = useState(false);
    const { t: tCommon } = useTranslation("common");
    const { t: tHome } = useTranslation("home");

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const initials = (user?.name || tCommon("userInitialFallback"))
        .split(" ")
        .map((word) => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const domains = [
        { to: "/patients", label: tHome("searchPatients"), icon: "bi-people" },
        { to: "/doctors", label: tHome("doctors"), icon: "bi-heart-pulse" },
        { to: "/wards", label: tHome("wardsAndBeds"), icon: "bi-hospital" },
        { to: "/pharmacy", label: tHome("pharmacy"), icon: "bi-capsule" },
    ];

    const closeSidebar = () => setSidebarOpen(false);
    const closeCustomization = useCallback(() => setCustomizationOpen(false), []);
    const customizableForms = getCustomizableForms(location.pathname);

    return (
        <div className="app-layout">
            <header className="app-header">
                <div className="app-header-inner">
                    <div className="app-header-brand-group">
                        <button
                            className="app-menu-toggle"
                            type="button"
                            aria-label={tCommon("toggleNavigation")}
                            aria-expanded={sidebarOpen}
                            aria-controls="app-sidebar"
                            onClick={() => setSidebarOpen((open) => !open)}
                        >
                            <i className="bi bi-list"></i>
                        </button>
                        <Link className="app-brand" to="/">
                            <span className="brand-icon"><i className="bi bi-heart-pulse-fill"></i></span>
                            <span>MediCare HMS</span>
                        </Link>
                    </div>

                    <div className="app-header-actions">
                        <button
                            type="button"
                            className="app-customize-trigger"
                            onClick={() => setCustomizationOpen(true)}
                        >
                            <i className="bi bi-sliders"></i>
                            <span>{tCommon("customizeFields")}</span>
                        </button>
                        <NavLink
                            className={({ isActive }) => `app-home-link${isActive ? " active" : ""}`}
                            to="/"
                            end
                            onClick={closeSidebar}
                        >
                            <i className="bi bi-house-door"></i>
                            <span>Home</span>
                        </NavLink>

                        <div className="dropdown">
                            <button
                                className="app-user-button dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <span className="user-avatar">{initials}</span>
                                <span className="app-user-copy">
                                    <strong>{user?.name}</strong>
                                    <small>{user?.email}</small>
                                </span>
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end user-menu shadow">
                                <li className="px-3 py-2 d-flex align-items-center gap-2">
                                    <span className="user-avatar lg">{initials}</span>
                                    <div>
                                        <div className="fw-semibold">{user?.name}</div>
                                        <small className="text-muted">{user?.email}</small>
                                    </div>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <Link className="dropdown-item" to="/customize">
                                        <i className="bi bi-sliders me-2"></i>{tCommon("customizeFields")}
                                    </Link>
                                </li>
                                <li>
                                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                                        <i className="bi bi-box-arrow-right me-2"></i>{tCommon("logout")}
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </header>

            <div className="app-workspace">
                {sidebarOpen && (
                    <button
                        type="button"
                        className="app-sidebar-backdrop"
                        aria-label={tCommon("close")}
                        onClick={closeSidebar}
                    />
                )}
                <aside id="app-sidebar" className={`app-sidebar${sidebarOpen ? " is-open" : ""}`}>
                    <div className="app-sidebar-heading">HOSPITAL SERVICES</div>
                    <nav className="app-sidebar-nav" aria-label="Hospital domains">
                        {domains.map((domain) => (
                            <NavLink
                                key={domain.to}
                                to={domain.to}
                                className={({ isActive }) => `app-sidebar-link${isActive ? " active" : ""}`}
                                onClick={closeSidebar}
                            >
                                <i className={`bi ${domain.icon}`}></i>
                                <span>{domain.label}</span>
                                <i className="bi bi-chevron-right app-sidebar-chevron"></i>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="app-sidebar-bottom">
                        <NavLink
                            to="/customize"
                            className={({ isActive }) => `app-sidebar-link${isActive ? " active" : ""}`}
                            onClick={closeSidebar}
                        >
                            <i className="bi bi-sliders"></i>
                            <span>{tCommon("customizeFields")}</span>
                        </NavLink>
                        <div className="app-sidebar-note">
                            <i className="bi bi-heart-pulse-fill"></i>
                            <span>Care, organized.</span>
                        </div>
                    </div>
                </aside>

                <main className="app-main">
                    <div className="app-page-container fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
            {customizationOpen && (
                <FieldCustomizationModal
                    formKeys={customizableForms}
                    onClose={closeCustomization}
                />
            )}
        </div>
    );
};

export default Layout;
