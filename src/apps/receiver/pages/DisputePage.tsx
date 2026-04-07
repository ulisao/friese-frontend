// src/apps/receiver/pages/DisputePage.tsx
import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { receiverApi } from '../../../services/api';

type Step = 'init' | 'token' | 'upload' | 'done';

export default function DisputePage() {
  const { code } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') ?? '';
  const shipmentId = searchParams.get('shipmentId') ?? '';

  const [step, setStep] = useState<Step>('init');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visualToken, setVisualToken] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleInitDispute = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: any = await receiverApi.initiateDispute(shipmentId, token);
      setVisualToken(res.visual_token);
      setStep('token');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
    setStep('upload');
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      await receiverApi.uploadComplaintPhoto(shipmentId, file);
      setStep('done');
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
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg-base); font-family: var(--font-sans); }
      `}</style>

      <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>

        {/* Header */}
        <header style={{
          background: 'var(--color-primary)', padding: 'var(--space-4) var(--space-6)',
          display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
        }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'rgba(255,255,255,0.1)', border: 'none',
              color: '#fff', borderRadius: 'var(--radius-sm)',
              padding: '6px 10px', cursor: 'pointer',
              fontFamily: 'var(--font-sans)', fontSize: '13px',
            }}
          >
            ← Volver
          </button>
          <span style={{ color: '#fff', fontWeight: 600, fontFamily: 'var(--font-sans)' }}>
            Iniciar reclamo
          </span>
        </header>

        <main style={{
          maxWidth: '480px', margin: '0 auto',
          padding: 'var(--space-6) var(--space-4)',
          animation: 'fadeUp 0.4s ease both',
        }}>

          {/* Paso 1 — confirmación */}
          {step === 'init' && (
            <div style={{
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-8)', boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-subtle)', textAlign: 'center',
            }}>
              <div style={{ fontSize: '48px', marginBottom: 'var(--space-4)' }}>⚠️</div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
                ¿Hay un problema con tu pedido?
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                Vas a iniciar un reclamo formal. El sistema te va a dar un código único que tenés que escribir en un papel y fotografiarlo junto al problema.
              </p>
              {error && (
                <div style={{
                  background: '#FEF2F2', border: '1px solid #FECACA',
                  borderRadius: 'var(--radius-md)', padding: 'var(--space-3)',
                  marginBottom: 'var(--space-4)', fontSize: '13px', color: 'var(--color-danger)',
                }}>
                  {error}
                </div>
              )}
              <button
                onClick={handleInitDispute}
                disabled={loading}
                style={{
                  width: '100%', padding: 'var(--space-4)',
                  background: 'var(--color-danger)', color: '#fff',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Iniciando...' : 'Iniciar reclamo'}
              </button>
            </div>
          )}

          {/* Paso 2 — mostrar token visual */}
          {step === 'token' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)', boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border-subtle)', textAlign: 'center',
              }}>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
                  Tu código de verificación
                </p>
                <div style={{
                  fontSize: '48px', fontWeight: 700, letterSpacing: '12px',
                  fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
                  padding: 'var(--space-4)', background: 'var(--bg-base)',
                  borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)',
                  border: '2px dashed var(--border-default)',
                }}>
                  {visualToken}
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  ⏱️ Este código vence en <strong>10 minutos</strong>
                </p>
              </div>

              <div style={{
                background: '#FFFBEB', border: '1px solid #FDE68A',
                borderRadius: 'var(--radius-xl)', padding: 'var(--space-5)',
              }}>
                <p style={{ fontWeight: 600, color: '#92400E', marginBottom: 'var(--space-3)', fontSize: '14px' }}>
                  📋 Instrucciones
                </p>
                <ol style={{ paddingLeft: '20px', color: '#78350F', fontSize: '13px', lineHeight: 1.8 }}>
                  <li>Anotá el código <strong>{visualToken}</strong> en un papel</li>
                  <li>Poné el papel junto al problema visible en el pedido</li>
                  <li>Sacá una foto clara donde se vea el código y el daño</li>
                  <li>Subí la foto en el siguiente paso</li>
                </ol>
              </div>

              <label style={{
                display: 'block', padding: 'var(--space-4)',
                background: 'var(--color-primary)', color: '#fff',
                borderRadius: 'var(--radius-md)', textAlign: 'center',
                fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 600,
                cursor: 'pointer',
              }}>
                📷 Subir foto del reclamo
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          )}

          {/* Paso 3 — preview y confirmar upload */}
          {step === 'upload' && preview && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-4)', boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border-subtle)',
              }}>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
                  Vista previa de tu foto
                </p>
                <img
                  src={preview}
                  alt="Preview"
                  style={{
                    width: '100%', borderRadius: 'var(--radius-md)',
                    maxHeight: '300px', objectFit: 'cover',
                  }}
                />
              </div>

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
                onClick={handleUpload}
                disabled={loading}
                style={{
                  padding: 'var(--space-4)', background: 'var(--color-danger)',
                  color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Enviando...' : 'Confirmar y enviar reclamo'}
              </button>
              <button
                onClick={() => { setFile(null); setPreview(null); setStep('token'); }}
                style={{
                  padding: 'var(--space-3)', background: 'transparent',
                  color: 'var(--text-secondary)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-sans)',
                  fontSize: '14px', cursor: 'pointer',
                }}
              >
                Sacar otra foto
              </button>
            </div>
          )}

          {/* Paso 4 — éxito */}
          {step === 'done' && (
            <div style={{
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-10)', boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-subtle)', textAlign: 'center',
            }}>
              <div style={{ fontSize: '56px', marginBottom: 'var(--space-4)' }}>📨</div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
                Reclamo enviado
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                Tu reclamo fue registrado correctamente. La empresa ya fue notificada y te contactará a la brevedad.
              </p>
              <button
                onClick={() => navigate(`/tracking/${code}?token=${token}`)}
                style={{
                  padding: 'var(--space-3) var(--space-6)',
                  background: 'var(--color-primary)', color: '#fff',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '14px',
                  fontWeight: 500, cursor: 'pointer',
                }}
              >
                Ver mi envío
              </button>
            </div>
          )}

        </main>
      </div>
    </>
  );
}