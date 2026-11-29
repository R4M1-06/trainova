import { useLang } from "../i18n/LanguageContext.jsx";

const team = [
  { name: "Obida Mohannad Khatib", id: "2440169" },
  { name: "Rami M.Y Alghreeb", id: "2433727" },
  { name: "Amal AlRaqab", id: "2431983" },
];
const features = ["about.f1", "about.f2", "about.f3", "about.f4"];
const stack = ["React 18", "Vite", "React Router", "localStorage"];

export default function About() {
  const { t } = useLang();
  return (
    <div className="about">
      <section className="card">
        <h1>{t("about.title")}</h1>
        <p>{t("about.p1")}</p>
        <p>{t("about.p2")}</p>
      </section>

      <section className="card">
        <h2>{t("about.featuresTitle")}</h2>
        <ul>{features.map((k) => <li key={k}>{t(k)}</li>)}</ul>
      </section>

      <section className="card">
        <h2>{t("about.stackTitle")}</h2>
        <div className="chips">
          {stack.map((s) => <span className="chip" key={s}>{s}</span>)}
        </div>
      </section>

      <section className="card">
        <h2>{t("about.builtBy")}</h2>
        <div className="team-grid">
          {team.map((m, i) => (
              <div className="member" key={i}>
              <strong>{m.name}</strong>
              <span className="muted">{m.id}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}