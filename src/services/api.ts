/**
 * Somnguard API service - listo para backend real.
 * Cuando tengas el backend, solo cambia VITE_API_URL en .env y descomenta fetch real.
 *
 * Endpoints esperados (REST ejemplo):
 * POST /auth/login    { email, password } -> { user, token }
 * POST /auth/register { name, email, password } -> { user, token }
 * POST /auth/forgot   { email } -> { message }
 * GET  /dashboard/stats -> stats
 */

export interface User {
  name: string;
  email: string;
  token?: string;
}

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';
const MOCK_DELAY = 700;
const USE_MOCK = !API_URL || (import.meta.env.VITE_USE_MOCK as string) !== 'false'; // por defecto mock si no hay API_URL

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new Error('API_URL no configurado');
  const token = localStorage.getItem('somnguard_token');
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || `Error ${res.status}`);
  }
  return data as T;
}

export async function loginApi(email: string, password: string): Promise<User> {
  if (USE_MOCK) {
    await sleep(MOCK_DELAY);
    // Simulación: solo permite admin@somnguard.com / 1234 o cualquier usuario registrado previamente en localStorage
    const normalizedEmail = email.trim().toLowerCase();
    const mockedUsersRaw = localStorage.getItem('somnguard_mock_users');
    const mockedUsers: Array<{ email: string; name: string; password: string }> = mockedUsersRaw ? JSON.parse(mockedUsersRaw) : [{ email: 'admin@somnguard.com', name: 'Admin', password: '1234' }];

    const found = mockedUsers.find((u) => u.email === normalizedEmail);
    if (!found || found.password !== password) {
      throw new Error('Credenciales incorrectas. Verifica tu correo y contraseña.');
    }
    const user: User = { name: found.name, email: found.email, token: 'mock_token_' + Date.now() };
    return user;
  }

  // --- Backend real: descomentar cuando exista ---
  // return request<User>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

  // fallback si USE_MOCK=false pero no hay backend aun
  return request<User>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function registerApi(name: string, email: string, password: string): Promise<User> {
  if (USE_MOCK) {
    await sleep(900);
    const normalizedEmail = email.trim().toLowerCase();
    const mockedUsersRaw = localStorage.getItem('somnguard_mock_users');
    const mockedUsers: Array<{ email: string; name: string; password: string }> = mockedUsersRaw ? JSON.parse(mockedUsersRaw) : [{ email: 'admin@somnguard.com', name: 'Admin', password: '1234' }];

    if (mockedUsers.some((u) => u.email === normalizedEmail)) {
      throw new Error('Ese correo ya tiene una cuenta. Inicia sesión o usa otro correo.');
    }
    mockedUsers.push({ email: normalizedEmail, name: name.trim(), password });
    localStorage.setItem('somnguard_mock_users', JSON.stringify(mockedUsers));
    const user: User = { name: name.trim(), email: normalizedEmail, token: 'mock_token_' + Date.now() };
    return user;
  }
  return request<User>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
}

export async function forgotPasswordApi(email: string): Promise<{ message: string }> {
  if (USE_MOCK) {
    await sleep(900);
    return { message: 'Enlace enviado. Revisa tu correo electrónico (simulado).' };
  }
  return request<{ message: string }>('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) });
}

// Dashboard stats - preparado para backend
export interface DashboardStats {
  somnolenceWeek: number[];
  alertsMonth: number[];
  history: Array<{ date: string; text: string; level: string }>;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  if (USE_MOCK) {
    await sleep(300);
    return {
      somnolenceWeek: [18, 24, 20, 33, 28, 16, 11],
      alertsMonth: [2, 4, 3, 6],
      history: [
        { date: '18 Jun', text: 'Somnolencia leve detectada en trayecto nocturno', level: 'Leve' },
        { date: '17 Jun', text: 'Alerta de fatiga activada por cierre de ojos prolongado', level: 'Media' },
        { date: '16 Jun', text: 'Conducción normal sin incidencias', level: 'Normal' },
        { date: '15 Jun', text: 'Pico de cansancio con respuesta tardía del usuario', level: 'Alta' },
        { date: '14 Jun', text: 'Sesión estable sin alertas críticas', level: 'Normal' },
      ],
    };
  }
  return request<DashboardStats>('/dashboard/stats');
}
