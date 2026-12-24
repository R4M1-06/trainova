import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

// Same rules as the server (server/src/models/User.js and server/src/utils/password.js).
const USERNAME = /^[\p{L}\p{N}._-]{3,30}$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 12;

// Turns the server's field errors into translation keys.
function serverFieldErrors(error) {
  if (error.code === "email_not_configured") return { form: "err.emailNotConfigured" };
  const keys = {};
  if (error.status === 409) {
    if (error.fields.username) keys.username = "err.usernameTaken";
    if (error.fields.email) keys.email = "err.emailTaken";
  } else if (error.status === 400) {
    if (error.fields.username) keys.username = "err.username";
    if (error.fields.email) keys.email = "err.email";
    if (error.fields.password) keys.password = error.fields.password.includes("less common") ? "err.passwordCommon" : "err.passwordInvalid";
  }
  return Object.keys(keys).length ? keys : { form: errorKey(error) };
}

export default function Register({ onSuccess }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [pendingSlow, setPendingSlow] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [deliveryFailed, setDeliveryFailed] = useState(false);
  const [resending, setResending] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    // Errors are translation keys so they follow the language toggle.
    const err = {};
    if (!USERNAME.test(form.username.trim())) err.username = "err.username";
    if (!EMAIL.test(form.email.trim())) err.email = "err.email";
    if (form.password.length < MIN_PASSWORD) err.password = "err.passwordShort";
    if (form.confirm !== form.password) err.confirm = "err.confirm";
    setErrors(err);
    if (Object.keys(err).length) return;

    setPending(true);
    setPendingSlow(false);
    const pendingTimer = setTimeout(() => setPendingSlow(true), 5_000);
    try {
      const result = await api.register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      if (result?.user) {
        onSuccess?.(result.user);
        navigate("/", { replace: true });
      } else {
        setEmailSent(true);
      }
    } catch (error) {
      if (error.code === "email_delivery_failed") {
        setEmailSent(true);
        setDeliveryFailed(true);
        setPending(false);
        return;
      }
      setErrors(serverFieldErrors(error));
      setPending(false);
    } finally {
      clearTimeout(pendingTimer);
      setPendingSlow(false);
    }
  }

  async function resendVerification() {
    setResending(true);
    try {
      await api.resendVerification(form.email.trim());
      setEmailSent(true);
      setDeliveryFailed(false);
    } catch (error) {
      setErrors({ form: errorKey(error) });
    } finally {
      setResending(false);
    }
  }

  if (emailSent) {
    return (
      <section className="card narrow auth-card">
        <h1>{t("reg.checkEmail")}</h1>
        <p>{t(deliveryFailed ? "reg.deliveryFailed" : "reg.verifyNote", { email: form.email.trim() })}</p>
        <button className="btn" type="button" onClick={resendVerification} disabled={resending}>
          {resending ? t("reg.resending") : t("reg.resend")}
        </button>
        {errors.form && <p className="error" role="alert">{t(errors.form)}</p>}
        <p><Link to="/login">{t("reg.login")}</Link></p>
      </section>
    );
  }

  return (
    <section className="card narrow auth-card">
      <h1>{t("reg.title")}</h1>
      <p className="muted">{t("reg.note")}</p>
      <form onSubmit={submit} noValidate>
        <Field label={t("reg.username")} name="username" autoComplete="username" value={form.username} onChange={change} error={errors.username} />
        <Field label={t("reg.email")} name="email" type="email" autoComplete="email" value={form.email} onChange={change} error={errors.email} />
        <Field label={t("reg.password")} name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} error={errors.password} />
        <Field label={t("reg.confirm")} name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={change} error={errors.confirm} />
        {errors.form && <p className="error" role="alert">{t(errors.form)}</p>}
        {pendingSlow && <p className="muted" role="status">{t("reg.pendingSlow")}</p>}
        <button className="btn" disabled={pending}>{pending ? t("reg.pending") : t("reg.submit")}</button>
      </form>
      <p>{t("reg.haveAccount")} <Link to="/login">{t("reg.login")}</Link></p>
    </section>
  );
}
