// src/apps/admin/pages/DevicesPage.tsx
import { useState, useEffect, useRef } from 'react';
import { adminApi } from '../../../services/api';
import { useAdminAuth } from '../../../stores/adminAuth';
import QRCode from 'qrcode';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

export default function DevicesPage() {
  const { session } = useAdminAuth();

  const [devices, setDevices]       = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [operatorName, setOperatorName] = useState('');
  const [creating, setCreating]     = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [revoking, setRevoking]     = useState<string | null>(null);

  // QR modal
  const [qrToken, setQrToken]       = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl]   = useState<string | null>(null);
  const [qrName, setQrName]         = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchDevices = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res: any = await adminApi.getDevices(session.token);
      setDevices(res.data);
    } catch {
      // silencioso
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDevices(); }, []);

  const handleCreate = async () => {
    if (!operatorName.trim() || !session) return;
    setCreating(true);
    setError(null);
    try {
      const res: any = await adminApi.createDevice(session.token, { operatorName });
      // Generar QR con la URL de activación
      const activationUrl = `${window.location.origin}/operator/activate?token=${res.token}`;
      const dataUrl = await QRCode.toDataURL(activationUrl, {
        width: 300, margin: 2,
        color: { dark: '#111111', light: '#FFFFFF' }
      });
      setQrToken(res.token);
      setQrDataUrl(dataUrl);
      setQrName(operatorName);
      setOperatorName('');
      fetchDevices();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (deviceId: string) => {
    if (!session) return;
    setRevoking(deviceId);
    try {
      await adminApi.revokeDevice(session.token, deviceId);
      fetchDevices();
    } catch {
      // silencioso
    } finally {
      setRevoking(null);
    }
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `friese-qr-${qrName.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div style={{ animation: 'fadeUp 0.3s ease both' }}>

        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Operarios
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Generá códigos QR para registrar nuevos dispositivos.
          </p>
        </div>

        {/* Formulario nuevo operario */}
        <div style={{
          background: '#fff', borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)', border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--space-6)',
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 'var(--space-4)' }}>
            Nuevo operario
          </h3>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <input
              value={operatorName}
              onChange={e => setOperatorName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="Nombre del operario"
              style={{
                flex: 1, padding: 'var(--space-3) var(--space-4)',
                border: '1.5px solid var(--border-default)',
                borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-sans)',
                fontSize: '15px', color: 'var(--text-primary)',
                outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = 'var(--color-primary)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
            />
            <button
              onClick={handleCreate}
              disabled={creating || !operatorName.trim()}
              style={{
                padding: 'var(--space-3) var(--space-5)',
                background: 'var(--color-primary)', color: '#fff',
                border: 'none', borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600,
                cursor: creating || !operatorName.trim() ? 'not-allowed' : 'pointer',
                opacity: creating || !operatorName.trim() ? 0.5 : 1,
                whiteSpace: 'nowrap',
              }}
            >
              {creating ? 'Generando...' : '+ Generar QR'}
            </button>
          </div>
          {error && (
            <p style={{ fontSize: '13px', color: 'var(--color-danger)', marginTop: 'var(--space-2)' }}>
              {error}
            </p>
          )}
        </div>

        {/* Lista de devices */}
        <div style={{
          background: '#fff', borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '14px' }}>
              Cargando...
            </div>
          ) : devices.length === 0 ? (
            <div style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
              <p style={{ fontSize: '32px', marginBottom: 'var(--space-3)' }}>📱</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                Todavía no hay operarios registrados.
              </p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  {['Operario', 'Estado', 'Registrado', 'Acciones'].map(col => (
                    <th key={col} style={{
                      padding: 'var(--space-3) var(--space-5)', textAlign: 'left',
                      fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                      background: 'var(--bg-base)',
                    }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {devices.map((d, i) => (
                  <tr key={d.id} style={{
                    borderBottom: i < devices.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}>
                    <td style={{ padding: 'var(--space-4) var(--space-5)', fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                      {d.operatorName}
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      <span style={{
                        display: 'inline-block', padding: '3px 10px',
                        borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 500,
                        color: d.isActive ? '#2D6A4F' : '#B91C1C',
                        background: d.isActive ? '#D1FAE5' : '#FEE2E2',
                      }}>
                        {d.isActive ? 'Activo' : 'Revocado'}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {formatDate(d.createdAt)}
                      {d.revokedAt && (
                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-danger)', marginTop: '2px' }}>
                          Revocado el {formatDate(d.revokedAt)}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      {d.isActive && (
                        <button
                          onClick={() => handleRevoke(d.id)}
                          disabled={revoking === d.id}
                          style={{
                            padding: '5px 12px', background: '#FEE2E2',
                            color: '#B91C1C', border: 'none',
                            borderRadius: 'var(--radius-sm)', fontSize: '12px',
                            fontWeight: 600, cursor: revoking === d.id ? 'wait' : 'pointer',
                            fontFamily: 'var(--font-sans)',
                            opacity: revoking === d.id ? 0.6 : 1,
                          }}
                        >
                          {revoking === d.id ? '...' : 'Revocar acceso'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal QR */}
      {qrToken && qrDataUrl && (
        <div
          onClick={() => { setQrToken(null); setQrDataUrl(null); }}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 200, padding: 'var(--space-6)',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-8)', maxWidth: '380px', width: '100%',
              textAlign: 'center', boxShadow: 'var(--shadow-lg)',
              animation: 'modalIn 0.25s ease both',
            }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
              QR generado ✓
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)', lineHeight: 1.5 }}>
              Mostrále este código a <strong>{qrName}</strong> para que active su dispositivo.
            </p>

            <div style={{
              background: 'var(--bg-base)', borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-4)', display: 'inline-block',
              marginBottom: 'var(--space-5)', border: '1px solid var(--border-subtle)',
            }}>
              <img src={qrDataUrl} alt="QR de activación" style={{ display: 'block', width: '240px', height: '240px' }} />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <button
                onClick={handleDownloadQR}
                style={{
                  flex: 1, padding: 'var(--space-3)',
                  background: 'var(--color-primary)', color: '#fff',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Descargar QR
              </button>
              <button
                onClick={() => { setQrToken(null); setQrDataUrl(null); }}
                style={{
                  flex: 1, padding: 'var(--space-3)',
                  background: 'var(--bg-base)', color: 'var(--text-secondary)',
                  border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '14px', cursor: 'pointer',
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}