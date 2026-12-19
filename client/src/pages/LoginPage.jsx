import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import InputField from "../components/common/InputField";
import { useAuth } from "../context/AuthContext";
import useAuthApi from "../hooks/useAuthApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const LoginPage = () => {
  const { user, login } = useAuth();
  const { login: loginRequest, loginError } = useAuthApi();
  const { t } = useTranslation("auth");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);

  const from = location.state?.from?.pathname || "/";
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().trim().email(t("loginEmailInvalid")).required(t("loginEmailRequired")),
      password: Yup.string().required(t("loginPasswordRequired")),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const userData = await loginRequest(values);
        login(userData);
        showSnackbar(t("loginSuccess"));
        navigate(from, { replace: true });
      } catch {
        // The API hook stores the request error for display.
      } finally {
        setSubmitting(false);
      }
    },
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <div className="auth-wrapper login-wrapper">
      <main className="login-shell fade-in">
        <section className="login-showcase" aria-label="MediCare healthcare management">
          <div className="login-brand">
            <span className="login-brand-icon"><i className="bi bi-heart-pulse-fill"></i></span>
            <span className="login-brand-name">MediCare<small>HEALTHCARE MANAGEMENT</small></span>
          </div>

          <div className="login-showcase-content">
            <div className="login-eyebrow"><i className="bi bi-stars"></i> Care, connected</div>
            <h1>Better care begins with a better connection.</h1>
            <p className="login-showcase-description">
              A clear, calm workspace for the people who make a difference in every patient’s day.
            </p>

            <div className="login-feature-list">
              <div className="login-feature">
                <span className="login-feature-icon"><i className="bi bi-people-fill"></i></span>
                <span><strong>Your team, together</strong><small>Keep everyday care organized.</small></span>
              </div>
              <div className="login-feature">
                <span className="login-feature-icon"><i className="bi bi-heart-pulse-fill"></i></span>
                <span><strong>Patient-first tools</strong><small>Spend more time focused on care.</small></span>
              </div>
            </div>

            <div className="login-care-card" aria-hidden="true">
              <div className="login-care-card-heading">
                <span className="login-care-symbol"><i className="bi bi-activity"></i></span>
                <span><small>YOUR CARE WORKSPACE</small><strong>Every detail, with care.</strong></span>
                <i className="bi bi-plus-circle-fill login-care-plus"></i>
              </div>
              <div className="login-heartbeat"><span></span></div>
              <div className="login-care-caption">
                <span>Thoughtful care starts here</span>
                <i className="bi bi-arrow-up-right"></i>
              </div>
            </div>
          </div>

          <div className="login-showcase-footer">
            <span><i className="bi bi-shield-lock-fill"></i> Private access for your care team</span>
            <span className="login-footer-dot"></span>
            <span>MediCare HMS</span>
          </div>
        </section>

        <section className="login-panel">
          <div className="login-panel-content">
            <div className="login-mobile-brand">
              <span className="login-brand-icon"><i className="bi bi-heart-pulse-fill"></i></span>
              <span className="login-brand-name">MediCare<small>HEALTHCARE MANAGEMENT</small></span>
            </div>

            <div className="login-heading">
              <span className="login-heading-icon"><i className="bi bi-person-lock"></i></span>
              <span className="login-heading-kicker">WELCOME TO YOUR WORKSPACE</span>
              <h2>{t("loginWelcome")}</h2>
              <p>{t("loginSubtitle")}</p>
            </div>

            {loginError && (
              <div className="alert alert-danger login-error py-2" role="alert">
                <i className="bi bi-exclamation-circle-fill me-2"></i>{loginError}
              </div>
            )}

            <form onSubmit={formik.handleSubmit} noValidate>
              <div className="login-field">
                <i className="bi bi-envelope login-field-icon" aria-hidden="true"></i>
                <InputField
                  label={t("loginEmailAddress")}
                  name="email"
                  type="email"
                  placeholder={t("loginEmailPlaceholder")}
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.errors.email}
                  touched={formik.touched.email}
                  required
                  inputClassName="login-input"
                  autoComplete="email"
                />
              </div>

              <div className="login-field login-password-field">
                <i className="bi bi-key login-field-icon" aria-hidden="true"></i>
                <InputField
                  label={t("loginPassword")}
                  name="password"
                  type={show ? "text" : "password"}
                  placeholder={t("loginPasswordPlaceholder")}
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.errors.password}
                  touched={formik.touched.password}
                  required
                  inputClassName="login-input"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="btn btn-sm position-absolute eye-btn login-eye-btn"
                  onClick={() => setShow(!show)}
                  tabIndex={-1}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  <i className={`bi ${show ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>

              <div className="login-form-options">
                <span><i className="bi bi-lock-fill"></i> Secure sign-in</span>
                <Link to="/forgot-password" className="small">{t("loginForgotPassword")}</Link>
              </div>

              <button type="submit" className="btn btn-brand w-100 login-submit" disabled={formik.isSubmitting}>
                {formik.isSubmitting ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span>{t("loginSubmit")}</>
                ) : (
                  <>{t("loginSubmit")}<i className="bi bi-arrow-right ms-2"></i></>
                )}
              </button>
            </form>

            <p className="login-register mb-0">
              {t("loginNoAccount")} <Link to="/register">{t("loginCreateAccount")}</Link>
            </p>

            <p className="login-panel-footer"><i className="bi bi-heart-pulse-fill"></i> Caring for the people who care for others.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LoginPage;
