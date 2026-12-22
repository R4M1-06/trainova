import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function ForgotPassword() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await api.requestPasswordReset(email.trim());
      if (result?.resetToken) {
        navigate(`/reset-password?token=${encodeURIComponent(result.resetToken)}`, { replace: true });
      } else {
        setSent(true);
      }
    } catch (requestError) {
      setError(errorKey(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card narrow auth-card">
      <h1>{t("reset.requestTitle")}</h1>
      {sent ? <p>{t("reset.requestSent")}</p> : (
        <form onSubmit={submit}>
          <Field label={t("reg.email")} name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          {error && <p className="error" role="alert">{t(error)}</p>}
          <button className="btn" disabled={pending}>{pending ? t("reset.pending") : t("reset.requestSubmit")}</button>
        </form>
      )}
      <p><Link to="/login">{t("reg.login")}</Link></p>
    </section>
  );
}
