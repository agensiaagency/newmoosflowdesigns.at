import bcrypt from 'bcryptjs';

export const hashPassword = (password) => {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
};

export const verifyPassword = (inputPassword, hash) => {
  if (!hash) return false;
  try {
    return bcrypt.compareSync(inputPassword, hash);
  } catch (e) {
    console.error("Password verification failed", e);
    return false;
  }
};