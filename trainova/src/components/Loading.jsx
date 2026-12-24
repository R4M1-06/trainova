import { useEffect, useState } from "react";
import { useLang } from "../i18n/LanguageContext.jsx";

// After a few seconds, reassure the user that an initial connection after inactivity may take a minute.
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
