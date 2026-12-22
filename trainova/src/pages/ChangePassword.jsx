import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function ChangePassword() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    if (form.newPassword !== form.confirm) {
      setErrors({ confirm: "err.confirm" });
      return;
    }
    setPending(true);
    setErrors({});
    try {
      await api.changePassword(form.currentPassword, form.newPassword);
      navigate("/login", { replace: true, state: { passwordChanged: true } });
    } catch (error) {
      setErrors(error.fields?.currentPassword
        ? { currentPassword: "err.badLogin" }
        : error.fields?.newPassword
          ? { newPassword: error.fields.newPassword.includes("less common") ? "err.passwordCommon" : "err.passwordInvalid" }
          : { form: errorKey(error) });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card narrow auth-card">
      <h1>{t("change.title")}</h1>
      <form onSubmit={submit}>
        <Field label={t("change.current")} name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={change} error={errors.currentPassword} />
        <Field label={t("change.new")} name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={change} error={errors.newPassword} />
        <Field label={t("change.confirm")} name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={change} error={errors.confirm} />
        {errors.form && <p className="error" role="alert">{t(errors.form)}</p>}
        <button className="btn" disabled={pending}>{pending ? t("change.pending") : t("change.submit")}</button>
      </form>
    </section>
  );
}
