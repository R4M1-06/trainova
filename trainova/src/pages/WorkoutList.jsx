import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import WorkoutCard from "../components/WorkoutCard.jsx";
import WorkoutForm from "../components/WorkoutForm.jsx";
import WorkoutPlanner from "../components/WorkoutPlanner.jsx";
import Loading from "../components/Loading.jsx";
import { api, errorKey } from "../api.js";
import { MUSCLES } from "../data/workoutOptions.js";
import { getExampleWorkoutsPage } from "../data/exampleWorkouts.js";
import { useLang } from "../i18n/LanguageContext.jsx";

const statuses = ["all", "progress", "plateau", "deload"];
const sortOptions = ["date-desc", "date-asc", "weight-desc", "weight-asc", "e1rm-desc", "e1rm-asc"];
const formFields = ["exercise", "date", "muscle", "weight", "sets", "status"];
const pageSize = 24;

const scrollBehavior = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

// user is the logged-in user, or null for a visitor (who can browse but not change anything).
export default function WorkoutList({ user, onSessionExpired, initialPage, initialError, onClose }) {
  const { t, tx, searchTerms } = useLang();

  // --- state: data from the API
  const [workouts, setWorkouts] = useState(initialPage?.items ?? []);
  const [total, setTotal] = useState(initialPage?.total ?? 0);
  const [page, setPage] = useState(initialPage?.page ?? 1);
  const [hasMore, setHasMore] = useState(initialPage?.hasMore ?? false);
  const [loadState, setLoadState] = useState(initialPage || initialError ? (initialError ? "error" : "ready") : "loading");
  const [loadError, setLoadError] = useState(initialError || "");
  const [loadingMore, setLoadingMore] = useState(false);

  // --- state: add/edit/delete panels and feedback (message, saveError and formErrors hold translation keys)
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false); // a request that changes data is running
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [formErrors, setFormErrors] = useState({});

  // --- state: search, filters, sort
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState("all");
  const [status, setStatus] = useState("all");
  const [owner, setOwner] = useState(user ? "mine" : "all"); // "all" | "mine"
  const [sort, setSort] = useState("date-desc");
  const requestId = useRef(0);
  const firstLoad = useRef(true);

  // --- refs used to bring panels into view
  const formRef = useRef(null);
  const deleteRef = useRef(null);
  const messageRef = useRef(null);

  // --- load all workouts from the API
  const loadWorkouts = useCallback(async (nextPage = 1, append = false) => {
    const request = ++requestId.current;
    if (append) setLoadingMore(true);
    else setLoadState("loading");
    try {
      const filters = {
        page: nextPage,
        pageSize,
        q: query.trim(),
        qAlt: searchTerms("exercise", query.trim()),
        muscle,
        status,
        sort,
      };
      const result = user
        ? await api.listWorkouts({ ...filters, owner: owner === "mine" ? "mine" : "all" })
        : getExampleWorkoutsPage(filters);
      if (request !== requestId.current) return;
      setWorkouts((current) => append ? [...current, ...result.items] : result.items);
      setTotal(result.total);
      setPage(result.page);
      setHasMore(result.hasMore);
      setLoadState("ready");
    } catch (error) {
      if (request !== requestId.current) return;
      if (append) {
        setSaveError(errorKey(error));
        setLoadState("ready");
      } else {
        setLoadError(errorKey(error));
        setLoadState("error");
      }
    } finally {
      if (request === requestId.current) setLoadingMore(false);
    }
  }, [query, muscle, status, sort, owner, user, searchTerms]);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      if (!initialPage && !initialError) loadWorkouts();
      return;
    }
    const timer = setTimeout(() => loadWorkouts(), query.trim() ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadWorkouts, initialPage, initialError, query]);

  // Tell App when this page closes (see forgetInitialWorkouts in App.jsx).
  useEffect(() => onClose, [onClose]);

  // --- derived data
  const isMine = useCallback((workout) => !!user && workout.owner?.id === user.id, [user]);
  // --- effects: show the form / delete confirmation / feedback when they appear
  useEffect(() => {
    if (!showForm || !formRef.current) return;
    formRef.current.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    formRef.current.querySelector("input")?.focus({ preventScroll: true });
  }, [showForm, editing]);

  useEffect(() => {
    if (!deleting || !deleteRef.current) return;
    deleteRef.current.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    deleteRef.current.querySelector(".secondary")?.focus({ preventScroll: true });
  }, [deleting]);

  useEffect(() => {
    if (message || saveError) messageRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
  }, [message, saveError]);

  // --- handlers
  function clearFeedback() {
    setMessage(""); setSaveError(""); setFormErrors({});
  }

  // Shared handling for a failed request about one workout.
  function handleRequestError(error, workout) {
    if (error.status === 401) return onSessionExpired(); // session ended: App shows a notice
    if (error.status === 404 && workout) {
      // Someone deleted it in the meantime: drop it from the list and close its panels.
      setWorkouts((list) => list.filter((w) => w.id !== workout.id));
      setDeleting(null); setShowForm(false); setEditing(null);
    }
    setSaveError(errorKey(error));
  }

  function startAdd() {
    setEditing(null); setShowForm(true); setDeleting(null); clearFeedback();
  }

  function startEdit(workout) {
    clearFeedback(); setDeleting(null); setEditing(workout); setShowForm(true);
  }

  function startDelete(workout) {
    setDeleting(workout); setShowForm(false); setEditing(null); clearFeedback();
  }

  function cancelForm() {
    setShowForm(false); setEditing(null); setSaveError(""); setFormErrors({});
  }

  async function saveWorkout(values) {
    setBusy(true); setSaveError(""); setFormErrors({});
    try {
      if (editing) {
        await api.updateWorkout(editing.id, values);
      } else {
        await api.createWorkout(values);
      }
      // Reload the current server-filtered page so changed sort and filter values stay correct.
      await loadWorkouts();
      cancelForm();
      setMessage(editing ? "msg.updated" : "msg.added");
    } catch (error) {
      const fields = formFields.filter((field) => error.fields?.[field]);
      if (error.status === 400 && fields.length) {
        // The server rejected some fields: show the messages next to them.
        setFormErrors(Object.fromEntries(fields.map((field) => [field, `err.${field}`])));
      } else {
        handleRequestError(error, editing);
      }
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true); setSaveError("");
    try {
      await api.deleteWorkout(deleting.id);
      await loadWorkouts();
      setDeleting(null);
      setMessage("msg.deleted");
    } catch (error) {
      handleRequestError(error, deleting);
    } finally {
      setBusy(false);
    }
  }

  function clearFilters() {
    setQuery(""); setMuscle("all"); setStatus("all"); setOwner("all"); setSort("date-desc");
  }

  const hasActiveFilters = Boolean(query.trim()) || muscle !== "all" || status !== "all" || (user && owner === "mine");

  return (
    <section>
      <h1>{t("list.title")}</h1>
      <WorkoutPlanner />

      {user ? (
        <button className="btn add-workout" type="button" onClick={startAdd} disabled={busy}>{t("list.add")}</button>
      ) : (
        <div className="card login-prompt">
          <p>{t("list.loginPrompt")}</p>
          <div className="actions">
            <Link className="btn" to="/login">{t("nav.login")}</Link>
            <Link className="btn secondary" to="/register">{t("nav.register")}</Link>
          </div>
        </div>
      )}

      <div ref={messageRef} className="scroll-target">
        {message && <p className="success" role="status">{t(message)}</p>}
        {saveError && <p className="error" role="alert">{t(saveError)}</p>}
      </div>

      {showForm && (
        <div ref={formRef} className="scroll-target">
          <WorkoutForm
            key={editing?.id ?? "new"}
            workout={editing}
            muscles={MUSCLES}
            saving={busy}
            serverErrors={formErrors}
            onSave={saveWorkout}
            onCancel={cancelForm}
          />
        </div>
      )}
      {deleting && (
        <section ref={deleteRef} className="card delete-confirm scroll-target" aria-label={t("list.confirmBtn")}>
          <p>{t("list.confirmDelete", { exercise: tx("exercise", deleting.exercise), date: deleting.date })}</p>
          <div className="actions">
            <button className="btn" type="button" onClick={confirmDelete} disabled={busy}>
              {busy ? t("list.deleting") : t("list.confirmBtn")}
            </button>
            <button className="btn secondary" type="button" onClick={() => { setDeleting(null); setSaveError(""); }}>{t("list.cancel")}</button>
          </div>
        </section>
      )}

      <div className="controls">
        <label className="field">{t("list.search")}
          <input id="workout-search" name="workoutSearch" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("list.searchPh")} />
        </label>
        <label className="field">{t("list.muscle")}
          <select id="workout-muscle" name="muscle" value={muscle} onChange={(e) => setMuscle(e.target.value)}>
            {["all", ...MUSCLES].map((m) => <option key={m} value={m}>{m === "all" ? t("list.all") : tx("muscle", m)}</option>)}
          </select>
        </label>
        <label className="field">{t("list.status")}
          <select id="workout-status" name="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => <option key={s} value={s}>{s === "all" ? t("list.all") : tx("status", s)}</option>)}
          </select>
        </label>
        {user && (
          <label className="field">{t("list.owner")}
            <select id="workout-owner" name="owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
              <option value="all">{t("list.ownerAll")}</option>
              <option value="mine">{t("list.ownerMine")}</option>
            </select>
          </label>
        )}
        <label className="field">{t("list.sort")}
          <select id="workout-sort" name="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            {sortOptions.map((option) => <option key={option} value={option}>{t(`sort.${option}`)}</option>)}
          </select>
        </label>
      </div>

      {loadState === "loading" && <Loading label={t("loading.workouts")} />}

      {loadState === "error" && (
        <div className="card empty" role="alert">
          <p>{t(loadError)}</p>
          <button className="btn" type="button" onClick={() => loadWorkouts()}>{t("list.retry")}</button>
        </div>
      )}

      {loadState === "ready" && (
        <>
          <p className="muted">{t("list.count", { n: workouts.length, total })}</p>
          {total === 0 && !hasActiveFilters ? (
            <div className="card empty">
              <p>{t("list.none")}</p>
              {user && <button className="btn" type="button" onClick={startAdd}>{t("list.add")}</button>}
            </div>
          ) : workouts.length === 0 ? (
            <div className="card empty">
              <p>{t("list.empty")}</p>
              <button className="btn" type="button" onClick={clearFilters}>{t("list.clear")}</button>
            </div>
          ) : (
            <div className="grid">
              {workouts.map((w) => (
                <WorkoutCard key={w.id} workout={w} canEdit={isMine(w)} busy={busy} onEdit={startEdit} onDelete={startDelete} />
              ))}
            </div>
          )}
          {hasMore && (
            <button className="btn load-more" type="button" onClick={() => loadWorkouts(page + 1, true)} disabled={loadingMore}>
              {loadingMore ? t("loading.workouts") : t("list.loadMore")}
            </button>
          )}
        </>
      )}
    </section>
  );
}