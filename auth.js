/* ============================================================
   auth.js — Core authentication logic using LocalStorage
   All pages import this file for a single source of truth.
============================================================ */

const Auth = (() => {

  const USERS_KEY    = 'glassauth_users';
  const SESSION_KEY  = 'glassauth_session';
  const REMEMBER_KEY = 'glassauth_remember';

  /* ---------- helpers ---------- */

  /** Read all registered users from storage */
  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  }

  /** Persist users array */
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /** Return the active session object, or null */
  function getSession() {
    const raw = sessionStorage.getItem(SESSION_KEY)
             || localStorage.getItem(SESSION_KEY);  // persisted if "remember me"
    return raw ? JSON.parse(raw) : null;
  }

  /* ---------- public API ---------- */

  /**
   * Register a new user.
   * Returns { ok: true } or { ok: false, error: string }
   */
  function register({ username, email, password }) {
    const users = getUsers();

    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { ok: false, error: 'That username is already taken.' };
    }
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with that email already exists.' };
    }

    users.push({ username, email, password });
    saveUsers(users);
    return { ok: true };
  }

  /**
   * Log in a user (username or email accepted).
   * remember: boolean — if true, session persists across browser close.
   * Returns { ok: true, user } or { ok: false, error: string }
   */
  function login({ identifier, password, remember }) {
    const users = getUsers();
    const user  = users.find(
      u => (u.username.toLowerCase() === identifier.toLowerCase() ||
            u.email.toLowerCase()    === identifier.toLowerCase()) &&
           u.password === password
    );

    if (!user) {
      return { ok: false, error: 'Invalid username or password.' };
    }

    const session = { username: user.username, email: user.email };

    if (remember) {
      // Persistent — survives browser close
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(REMEMBER_KEY, identifier); // pre-fill next time
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.removeItem(REMEMBER_KEY);
    }

    return { ok: true, user: session };
  }

  /** Log out the current user and clear session */
  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  /** Update a user's password (used by forgot-password flow) */
  function updatePassword({ identifier, newPassword }) {
    const users = getUsers();
    const idx   = users.findIndex(
      u => u.username.toLowerCase() === identifier.toLowerCase() ||
           u.email.toLowerCase()    === identifier.toLowerCase()
    );

    if (idx === -1) {
      return { ok: false, error: 'No account found with that username or email.' };
    }

    users[idx].password = newPassword;
    saveUsers(users);
    return { ok: true };
  }

  /** Return remembered identifier (if any) for pre-filling login */
  function getRemembered() {
    return localStorage.getItem(REMEMBER_KEY) || '';
  }

  /** Check if user is logged in; redirect to login if not */
  function requireAuth(loginPath = 'index.html') {
    if (!getSession()) {
      window.location.href = loginPath;
    }
  }

  /** Check if already logged in; redirect to dashboard if so */
  function redirectIfLoggedIn(dashboardPath = 'dashboard.html') {
    if (getSession()) {
      window.location.href = dashboardPath;
    }
  }

  return { register, login, logout, updatePassword, getSession, getRemembered, requireAuth, redirectIfLoggedIn };

})();