import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Dashboard } from './components/Dashboard';
import { AuthModals } from './components/modals/AuthModals';
import { useAuth } from './context/AuthContext';
import { useSyncedLogoAnimation } from './hooks/useSyncedLogoAnimation';
import { fetchDashboardStats, type DashboardStats } from './services/api';

type ModalType = 'login' | 'register' | 'forgot' | null;

export default function App() {
  const { user, isAuthenticated, login, register, forgot, logout } = useAuth();
  const [modal, setModal] = useState<ModalType>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  // Sincroniza el logo grande para que IMITE al pequeño con 70ms de delay (configurable)
  useSyncedLogoAnimation('headerLogo', 'heroLogo', { imitationDelayMs: 70 });

  useEffect(() => {
    let cancelled = false;
    if (isAuthenticated) {
      // Precarga stats (simulado o desde backend real cuando esté conectado)
      fetchDashboardStats().then((s) => {
        if (!cancelled) setStats(s);
      });
      // scroll suave al dashboard como en el original
      setTimeout(() => {
        document.getElementById('dashboardStatsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else {
      setStats(null);
    }
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  const openModal = (m: Exclude<ModalType, null>) => setModal(m);
  const closeModal = () => setModal(null);
  const switchModal = (to: Exclude<ModalType, null>) => {
    setModal(null);
    setTimeout(() => setModal(to), 180);
  };

  const handleLogout = () => {
    logout();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        onOpen={(m) => openModal(m)}
        onLogout={handleLogout}
      />

      {!isAuthenticated ? (
        <Hero />
      ) : (
        user && stats && <Dashboard user={user} stats={stats} />
      )}

      {/* Mientras carga stats tras login, mostrar placeholder sutil */}
      {isAuthenticated && !stats && (
        <section className="dashboard" aria-busy="true">
          <div className="dashboard-container">
            <aside className="dashboard-sidebar">
              <div className="dashboard-user">
                <h2>Bienvenido, {user?.name}</h2>
                <p>{user?.email}</p>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Cargando datos...</p>
            </aside>
            <div className="dashboard-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 320, color: 'var(--text-muted)' }}>
              Preparando panel...
            </div>
          </div>
        </section>
      )}

      <AuthModals
        open={modal}
        onClose={closeModal}
        onSwitch={switchModal}
        onLogin={login}
        onRegister={register}
        onForgot={forgot}
      />
    </>
  );
}
