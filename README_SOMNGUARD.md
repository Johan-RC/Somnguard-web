# SOMNGUARD — React + TypeScript

Migración fiel del HTML original (`Somnguard-web-orig/`) a **React + TypeScript + Vite**, idéntica visualmente y con todos los poderes de una buena página.

## Ubicación
```
C:\Users\rodri\Documents\web somngurad\somnguard-web   ← proyecto React
C:\Users\rodri\Documents\web somngurad\Somnguard-web-orig ← clon original (referencia)
```

## Qué se hizo

### 1. Visual 1:1
- `src/styles/globals.css` es copia directa de `css/styles.css` + mejoras (toast, toggle, strength meter, scrollbar modal, responsive intacto).
- Header, Hero, Dashboard y Modales mantienen mismo HTML/clases -> queda **igual**.

### 2. Logo grande imita al pequeño (FIX pedido)
**Antes:** `js/app.js:185-186` creaba 2 `LogoAnimator` independientes con `Math.random()` cada uno → movimientos distintos.

**Ahora:** `src/hooks/useSyncedLogoAnimation.ts`
- Un solo motor anima ambos SVGs con los **mismos** valores (`pupil cx/cy`, `pill height/y/rx`, `mouth d`) en cada frame.
- El pequeño (`headerLogo`) es **líder** y el grande (`heroLogo`) es **seguidor** con `IMITATION_DELAY_MS = 70ms` → efecto “imita” natural, no clon robótico.
- Misma lógica ponderada original: vigilar 40, parpadear 25, sospechar 20, alerta 10, centrar 5.
- Para espejo instantáneo pon `imitationDelayMs: 0` en `src/App.tsx:14`.

IDs preservados (`headerPill`, `pill`, etc.) para que la query `[id$="Pill"]` siga funcionando. Componente `SomnguardLogoSync` en `src/components/SomnguardLogo.tsx:34`.

### 3. Auth listo para backend + validaciones completas
**Validaciones (`src/utils/validation.ts`):**
- Nombre: `^[A-Za-zÁÉÍÓÚÜÑ\s]{3,60}$`
- Email: lowercased + `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`
- Contraseña: 8-20, sin espacios, mayúscula + minúscula + número + símbolo → igual que `js/app.js:253`
- Sanitización en vivo: nombre solo letras, email sin espacios/lowercase, password sin espacios (como `js/app.js:275-295`)
- Errores inline por campo, clases `input-invalid` / `input-valid`, `aria-live`, focus/autoFocus, hint y strength bar.

**Espera de datos para backend (`src/services/api.ts`):**
```ts
VITE_API_URL=http://localhost:3000/api  // .env
VITE_USE_MOCK=true                       // false = fetch real
```
- `loginApi`, `registerApi`, `forgotPasswordApi`, `fetchDashboardStats` ya están firmados para endpoints REST (`/auth/login` etc.).
- Si `VITE_API_URL` vacío → modo MOCK con `localStorage` (`somnguard_mock_users`, `somnguard_user`, `somnguard_token`).
- Cuando tengas backend solo cambia `.env` y descomenta el `request()` — sin tocar componentes.

**AuthContext (`src/context/AuthContext.tsx`):**
- `login()` / `register()` / `forgot()` / `logout()` async con loading + `try/catch`.
- Persiste usuario/token en `localStorage`, auto-hidrata al recargar, expone `isAuthenticated`.

**Modales (`src/components/modals/AuthModals.tsx`):**
- Botón con spinner + disabled, mensajes de error del backend, toast success.
- Cerrar con ESC, click fuera, o X; body `overflow: hidden`; switch entre modales con 180ms delay (como original `switchModal`).
- Toggle ojo para passwords, indicador de fuerza con color.

**Dashboard (`src/components/Dashboard.tsx`):**
- Canvas línea (somnolencia) y barras (alertas) sin librerías, igual que `js/app.js:593-724` + `resize` listener y `devicePixelRatio`.
- Datos vía `fetchDashboardStats()` mock/real.

### 4. Poderes extra de buena página
- Toasts, a11y labels, `autocomplete`, `required`, `noValidate` + validación manual, sanitización maxima longitud, debounce implícito por `touched`.
- Header sticky blur, hero pulse, responsive 968px/640px, PDF descarga igual que original.

## Cómo correr
```bash
cd "C:\Users\rodri\Documents\web somngurad\somnguard-web"
npm install        # ya hecho
npm run dev        # http://localhost:5173
npm run build      # genera dist/
npm run preview    # previsualiza build
```

## Conectar backend real (paso a paso)
1. Copia `.env.example` a `.env` y pon tu URL:
```
VITE_API_URL=https://tu-backend.com/api
VITE_USE_MOCK=false
```
2. Backend debe exponer:
```
POST /auth/login    { email, password } -> { name, email, token }
POST /auth/register { name, email, password } -> { name, email, token }
POST /auth/forgot   { email } -> { message }
GET  /dashboard/stats -> { somnolenceWeek, alertsMonth, history }
```
3. En `src/services/api.ts` ya está el `request()` genérico con `Authorization: Bearer <token>`. Solo descomenta si hace falta y elimina rama mock.
4. `npm run dev` → login/registro ya golpean tu API. Los estados de carga/validación quedan iguales.

## Estructura
```
src/
  components/
    Header.tsx
    Hero.tsx
    Dashboard.tsx
    SomnguardLogo.tsx
    Toast.tsx
    modals/AuthModals.tsx
  context/AuthContext.tsx
  hooks/useSyncedLogoAnimation.ts
  services/api.ts
  utils/validation.ts
  styles/globals.css
  App.tsx
  main.tsx
public/SOMNGUARD_APK_EN_PROCESO.pdf
.env.example / .env
```

## Notas
- Logo modal es estático (`SomnguardLogoStatic`) para no duplicar animación fuera de hero/header.
- Para cambiar el delay de imitación: `src/App.tsx:14` o `src/hooks/useSyncedLogoAnimation.ts:19`.
