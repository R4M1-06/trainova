import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Field from "../components/Field.jsx";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function ResetPassword() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (password !== confirm) {
      setError("err.confirm");
      return;
    }
    setPending(true);
    setError("");
    try {
      await api.resetPassword(params.get("token"), password);
      setDone(true);
      navigate("/reset-password", { replace: true });
    } catch (requestError) {
      setError(requestError.fields?.password
        ? requestError.fields.password.includes("less common") ? "err.passwordCommon" : "err.passwordInvalid"
        : requestError.status === 400 ? "reset.invalid" : errorKey(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card narrow auth-card">
      <h1>{t("reset.title")}</h1>
      {done ? <p>{t("reset.success")}</p> : (
        <form onSubmit={submit}>
          <Field label={t("reg.password")} name="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={["err.passwordInvalid", "err.passwordCommon"].includes(error) ? error : ""} />
          <Field label={t("reg.confirm")} name="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} error={error === "err.confirm" ? error : ""} />
          {error && !["err.passwordInvalid", "err.passwordCommon", "err.confirm"].includes(error) && <p className="error" role="alert">{t(error)}</p>}
          <button className="btn" disabled={pending}>{pending ? t("reset.pending") : t("reset.submit")}</button>
        </form>
      )}
      <p><Link to="/login">{t("reg.login")}</Link></p>
    </section>
  );
}
