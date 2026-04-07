// src/apps/admin/pages/AuthPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../../services/api';
import { useAdminAuth } from '../../../stores/adminAuth';

type Mode = 'login' | 'register';

function InputField({
  label, value, onChange, type = 'text', placeholder
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: 'var(--space-3) var(--space-4)',
          border: '1.5px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-sans)', fontSize: '15px',
          color: 'var(--text-primary)', background: '#fff',
          outline: 'none',
          transition: 'border-color var(--transition-fast)',
        }}
        onFocus={e => (e.target.style.borderColor = 'var(--color-primary)')}
        onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
      />
    </div>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const { setSession } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      let res: any;
      if (mode === 'login') {
        res = await adminApi.login({ email, password });
      } else {
        if (!name) { setError('El nombre es obligatorio.'); setLoading(false); return; }
        res = await adminApi.register({ name, email, password });
      }
      setSession({ token: res.token, company: res.company });
      navigate('/app', { replace: true });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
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
          width: '100%', maxWidth: '420px',
          animation: 'fadeUp 0.4s ease both',
        }}>

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
              F · Friese
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
              Panel de administración
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: '#fff', borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-8)', boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--border-subtle)',
          }}>

            {/* Tabs */}
            <div style={{
              display: 'flex', background: 'var(--bg-base)',
              borderRadius: 'var(--radius-md)', padding: '3px',
              marginBottom: 'var(--space-6)',
            }}>
              {(['login', 'register'] as Mode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(null); }}
                  style={{
                    flex: 1, padding: 'var(--space-2)',
                    background: mode === m ? '#fff' : 'transparent',
                    border: 'none', borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-sans)', fontSize: '13px',
                    fontWeight: mode === m ? 600 : 400,
                    color: mode === m ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    cursor: 'pointer',
                    boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {m === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {mode === 'register' && (
                <InputField label="Nombre de la empresa" value={name} onChange={setName} placeholder="Acme S.A." />
              )}
              <InputField label="Email" value={email} onChange={setEmail} type="email" placeholder="admin@empresa.com" />
              <InputField label="Contraseña" value={password} onChange={setPassword} type="password" placeholder="••••••••" />

              {error && (
                <div style={{
                  background: '#FEF2F2', border: '1px solid #FECACA',
                  borderRadius: 'var(--radius-md)', padding: 'var(--space-3)',
                  fontSize: '13px', color: 'var(--color-danger)',
                }}>
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  padding: 'var(--space-4)', marginTop: 'var(--space-2)',
                  background: 'var(--color-primary)', color: '#fff',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
                  transition: 'opacity var(--transition-fast)',
                }}
              >
                {loading
                  ? 'Cargando...'
                  : mode === 'login' ? 'Entrar' : 'Crear cuenta'
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}