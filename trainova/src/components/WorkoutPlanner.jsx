import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { exercises, splits, weekdays } from "../data/planner.js";
import { useLang } from "../i18n/LanguageContext.jsx";

const splitStorageKey = "trainova.split.v1";
const splitNames = Object.keys(splits);
const muscleNames = Object.keys(exercises);
const moonIcon = "M13 9.5A5.5 5.5 0 1 1 6.5 3 4.5 4.5 0 0 0 13 9.5z";
const chevronIcon = "M4 6l4 4 4-4";

// Position of today in the weekdays list (Monday = 0 ... Sunday = 6).
const todayIndex = () => (new Date().getDay() + 6) % 7;

// The split chosen last time, or the first one.
function savedSplit() {
  try {
    const saved = localStorage.getItem(splitStorageKey);
    if (splitNames.includes(saved)) return saved;
  } catch {
    // storage unavailable: use the default
  }
  return splitNames[0];
}

// "Mon" in English, the full day name in Arabic (Arabic has no common short form).
function shortDayName(index, lang) {
  const locale = lang === "ar" ? "ar-u-nu-latn" : "en-GB";
  return new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2024, 0, 1 + index)); // 1 Jan 2024 was a Monday
}

function MuscleGroup({ name }) {
  const { t, tx } = useLang();
  return (
    <div className="muscle-group">
      <div className="muscle-group-head">
        <h4>{tx("muscle", name)}</h4>
        <span className="muted">{t("planner.count", { n: exercises[name].length })}</span>
      </div>
      <ul>{exercises[name].map((exercise) => <li key={exercise}>{tx("exercise", exercise)}</li>)}</ul>
    </div>
  );
}

export default function WorkoutPlanner() {
  const { lang, t, tx } = useLang();
  const today = weekdays[todayIndex()];
  const [split, setSplit] = useState(savedSplit);
  const [day, setDay] = useState(today);
  const [library, setLibrary] = useState("all");
  const [plannerExpanded, setPlannerExpanded] = useState(false);
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const weekRef = useRef(null);

  // On narrow screens the week is a swipeable strip: start with the selected day (today) centred.
  useEffect(() => {
    const strip = weekRef.current;
    const tile = strip?.querySelector('[aria-pressed="true"]');
    if (!tile || strip.scrollWidth <= strip.clientWidth) return;
    const stripBox = strip.getBoundingClientRect();
    const tileBox = tile.getBoundingClientRect();
    strip.scrollBy({ left: tileBox.left + tileBox.width / 2 - (stripBox.left + stripBox.width / 2) });
  }, [plannerExpanded]);

  const plan = splits[split][day];
  const isRest = plan.muscles.length === 0;
  const libraryMuscles = library === "all" ? muscleNames : [library];

  function chooseSplit(name) {
    setSplit(name);
    try { localStorage.setItem(splitStorageKey, name); } catch { /* ignore */ }
  }

  return (
    <section className="card planner" aria-labelledby="planner-title">
      <div className="planner-summary">
        <div className="planner-summary-text">
          <h2 id="planner-title">{t("planner.title")}</h2>
          <p>{tx("day", day)}: {isRest ? t("planner.restShort") : tx("plan", plan.title)}</p>
        </div>
        <button
          className="planner-toggle"
          type="button"
          aria-expanded={plannerExpanded}
          aria-controls="planner-content"
          aria-label={t(plannerExpanded ? "planner.collapse" : "planner.expand")}
          onClick={() => setPlannerExpanded((expanded) => !expanded)}
        >
          <Icon path={chevronIcon} size={20} className={`planner-chevron${plannerExpanded ? " open" : ""}`} />
        </button>
      </div>

      <div
        id="planner-content"
        className={`disclosure-panel planner-content${plannerExpanded ? " open" : ""}`}
        aria-hidden={!plannerExpanded}
      >
        <div className="disclosure-panel-inner planner-content-inner">
          <div className="planner-head">
            <div className="segmented" role="group" aria-label={t("planner.split")}>
              {splitNames.map((name) => (
                <button key={name} type="button" aria-pressed={split === name} onClick={() => chooseSplit(name)}>
                  {tx("split", name)}
                </button>
              ))}
            </div>
          </div>

          {/* One tile per weekday showing that day's session; today is marked with a dot. */}
          <div className="week" ref={weekRef} role="group" aria-label={t("planner.week")}>
            {weekdays.map((name, index) => {
              const session = splits[split][name];
              const rest = session.muscles.length === 0;
              return (
                <button key={name} type="button" className={`day-tile${rest ? " rest" : ""}`}
                  aria-pressed={day === name} onClick={() => setDay(name)}>
                  <span className="day-name">
                    {shortDayName(index, lang)}
                    {name === today && <span className="today-dot"><span className="sr-only">{t("planner.today")}</span></span>}
                  </span>
                  <span className="session">{rest ? t("planner.restShort") : tx("plan", session.title)}</span>
                </button>
              );
            })}
          </div>

          <div className="plan-day" aria-live="polite">
            <div className="plan-day-head">
              <h3>{tx("day", day)}</h3>
              {!isRest && <span className="session-chip">{tx("plan", plan.title)}</span>}
              {day === today && <span className="today-chip">{t("planner.today")}</span>}
            </div>
            {isRest ? (
              <div className="rest-panel">
                <Icon path={moonIcon} size={22} />
                <div>
                  <strong>{t("planner.rest")}</strong>
                  <p className="muted">{t("planner.restNote")}</p>
                </div>
              </div>
            ) : (
              <div className="muscle-groups">
                {plan.muscles.map((name) => <MuscleGroup key={name} name={name} />)}
              </div>
            )}
          </div>

          <div className="library">
            <button
              className="library-toggle"
              type="button"
              aria-expanded={libraryExpanded}
              aria-controls="library-content"
              onClick={() => setLibraryExpanded((expanded) => !expanded)}
            >
            {t("planner.library")}
              <Icon path={chevronIcon} size={18} className="chevron" />
            </button>
            <div
              id="library-content"
              className={`disclosure-panel library-content${libraryExpanded ? " open" : ""}`}
              aria-hidden={!libraryExpanded}
            >
              <div className="disclosure-panel-inner">
                <div className="filter-chips" role="group" aria-label={t("planner.muscle")}>
                  {["all", ...muscleNames].map((name) => (
                    <button key={name} type="button" className="filter-chip" aria-pressed={library === name} onClick={() => setLibrary(name)}>
                      {name === "all" ? t("list.all") : tx("muscle", name)}
                    </button>
                  ))}
                </div>
                <div className="muscle-groups">
                  {libraryMuscles.map((name) => <MuscleGroup key={name} name={name} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
