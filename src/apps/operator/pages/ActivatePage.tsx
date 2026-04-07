// src/apps/operator/pages/ActivatePage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { operatorApi } from '../../../services/api';
import { useOperatorAuth } from '../../../stores/operatorAuth';

export default function ActivatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useOperatorAuth();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [operatorName, setOperatorName] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setErrorMsg('El link de activación es inválido. Pedile al administrador que genere un nuevo QR.');
      return;
    }

    operatorApi.activate(token)
      .then((res: any) => {
        setSession({
          token,
          deviceId:     res.device.id,
          operatorName: res.device.operatorName,
          companyName:  res.company.name,
        });
        setOperatorName(res.device.operatorName);
        setStatus('success');
        // Redirigir al home después de 1.5s para que vea el mensaje de bienvenida
        setTimeout(() => navigate('/operator', { replace: true }), 1500);
      })
      .catch((e: Error) => {
        setStatus('error');
        setErrorMsg(e.message);
      });
  }, []);

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes checkPop {
          0%   { transform: scale(0); opacity: 0; }
          70%  { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg-base); font-family: var(--font-sans); }
      `}</style>

      <div style={{
        minHeight: '100vh', background: 'var(--bg-base)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'var(--space-6)',
      }}>
        <div style={{
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-10)', maxWidth: '380px', width: '100%',
          textAlign: 'center', boxShadow: 'var(--shadow-md)',
          border: '1px solid var(--border-subtle)',
          animation: 'fadeUp 0.4s ease both',
        }}>

          {/* Logo */}
          <div style={{
            fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)',
            letterSpacing: '-0.5px', marginBottom: 'var(--space-8)',
          }}>
            F · Friese
          </div>

          {/* Loading */}
          {status === 'loading' && (
            <>
              <div style={{
                width: '56px', height: '56px',
                border: '3px solid var(--border-subtle)',
                borderTopColor: 'var(--color-primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                margin: '0 auto var(--space-5)',
              }} />
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                Activando dispositivo
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Verificando tu token de acceso...
              </p>
            </>
          )}

          {/* Éxito */}
          {status === 'success' && (
            <>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: '#D1FAE5', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                margin: '0 auto var(--space-5)',
                animation: 'checkPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
              }}>
                <span style={{ fontSize: '28px' }}>✓</span>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                ¡Bienvenido, {operatorName}!
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Dispositivo activado. Redirigiendo...
              </p>
            </>
          )}

          {/* Error */}
          {status === 'error' && (
            <>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: '#FEE2E2', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                margin: '0 auto var(--space-5)', fontSize: '28px',
              }}>
                ✕
              </div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
                Activación fallida
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-5)' }}>
                {errorMsg}
              </p>
              <div style={{
                background: 'var(--bg-base)', borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)', fontSize: '13px', color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}>
                Pedile al administrador que genere un nuevo código QR desde el panel.
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}