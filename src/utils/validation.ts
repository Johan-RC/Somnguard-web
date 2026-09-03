export const nameRegex = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]{3,60}$/;
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return emailRegex.test(String(email).trim().toLowerCase());
}

export function isValidName(name: string): boolean {
  return nameRegex.test(String(name).trim());
}

export function isStrongPassword(password: string): boolean {
  const value = String(password);
  return (
    value.length >= 8 &&
    value.length <= 20 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9]/.test(value) &&
    !/\s/.test(value)
  );
}

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong' | '';

export function getPasswordStrength(password: string): { label: string; percent: number; color: string; level: PasswordStrength } {
  if (!password) return { label: '', percent: 0, color: 'transparent', level: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { label: 'Débil', percent: 33, color: '#ff5555', level: 'weak' };
  if (score === 3) return { label: 'Media', percent: 60, color: '#ffb020', level: 'fair' };
  if (score === 4) return { label: 'Buena', percent: 80, color: '#00C8C8', level: 'good' };
  return { label: 'Fuerte', percent: 100, color: '#00e5a0', level: 'strong' };
}

export function sanitizeName(value: string): string {
  return value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, '').slice(0, 60);
}

export function sanitizeEmail(value: string): string {
  return value.replace(/\s/g, '').toLowerCase().slice(0, 254);
}

export function sanitizePasswordNoSpaces(value: string): string {
  return value.replace(/\s/g, '').slice(0, 64);
}

export interface LoginErrors {
  email?: string;
  password?: string;
}
export interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
}
export interface ForgotErrors {
  email?: string;
}

export function validateLogin(email: string, password: string): { valid: boolean; errors: LoginErrors } {
  const errors: LoginErrors = {};
  const e = email.trim().toLowerCase();
  if (!e) errors.email = 'El correo es obligatorio.';
  else if (!isValidEmail(e)) errors.email = 'Ingresa un correo válido (ej: usuario@dominio.com).';

  if (!password) errors.password = 'La contraseña es obligatoria.';
  else if (/\s/.test(password)) errors.password = 'No se permiten espacios en la contraseña.';
  else if (password.length < 4) errors.password = 'Contraseña demasiado corta.';

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegister(name: string, email: string, password: string, confirm: string): { valid: boolean; errors: RegisterErrors } {
  const errors: RegisterErrors = {};
  const n = name.trim();
  const e = email.trim().toLowerCase();

  if (!n) errors.name = 'El nombre es obligatorio.';
  else if (n.length < 3) errors.name = 'Mínimo 3 caracteres.';
  else if (!isValidName(n)) errors.name = 'Solo letras y espacios. Mínimo 3 caracteres.';

  if (!e) errors.email = 'El correo es obligatorio.';
  else if (!isValidEmail(e)) errors.email = 'Ingresa un correo válido.';

  if (!password) errors.password = 'La contraseña es obligatoria.';
  else if (!isStrongPassword(password)) errors.password = 'Debe tener 8-20 caracteres, mayúscula, minúscula, número y símbolo, sin espacios.';

  if (!confirm) errors.confirm = 'Confirma la contraseña.';
  else if (password !== confirm) errors.confirm = 'Las contraseñas no coinciden.';

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateForgot(email: string): { valid: boolean; errors: ForgotErrors } {
  const errors: ForgotErrors = {};
  const e = email.trim().toLowerCase();
  if (!e) errors.email = 'El correo es obligatorio.';
  else if (!isValidEmail(e)) errors.email = 'Ingresa un correo válido.';
  return { valid: Object.keys(errors).length === 0, errors };
}
