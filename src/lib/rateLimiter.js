export const checkRateLimit = () => {
  const windowMs = parseInt(import.meta.env.VITE_RATE_LIMIT_WINDOW || 60000);
  const maxAttempts = parseInt(import.meta.env.VITE_RATE_LIMIT_MAX_ATTEMPTS || 5);
  const lockoutTime = parseInt(import.meta.env.VITE_RATE_LIMIT_LOCKOUT_TIME || 900000);

  const now = Date.now();
  let attempts = JSON.parse(localStorage.getItem('login_attempts')) || [];
  let lockoutUntil = localStorage.getItem('login_lockout_until');

  if (lockoutUntil && now < parseInt(lockoutUntil)) {
    return { allowed: false, locked: true };
  }

  // Filter attempts within the current window
  attempts = attempts.filter(time => now - time < windowMs);

  if (attempts.length >= maxAttempts) {
    localStorage.setItem('login_lockout_until', (now + lockoutTime).toString());
    return { allowed: false, locked: true };
  }

  return { allowed: true, locked: false };
};

export const recordFailedAttempt = () => {
  const windowMs = parseInt(import.meta.env.VITE_RATE_LIMIT_WINDOW || 60000);
  const now = Date.now();
  let attempts = JSON.parse(localStorage.getItem('login_attempts')) || [];
  
  attempts = attempts.filter(time => now - time < windowMs);
  attempts.push(now);
  
  localStorage.setItem('login_attempts', JSON.stringify(attempts));
};

export const clearAttempts = () => {
  localStorage.removeItem('login_attempts');
  localStorage.removeItem('login_lockout_until');
};