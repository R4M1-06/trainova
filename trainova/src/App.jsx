import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Loading from "./components/Loading.jsx";
import WorkoutList from "./pages/WorkoutList.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import About from "./pages/About.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import { api, errorKey } from "./api.js";
import { getExampleWorkoutsPage } from "./data/exampleWorkouts.js";
import { LanguageProvider, useLang } from "./i18n/LanguageContext.jsx";

function NotFound() {
  const { t } = useLang();
  return (
    <section className="card narrow">
      <p>{t("nf.text")}</p>
      <Link className="btn" to="/">{t("nf.back")}</Link>
    </section>
  );
}

function AppShell() {
  const { t } = useLang();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  // Set by the ChangePassword page when it sends the user to /login after a successful change.
  const passwordChanged = Boolean(state?.passwordChanged);
  // user is the logged-in user ({ id, username, email }) or null for a visitor.
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [initialWorkoutPage, setInitialWorkoutPage] = useState(null);
  const [initialWorkoutError, setInitialWorkoutError] = useState("");
  // A translation key shown under the navigation, e.g. after logging out.
  const [notice, setNotice] = useState("");

  // On first load, ask the API whether the session cookie belongs to a logged-in user.
  useEffect(() => {
    let active = true;
    async function initialize() {
      const [session] = await Promise.allSettled([api.me()]);
      if (!active) return;
      const currentUser = session.status === "fulfilled" && session.value?.user ? session.value.user : null;
      setUser(currentUser);
      try {
        const workouts = currentUser
          ? await api.listWorkouts({ owner: "mine" })
          : getExampleWorkoutsPage();
        if (!active) return;
        if (workouts && Array.isArray(workouts.items)) {
          setInitialWorkoutPage(workouts);
        } else {
          setInitialWorkoutError("err.server");
        }
      } catch (error) {
        if (active) setInitialWorkoutError(errorKey(error));
      } finally {
        if (active) setChecking(false);
      }
    }
    initialize();
    return () => { active = false; };
  }, []);

  // The list loaded above is only for the first visit. WorkoutList calls this when it closes, so the next
  // visit loads fresh data instead of the workouts as they were before an add, edit or delete.
  const forgetInitialWorkouts = useCallback(() => {
    setInitialWorkoutPage(null);
    setInitialWorkoutError("");
  }, []);

  // A notice belongs to the page it was shown on.
  useEffect(() => setNotice(""), [pathname]);

  // Changing the password ends the session on the server, so sign out here too and ask for a new login.
  // The flag is then removed from the address history, so it is handled only once.
  useEffect(() => {
    if (!passwordChanged) return;
    setUser(null);
    setNotice("reset.success");
    navigate("/login", { replace: true, state: null });
  }, [passwordChanged, navigate]);

  function signIn(loggedInUser) {
    setInitialWorkoutPage(null);
    setInitialWorkoutError("");
    setUser(loggedInUser);
  }

  async function signOut() {
    try {
      await api.logout();
      setUser(null);
      setInitialWorkoutPage(null);
      setInitialWorkoutError("");
      setNotice("msg.loggedOut");
    } catch (error) {
      setNotice(errorKey(error));
    }
  }

  // Called when the API answers 401: the session ended (expired, or logged out in another tab).
  function sessionExpired() {
    setUser(null);
    setInitialWorkoutPage(null);
    setInitialWorkoutError("");
    setNotice("err.sessionExpired");
  }

  return (
    <>
      <Navbar user={user} onLogout={signOut} />
      <main className="page">
        {notice && (
          <div className="card notice" role="status">
            <p>{t(notice)}</p>
            <button type="button" className="notice-close" aria-label={t("notice.close")} onClick={() => setNotice("")}>×</button>
          </div>
        )}
        {checking ? (
          <Loading label={t("loading.session")} />
        ) : (
          <Routes>
            {/* key: start the list fresh when someone logs in or out */}
            <Route path="/" element={<WorkoutList key={user?.id ?? "guest"} user={user} onSessionExpired={sessionExpired} initialPage={initialWorkoutPage} initialError={initialWorkoutError} onClose={forgetInitialWorkouts} />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={user && !passwordChanged ? <Navigate to="/" replace /> : <Login onSuccess={signIn} />} />
            <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register onSuccess={signIn} />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/change-password" element={user ? <ChangePassword /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </main>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
