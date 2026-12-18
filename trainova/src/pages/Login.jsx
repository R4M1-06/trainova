import { useState } from "react";
import { Link } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function Login({ onSuccess }) {
  const { t } = useLang();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    // Errors are translation keys so they follow the language toggle.
    const err = {};
    if (!form.identifier.trim()) err.identifier = "err.identifier";
    if (!form.password) err.password = "err.password";
    setErrors(err);
    if (Object.keys(err).length) return;

    setPending(true);
    try {
      // The server checks the password against its bcrypt hash and sets the session cookie.
      const { user } = await api.login(form.identifier, form.password);
      onSuccess(user);
    } catch (error) {
      setErrors({ form: error.code === "email_not_verified" ? "err.emailNotVerified" : error.status === 401 ? "err.badLogin" : errorKey(error) });
      setPending(false);
    }
  }

  return (
    <section className="card narrow auth-card">
      <h1>{t("login.title")}</h1>
      <form onSubmit={submit} noValidate>
        <Field label={t("login.identifier")} name="identifier" autoComplete="username" value={form.identifier} onChange={change} error={errors.identifier} />
        <Field label={t("login.password")} name="password" type="password" autoComplete="current-password" value={form.password} onChange={change} error={errors.password} />
        {errors.form && <p className="error" role="alert">{t(errors.form)}</p>}
        <button className="btn" disabled={pending}>{pending ? t("login.pending") : t("login.submit")}</button>
      </form>
      <p><Link to="/forgot-password">{t("login.forgot")}</Link></p>
      <p>{t("login.noAccount")} <Link to="/register">{t("login.create")}</Link></p>
    </section>
  );
}
