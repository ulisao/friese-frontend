// src/apps/operator/pages/OperatorHome.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOperatorAuth } from '../../../stores/operatorAuth';

export default function OperatorHome() {
  const { session, hydrated, hydrate, clearSession } = useOperatorAuth();
  const navigate = useNavigate();

  useEffect(() => { hydrate(); }, []);

  useEffect(() => {
    if (hydrated && !session) {
      navigate('/operator/activate', { replace: true });
    }
  }, [hydrated, session]);

  if (!hydrated || !session) return null;

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg-base); font-family: var(--font-sans); }
      `}</style>

      <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>

        {/* Header */}
        <header style={{
          background: 'var(--color-primary)',
          padding: 'var(--space-4) var(--space-5)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>F · Friese</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginTop: '2px' }}>
              {session.companyName}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 500 }}>
              {session.operatorName}
            </div>
            <button
              onClick={() => { clearSession(); navigate('/operator/activate', { replace: true }); }}
              style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
                fontSize: '11px', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                marginTop: '2px', padding: 0,
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <main style={{
          maxWidth: '480px', margin: '0 auto',
          padding: 'var(--space-6) var(--space-4)',
          animation: 'fadeUp 0.4s ease both',
        }}>

          <h1 style={{
            fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)',
            marginBottom: 'var(--space-2)', letterSpacing: '-0.4px',
          }}>
            ¿Qué vas a hacer?
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: 'var(--space-6)' }}>
            Seleccioná la operación que querés realizar.
          </p>

          {/* Acción principal */}
          <button
            onClick={() => navigate('/operator/shipment/new')}
            style={{
              width: '100%', padding: 'var(--space-6)',
              background: 'var(--color-primary)', color: '#fff',
              border: 'none', borderRadius: 'var(--radius-xl)',
              fontFamily: 'var(--font-sans)', cursor: 'pointer',
              textAlign: 'left', marginBottom: 'var(--space-3)',
              boxShadow: 'var(--shadow-md)',
              transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
          >
            <div style={{ fontSize: '28px', marginBottom: 'var(--space-3)' }}>📦</div>
            <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
              Nuevo envío
            </div>
            <div style={{ fontSize: '13px', opacity: 0.7, lineHeight: 1.5 }}>
              Registrá un despacho, cargá los productos y subí las fotos de evidencia.
            </div>
          </button>

        </main>
      </div>
    </>
  );
}