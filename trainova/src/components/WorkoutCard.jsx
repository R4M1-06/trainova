import Icon from "./Icon.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

// Latin digits in both languages, so numbers look the same as in the forms.
const locale = (lang) => (lang === "ar" ? "ar-u-nu-latn" : "en-GB");

function formatDate(date, lang) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    .format(Date.UTC(year, month - 1, day));
}

function formatNumber(value, lang) {
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 1 }).format(value);
}

const statusPaths = {
  progress: "M4 10l4-4 4 4", // arrow up
  plateau: "M4 8h8", // flat line
  deload: "M4 6l4 4 4-4", // arrow down
};

const editIcon = "M10.5 2.5l3 3L6 13H3v-3z M9 4l3 3";
const deleteIcon = "M3 4.5h10 M6.5 4.5V3h3v1.5 M4.5 4.5l.7 8.5h5.6l.7-8.5";

// One bar per set: the taller the bar, the more reps. The scale starts at 10 reps,
// so a heavy 5-rep set looks short next to a 12-rep set.
function RepBars({ sets, label }) {
  const scale = Math.max(10, ...sets);
  return (
    <div className={`rep-bars${sets.length > 8 ? " dense" : ""}`} role="img" aria-label={label}>
      {sets.map((reps, index) => (
        <div className="rep" key={index}>
          <span className="rep-fill" style={{ "--fill": reps / scale }} />
          <span className="rep-num">{reps}</span>
        </div>
      ))}
    </div>
  );
}

// canEdit is true only for the logged-in owner. The buttons are hidden for everyone else;
// the server still checks ownership on every update and delete.
export default function WorkoutCard({ workout, canEdit, busy, onEdit, onDelete }) {
  const { lang, t, tx } = useLang();
  const { exercise, date, muscle, weight, sets, e1rm, status, owner } = workout;
  const name = tx("exercise", exercise);
  const username = owner?.username ?? "?";
  const totalReps = sets.reduce((sum, reps) => sum + reps, 0);
  const kg = (value) => `${formatNumber(value, lang)} ${t("card.kg")}`;

  return (
    <article className={`card workout${canEdit ? " mine" : ""}`}>
      <header className="workout-head">
        <h3>{name}</h3>
        <span className={`badge ${status}`}>
          <Icon path={statusPaths[status]} />
          {tx("status", status)}
        </span>
      </header>

      <div className="workout-meta">
        <span className="muscle-chip">{tx("muscle", muscle)}</span>
        <time dateTime={date}>{formatDate(date, lang)}</time>
      </div>

      <div className="workout-body">
        {weight > 0 ? (
          <p className="lift">
            <span className="lift-figure">{formatNumber(weight, lang)}</span>
            <span className="lift-unit">{t("card.kg")}</span>
          </p>
        ) : (
          <p className="lift lift-bw">{t("card.bodyweight")}</p>
        )}
        <RepBars sets={sets} label={t("card.setsAria", { n: sets.length, reps: sets.join(", ") })} />
      </div>

      <dl className="workout-stats">
        {weight > 0 ? (
          <>
            <div className="stat"><dt>{t("card.e1rm")}</dt><dd>{kg(e1rm)}</dd></div>
            <div className="stat"><dt>{t("card.volume")}</dt><dd>{kg(weight * totalReps)}</dd></div>
          </>
        ) : (
          <div className="stat"><dt>{t("card.totalReps")}</dt><dd>{totalReps}</dd></div>
        )}
      </dl>

      <footer className="workout-foot">
        <span className="owner">
          <span className="avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
          <span className="sr-only">{t("card.by")}</span>
          <bdi>@{username}</bdi>
          {canEdit && <span className="you">{t("card.you")}</span>}
        </span>
        {canEdit && (
          <div className="card-actions">
            <button className="btn secondary small" type="button" disabled={busy} onClick={() => onEdit(workout)}
              aria-label={t("card.editAria", { exercise: name, date })}>
              <Icon path={editIcon} />{t("card.edit")}
            </button>
            <button className="btn secondary small" type="button" disabled={busy} onClick={() => onDelete(workout)}
              aria-label={t("card.deleteAria", { exercise: name, date })}>
              <Icon path={deleteIcon} />{t("card.delete")}
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
