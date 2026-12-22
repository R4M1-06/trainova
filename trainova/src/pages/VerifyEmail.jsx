import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, errorKey } from "../api.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function VerifyEmail() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const requested = useRef(false);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const token = params.get("token");
    if (!token || requested.current) {
      if (!token && !requested.current) setState("error");
      return;
    }
    requested.current = true;
    api.verifyEmail(token).then(() => {
      setState("success");
      navigate("/verify-email", { replace: true });
    }).catch((error) => {
      setState(error.status === 400 ? "verify.invalid" : errorKey(error));
    });
  }, [params, navigate]);

  return (
    <section className="card narrow auth-card">
      <h1>{t("verify.title")}</h1>
      {state === "loading" ? <p>{t("verify.pending")}</p> : null}
      {state === "success" ? <p>{t("verify.success")}</p> : null}
      {state !== "loading" && state !== "success" ? <p className="error" role="alert">{t(state === "error" ? "verify.invalid" : state)}</p> : null}
      {state === "success" && <Link to="/login">{t("nav.login")}</Link>}
    </section>
  );
}
