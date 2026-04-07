// src/apps/receiver/pages/TrackingPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { receiverApi } from '../../../services/api';
import type { TrackingData, ShipmentStatus } from '../../../types';

// ─── Helpers ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ShipmentStatus, {
  label: string;
  color: string;
  bg: string;
  icon: string;
  canAct: boolean;
}> = {
  PENDING_EVIDENCE: { label: 'Preparando',       color: '#6B7280', bg: '#F3F4F6', icon: '⏳', canAct: false },
  IN_TRANSIT:       { label: 'En camino',         color: '#B45309', bg: '#FEF3C7', icon: '🚚', canAct: true  },
  DELIVERED:        { label: 'Entregado',          color: '#1D4ED8', bg: '#DBEAFE', icon: '📬', canAct: true  },
  CLOSED:           { label: 'Confirmado',         color: '#2D6A4F', bg: '#D1FAE5', icon: '✅', canAct: false },
  DISPUTE:          { label: 'Reclamo en curso',   color: '#B91C1C', bg: '#FEE2E2', icon: '⚠️', canAct: false },
  DISPUTE_RESOLVED: { label: 'Reclamo resuelto',   color: '#6B7280', bg: '#F3F4F6', icon: '🔒', canAct: false },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ─── Componentes internos ────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '6px 14px', borderRadius: 'var(--radius-full)',
      fontSize: '13px', fontWeight: 500,
      color: cfg.color, backgroundColor: cfg.bg,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

function EvidencePhoto({ url, hash }: { url: string; hash: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <img
        src={url}
        alt="Evidencia"
        onClick={() => setExpanded(true)}
        style={{
          width: '100%', aspectRatio: '4/3', objectFit: 'cover',
          borderRadius: 'var(--radius-md)', cursor: 'zoom-in',
          border: '1px solid var(--border-subtle)',
          transition: 'transform var(--transition-fast)',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.01)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      />
      <div style={{
        marginTop: '6px', fontSize: '10px', color: 'var(--text-tertiary)',
        fontFamily: 'var(--font-mono)', wordBreak: 'break-all',
        padding: '4px 6px', background: 'var(--bg-subtle)',
        borderRadius: 'var(--radius-sm)',
      }}>
        SHA-256: {hash}
      </div>

      {expanded && (
        <div
          onClick={() => setExpanded(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, cursor: 'zoom-out', padding: '24px',
          }}
        >
          <img src={url} alt="Evidencia ampliada" style={{
            maxWidth: '100%', maxHeight: '90vh', borderRadius: 'var(--radius-md)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }} />
        </div>
      )}
    </div>
  );
}

function ItemCard({ item }: { item: TrackingData['items'][0] }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)',
      overflow: 'hidden', background: 'var(--bg-surface)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', padding: 'var(--space-4) var(--space-5)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'var(--font-sans)', textAlign: 'left',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '15px' }}>
            {item.descripcion}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {item.cantidad} unidades
            {item.lote && ` · Lote ${item.lote}`}
            {item.marca && ` · ${item.marca}`}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '12px', color: 'var(--text-tertiary)',
            background: 'var(--bg-subtle)', padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
          }}>
            {item.evidence.length} foto{item.evidence.length !== 1 ? 's' : ''}
          </span>
          <span style={{
            fontSize: '18px', color: 'var(--text-tertiary)',
            transform: open ? 'rotate(180deg)' : 'rotate(0)',
            transition: 'transform var(--transition-fast)',
            display: 'inline-block',
          }}>⌄</span>
        </div>
      </button>

      {open && item.evidence.length > 0 && (
        <div style={{
          padding: 'var(--space-4)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 'var(--space-3)',
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-base)',
        }}>
          {item.evidence.map(ev => (
            <EvidencePhoto key={ev.id} url={ev.url} hash={ev.hash} />
          ))}
        </div>
      )}

      {open && item.evidence.length === 0 && (
        <div style={{
          padding: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)',
          fontSize: '13px', color: 'var(--text-tertiary)', textAlign: 'center',
        }}>
          Sin fotos de evidencia
        </div>
      )}
    </div>
  );
}

// ─── Página principal ────────────────────────────────────────────────────────

export default function TrackingPage() {
  const { code } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!code || !token) { setError('Link inválido.'); setLoading(false); return; }
    receiverApi.getTracking(code, token)
      .then((d: any) => setData(d))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [code, token]);

  const handleConfirm = async () => {
    if (!data) return;
    setConfirming(true);
    try {
      await receiverApi.confirm(data.id, token);
      setConfirmed(true);
      setData(prev => prev ? { ...prev, status: 'CLOSED' } : prev);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setConfirming(false);
    }
  };

  const handleDispute = () => {
    navigate(`/tracking/${code}/dispute?token=${token}&shipmentId=${data?.id}`);
  };

  // ── Loading ──
  if (loading) return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '40px', height: '40px', border: '3px solid var(--border-subtle)',
          borderTopColor: 'var(--color-primary)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
        }} />
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>
          Cargando tu envío...
        </p>
      </div>
    </div>
  );

  // ── Error ──
  if (error || !data) return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--space-6)',
    }}>
      <div style={{
        background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-10)', maxWidth: '400px', width: '100%',
        textAlign: 'center', boxShadow: 'var(--shadow-md)',
      }}>
        <div style={{ fontSize: '48px', marginBottom: 'var(--space-4)' }}>🔒</div>
        <h2 style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
          Link inválido
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
          {error ?? 'Este link de seguimiento no existe o ya no es válido.'}
        </p>
      </div>
    </div>
  );

  const statusCfg = STATUS_CONFIG[data.status];
  const canAct = statusCfg.canAct && !confirmed;

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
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
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <div style={{
            fontFamily: 'var(--font-sans)', fontWeight: 700,
            fontSize: '18px', color: '#FFFFFF', letterSpacing: '-0.3px',
          }}>
            F · Friese
          </div>
          <StatusBadge status={data.status} />
        </header>

        <main style={{
          maxWidth: '640px', margin: '0 auto',
          padding: 'var(--space-6) var(--space-4)',
          animation: 'fadeUp 0.4s ease both',
        }}>

          {/* Hero del envío */}
          <div style={{
            background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-6)', marginBottom: 'var(--space-5)',
            boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-subtle)',
          }}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                CÓDIGO DE SEGUIMIENTO
              </p>
              <p style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                {data.tracking_code}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div style={{ padding: 'var(--space-3)', background: 'var(--bg-base)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Para</p>
                <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginTop: '2px' }}>{data.destinatario}</p>
              </div>
              <div style={{ padding: 'var(--space-3)', background: 'var(--bg-base)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fecha</p>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {formatDate(data.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Productos */}
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <h3 style={{
              fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)',
              textTransform: 'uppercase', letterSpacing: '0.5px',
              marginBottom: 'var(--space-3)',
            }}>
              Productos ({data.items.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {data.items.map(item => <ItemCard key={item.id} item={item} />)}
            </div>
          </div>

          {/* Acciones */}
          {canAct && (
            <div style={{
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-6)', marginBottom: 'var(--space-5)',
              boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-subtle)',
            }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: 'var(--space-2)', color: 'var(--text-primary)' }}>
                ¿Recibiste tu pedido?
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-5)', lineHeight: 1.6 }}>
                Revisá los productos y confirmá si todo llegó en orden o reportá un problema.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-3)', flexDirection: 'column' }}>
                <button
                  onClick={handleConfirm}
                  disabled={confirming}
                  style={{
                    padding: 'var(--space-4)', borderRadius: 'var(--radius-md)',
                    background: 'var(--color-success)', color: '#FFFFFF',
                    border: 'none', fontFamily: 'var(--font-sans)',
                    fontSize: '15px', fontWeight: 600, cursor: confirming ? 'wait' : 'pointer',
                    opacity: confirming ? 0.7 : 1,
                    transition: 'opacity var(--transition-fast), transform var(--transition-fast)',
                  }}
                  onMouseEnter={e => !confirming && (e.currentTarget.style.transform = 'translateY(-1px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  {confirming ? 'Confirmando...' : '✅ Todo llegó bien'}
                </button>
                <button
                  onClick={handleDispute}
                  style={{
                    padding: 'var(--space-4)', borderRadius: 'var(--radius-md)',
                    background: 'transparent', color: 'var(--color-danger)',
                    border: '1.5px solid var(--color-danger)',
                    fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'background var(--transition-fast)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#FEF2F2')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  ⚠️ Hay un problema con mi pedido
                </button>
              </div>
            </div>
          )}

          {/* Estado cerrado / disputa */}
          {data.status === 'CLOSED' && (
            <div style={{
              background: '#F0FDF4', border: '1px solid #BBF7D0',
              borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)',
              textAlign: 'center', marginBottom: 'var(--space-5)',
            }}>
              <div style={{ fontSize: '32px', marginBottom: 'var(--space-3)' }}>✅</div>
              <p style={{ fontWeight: 600, color: 'var(--color-success)', fontSize: '15px' }}>
                Recepción confirmada
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Gracias por confirmar la entrega.
              </p>
            </div>
          )}

          {data.status === 'DISPUTE' && (
            <div style={{
              background: '#FFF7ED', border: '1px solid #FED7AA',
              borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)',
              textAlign: 'center', marginBottom: 'var(--space-5)',
            }}>
              <div style={{ fontSize: '32px', marginBottom: 'var(--space-3)' }}>⏳</div>
              <p style={{ fontWeight: 600, color: 'var(--color-warning)', fontSize: '15px' }}>
                Reclamo en proceso
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                La empresa ya fue notificada. Te contactarán a la brevedad.
              </p>
            </div>
          )}

          {/* Historial */}
          <div>
            <h3 style={{
              fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)',
              textTransform: 'uppercase', letterSpacing: '0.5px',
              marginBottom: 'var(--space-3)',
            }}>
              Historial
            </h3>
            <div style={{
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)', overflow: 'hidden',
            }}>
              {data.audit_logs.map((log, i) => (
                <div key={log.id} style={{
                  padding: 'var(--space-4) var(--space-5)',
                  borderBottom: i < data.audit_logs.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <StatusBadge status={log.toStatus} />
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                    {formatDate(log.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </main>

        <footer style={{
          textAlign: 'center', padding: 'var(--space-8)',
          color: 'var(--text-tertiary)', fontSize: '12px',
          fontFamily: 'var(--font-sans)',
        }}>
          Powered by <strong style={{ color: 'var(--text-secondary)' }}>Friese</strong>
        </footer>
      </div>
    </>
  );
}