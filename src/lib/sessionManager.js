export const createSession = () => {
  // In a pure SPA, we simulate HTTP-Only cookies by managing session state carefully,
  // though true HTTP-Only requires a backend. We use localStorage for persistence.
  const sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
  localStorage.setItem('mfd_admin_session', sessionId);
  localStorage.setItem('mfd_session_start', Date.now().toString());
  updateLastActivity();
  return sessionId;
};

export const destroySession = () => {
  localStorage.removeItem('mfd_admin_session');
  localStorage.removeItem('mfd_session_start');
  localStorage.removeItem('mfd_last_activity');
  localStorage.removeItem('csrf_token');
};

export const updateLastActivity = () => {
  localStorage.setItem('mfd_last_activity', Date.now().toString());
};

export const checkSessionTimeout = () => {
  const lastActivity = parseInt(localStorage.getItem('mfd_last_activity') || '0');
  const timeout = parseInt(import.meta.env.VITE_SESSION_TIMEOUT || 1800000); // 30 mins
  
  if (Date.now() - lastActivity > timeout) {
    destroySession();
    return false;
  }
  return true;
};