import { useEffect, useState } from "react";
import { useLang } from "../i18n/LanguageContext.jsx";

// Loading message. After a few seconds it explains that the free Render server may be waking up,
// which can take up to a minute after a period without visitors.
export default function Loading({ label }) {
  const { t } = useLang();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="card loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
      {slow && <p className="muted">{t("loading.slow")}</p>}
    </div>
  );
}
