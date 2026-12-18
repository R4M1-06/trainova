import { useState } from "react";
import { Link } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

// Same rules as the server (server/src/models/User.js and server/src/utils/password.js).
const USERNAME = /^[\p{L}\p{N}._-]{3,30}$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

// Turns the server's field errors into translation keys.
function serverFieldErrors(error) {
  const keys = {};
  if (error.status === 409) {
    if (error.fields.username) keys.username = "err.usernameTaken";
    if (error.fields.email) keys.email = "err.emailTaken";
  } else if (error.status === 400) {
    if (error.fields.username) keys.username = "err.username";
    if (error.fields.email) keys.email = "err.email";
    if (error.fields.password) keys.password = "err.passwordInvalid";
  }
  return Object.keys(keys).length ? keys : { form: errorKey(error) };
}

export default function Register({ onSuccess }) {
  const { t } = useLang();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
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
    try {
      // The server hashes the password, saves the user and logs them in (session cookie).
      const { user } = await api.register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      onSuccess(user);
    } catch (error) {
      setErrors(serverFieldErrors(error));
      setPending(false);
    }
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
        <button className="btn" disabled={pending}>{pending ? t("reg.pending") : t("reg.submit")}</button>
      </form>
      <p>{t("reg.haveAccount")} <Link to="/login">{t("reg.login")}</Link></p>
    </section>
  );
}
