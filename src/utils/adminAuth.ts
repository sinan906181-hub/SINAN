// Helper to get and update admin credentials with localStorage persistence and fallback defaults
const DEFAULT_PASSWORD = 'admin of sinan';
const DEFAULT_EMAIL = 'admin@gmail.com';

const PASSWORD_KEY = 'sinan_admin_custom_password';
const EMAIL_KEY = 'sinan_admin_saved_email';

export const getAdminPassword = (): string => {
  return localStorage.getItem(PASSWORD_KEY) || DEFAULT_PASSWORD;
};

export const setAdminPassword = (newPassword: string): void => {
  localStorage.setItem(PASSWORD_KEY, newPassword.trim());
};

export const saveAdminPassword = setAdminPassword;

export const getAdminEmail = (): string => {
  return localStorage.getItem(EMAIL_KEY) || DEFAULT_EMAIL;
};

export const setAdminEmail = (newEmail: string): void => {
  localStorage.setItem(EMAIL_KEY, newEmail.trim().toLowerCase());
};

export const isValidAdminIdentifier = (cleanId: string): boolean => {
  const currentSaved = getAdminEmail().toLowerCase();
  const validIdentifiers = [
    currentSaved,
    'admin@gmail.com',
    'admin',
    'msinank003@gmail.com',
    'sinan906181@gmail.com',
    'sinan',
  ];
  return validIdentifiers.includes(cleanId.toLowerCase());
};

export const verifyAdminCredentials = (cleanId: string, cleanPass: string): boolean => {
  const isIdValid = isValidAdminIdentifier(cleanId);
  const correctPassword = getAdminPassword();
  // Allow either current custom password or original fallback
  const isPassValid = cleanPass === correctPassword || cleanPass === DEFAULT_PASSWORD;
  return isIdValid && isPassValid;
};
