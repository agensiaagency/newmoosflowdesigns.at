export const generateCSRFToken = () => {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  localStorage.setItem('csrf_token', token);
  return token;
};

export const getCSRFToken = () => {
  return localStorage.getItem('csrf_token');
};

export const validateCSRFToken = (token) => {
  const storedToken = localStorage.getItem('csrf_token');
  return storedToken && token === storedToken;
};