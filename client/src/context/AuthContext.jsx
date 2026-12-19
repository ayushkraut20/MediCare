import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const IDLE_TIMEOUT = 5 * 60 * 1000;
const LAST_ACTIVITY_KEY = "lastActivity";

const clearStoredSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem(LAST_ACTIVITY_KEY);
};

const getStoredUser = () => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return null;

  const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
  if (!lastActivity || Date.now() - lastActivity >= IDLE_TIMEOUT) {
    clearStoredSession();
    return null;
  }

  return JSON.parse(storedUser);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);

  const login = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    setUser(user);
  };

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  useEffect(() => {
    if (!user) return undefined;

    let timeoutId;
    let lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
    let lastPersistedActivity = lastActivity;

    const scheduleExpiry = () => {
      clearTimeout(timeoutId);
      const remaining = IDLE_TIMEOUT - (Date.now() - lastActivity);
      if (remaining <= 0) {
        logout();
        return;
      }
      timeoutId = setTimeout(scheduleExpiry, remaining);
    };

    const handleActivity = (event) => {
      const now = Date.now();
      const storedActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
      const mostRecentActivity = Math.max(lastActivity, storedActivity);
      if (!mostRecentActivity || now - mostRecentActivity >= IDLE_TIMEOUT) {
        logout();
        return;
      }

      lastActivity = now;
      if (event.type !== "mousemove" || now - lastPersistedActivity >= 1000) {
        localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
        lastPersistedActivity = now;
      }
      scheduleExpiry();
    };

    const handleStorage = (event) => {
      if (event.key === LAST_ACTIVITY_KEY && event.newValue) {
        lastActivity = Number(event.newValue);
        lastPersistedActivity = lastActivity;
        scheduleExpiry();
      } else if (
        event.key === null ||
        ((event.key === "user" || event.key === "token") && event.newValue === null)
      ) {
        logout();
      }
    };

    const activityEvents = ["click", "keydown", "mousemove", "pointerdown", "scroll", "touchstart"];
    activityEvents.forEach((eventName) => window.addEventListener(eventName, handleActivity, { passive: true }));
    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", scheduleExpiry);
    scheduleExpiry();

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, handleActivity));
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", scheduleExpiry);
    };
  }, [user, logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}