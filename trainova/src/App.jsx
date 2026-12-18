import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Loading from "./components/Loading.jsx";
import WorkoutList from "./pages/WorkoutList.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import About from "./pages/About.jsx";
import { api, errorKey } from "./api.js";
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
  const { pathname } = useLocation();
  // user is the logged-in user ({ id, username, email }) or null for a visitor.
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  // A translation key shown under the navigation, e.g. after logging out.
  const [notice, setNotice] = useState("");

  // On first load, ask the API whether the session cookie belongs to a logged-in user.
  useEffect(() => {
    let active = true;
    api.me()
      .then((data) => active && setUser(data.user))
      .catch(() => active && setUser(null)) // server unreachable: continue as a visitor
      .finally(() => active && setChecking(false));
    return () => { active = false; };
  }, []);

  // A notice belongs to the page it was shown on.
  useEffect(() => setNotice(""), [pathname]);

  function signIn(loggedInUser) {
    setUser(loggedInUser);
  }

  async function signOut() {
    try {
      await api.logout();
      setUser(null);
      setNotice("msg.loggedOut");
    } catch (error) {
      setNotice(errorKey(error));
    }
  }

  // Called when the API answers 401: the session ended (expired, or logged out in another tab).
  function sessionExpired() {
    setUser(null);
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
            <Route path="/" element={<WorkoutList key={user?.id ?? "guest"} user={user} onSessionExpired={sessionExpired} />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login onSuccess={signIn} />} />
            <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register onSuccess={signIn} />} />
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
