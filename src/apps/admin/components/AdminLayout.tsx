// src/apps/admin/components/AdminLayout.tsx
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../../stores/adminAuth';

const NAV_ITEMS = [
  { path: '/app',         label: 'Envíos',   icon: '📦' },
  { path: '/app/devices', label: 'Operarios', icon: '📱' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, clearSession } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    clearSession();
    navigate('/app/login', { replace: true });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)', fontFamily: 'var(--font-sans)' }}>

      {/* Sidebar */}
      <aside style={{
        width: '220px', background: 'var(--color-primary)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{
          padding: 'var(--space-6) var(--space-5)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.4px' }}>
            F · Friese
          </div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px', marginTop: '4px', lineHeight: 1.3 }}>
            {session?.company.name}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: 'var(--space-4) var(--space-3)' }}>
          {NAV_ITEMS.map(item => {
            const active = item.path === '/app'
              ? location.pathname === '/app'
              : location.pathname.startsWith(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                style={{
                  width: '100%', padding: 'var(--space-3) var(--space-4)',
                  display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                  background: active ? 'rgba(255,255,255,0.12)' : 'transparent',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                  fontFamily: 'var(--font-sans)', fontSize: '14px',
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer', textAlign: 'left',
                  marginBottom: 'var(--space-1)',
                  transition: 'background var(--transition-fast), color var(--transition-fast)',
                }}
                onMouseEnter={e => !active && (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer del sidebar */}
        <div style={{
          padding: 'var(--space-4) var(--space-5)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginBottom: 'var(--space-2)' }}>
            {session?.company.email}
          </div>
          <button
            onClick={handleLogout}
            style={{
              background: 'none', border: 'none',
              color: 'rgba(255,255,255,0.4)', fontSize: '12px',
              cursor: 'pointer', fontFamily: 'var(--font-sans)', padding: 0,
              transition: 'color var(--transition-fast)',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
          >
            Cerrar sesión →
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main style={{ marginLeft: '220px', flex: 1, padding: 'var(--space-8)', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}