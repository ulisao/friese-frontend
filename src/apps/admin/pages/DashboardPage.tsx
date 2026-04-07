// src/apps/admin/pages/DashboardPage.tsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../../services/api';
import { useAdminAuth } from '../../../stores/adminAuth';
import type { ShipmentStatus } from '../../../types';

// ─── Helpers ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; color: string; bg: string }> = {
  PENDING_EVIDENCE: { label: 'Preparando',     color: '#6B7280', bg: '#F3F4F6' },
  IN_TRANSIT:       { label: 'En camino',       color: '#B45309', bg: '#FEF3C7' },
  DELIVERED:        { label: 'Entregado',        color: '#1D4ED8', bg: '#DBEAFE' },
  CLOSED:           { label: 'Confirmado',       color: '#2D6A4F', bg: '#D1FAE5' },
  DISPUTE:          { label: 'En disputa',       color: '#B91C1C', bg: '#FEE2E2' },
  DISPUTE_RESOLVED: { label: 'Resuelto',         color: '#6B7280', bg: '#F3F4F6' },
};

const FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: '',                label: 'Todos' },
  { value: 'PENDING_EVIDENCE', label: 'Preparando' },
  { value: 'IN_TRANSIT',       label: 'En camino' },
  { value: 'DELIVERED',        label: 'Entregado' },
  { value: 'CLOSED',           label: 'Confirmado' },
  { value: 'DISPUTE',          label: 'En disputa' },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

// ─── Componentes internos ────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px',
      borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 500,
      color: cfg.color, background: cfg.bg, whiteSpace: 'nowrap',
    }}>
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-5)', border: '1px solid var(--border-subtle)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
        {label}
      </p>
      <p style={{ fontSize: '28px', fontWeight: 700, color, letterSpacing: '-0.5px' }}>
        {value}
      </p>
    </div>
  );
}

// ─── Página ──────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { session } = useAdminAuth();
  const navigate = useNavigate();

  const [shipments, setShipments] = useState<any[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [filter, setFilter]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [delivering, setDelivering] = useState<string | null>(null);

  const fetchShipments = useCallback(async (p = 1, status = '') => {
    if (!session) return;
    setLoading(true);
    try {
      const res: any = await adminApi.getShipments(session.token, { page: p, status: status || undefined });
      setShipments(res.data);
      setTotal(res.total);
      setPage(res.page);
      setPages(res.pages);
    } catch {
      // silencioso
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => { fetchShipments(1, filter); }, [filter]);

  const handleMarkDelivered = async (shipmentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!session) return;
    setDelivering(shipmentId);
    try {
      await adminApi.markDelivered(session.token, shipmentId);
      fetchShipments(page, filter);
    } catch {
      // silencioso
    } finally {
      setDelivering(null);
    }
  };

  // Stats rápidas calculadas desde los datos cargados
  const stats = {
    total:     total,
    transit:   shipments.filter(s => s.status === 'IN_TRANSIT').length,
    delivered: shipments.filter(s => s.status === 'DELIVERED').length,
    dispute:   shipments.filter(s => s.status === 'DISPUTE').length,
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        tr:hover td { background: var(--bg-base) !important; }
      `}</style>

      <div style={{ animation: 'fadeUp 0.3s ease both' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-8)' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
              Envíos
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {total} envío{total !== 1 ? 's' : ''} en total
            </p>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-4)', marginBottom: 'var(--space-6)',
        }}>
          <StatCard label="Total"         value={stats.total}     color="var(--text-primary)" />
          <StatCard label="En camino"     value={stats.transit}   color="#B45309" />
          <StatCard label="Entregados"    value={stats.delivered} color="#1D4ED8" />
          <StatCard label="En disputa"    value={stats.dispute}   color="#B91C1C" />
        </div>

        {/* Filtros */}
        <div style={{
          display: 'flex', gap: 'var(--space-2)',
          marginBottom: 'var(--space-5)', flexWrap: 'wrap',
        }}>
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-full)',
                border: '1.5px solid',
                borderColor: filter === opt.value ? 'var(--color-primary)' : 'var(--border-default)',
                background: filter === opt.value ? 'var(--color-primary)' : '#fff',
                color: filter === opt.value ? '#fff' : 'var(--text-secondary)',
                fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 500,
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Tabla */}
        <div style={{
          background: '#fff', borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              Cargando...
            </div>
          ) : shipments.length === 0 ? (
            <div style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
              <p style={{ fontSize: '32px', marginBottom: 'var(--space-3)' }}>📭</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                No hay envíos{filter ? ' con ese estado' : ''}.
              </p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  {['Código', 'Destinatario', 'Productos', 'Estado', 'Fecha', 'Acciones'].map(col => (
                    <th key={col} style={{
                      padding: 'var(--space-3) var(--space-5)',
                      textAlign: 'left', fontSize: '12px', fontWeight: 600,
                      color: 'var(--text-tertiary)', textTransform: 'uppercase',
                      letterSpacing: '0.5px', background: 'var(--bg-base)',
                    }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shipments.map((s, i) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/app/shipments/${s.id}`)}
                    style={{
                      cursor: 'pointer',
                      borderBottom: i < shipments.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    }}
                  >
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: '13px',
                        fontWeight: 500, color: 'var(--text-primary)',
                      }}>
                        {s.trackingCode}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {s.destinatario}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                        {s.receiverEmail}
                      </p>
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)', fontSize: '14px', color: 'var(--text-secondary)' }}>
                      {s._count.items} producto{s._count.items !== 1 ? 's' : ''}
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      <StatusBadge status={s.status} />
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)', fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {formatDate(s.createdAt)}
                    </td>
                    <td style={{ padding: 'var(--space-4) var(--space-5)' }}>
                      {s.status === 'IN_TRANSIT' && (
                        <button
                          onClick={(e) => handleMarkDelivered(s.id, e)}
                          disabled={delivering === s.id}
                          style={{
                            padding: '5px 12px', background: '#DBEAFE',
                            color: '#1D4ED8', border: 'none',
                            borderRadius: 'var(--radius-sm)', fontSize: '12px',
                            fontWeight: 600, cursor: delivering === s.id ? 'wait' : 'pointer',
                            fontFamily: 'var(--font-sans)',
                            opacity: delivering === s.id ? 0.6 : 1,
                          }}
                        >
                          {delivering === s.id ? '...' : 'Marcar entregado'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Paginación */}
        {pages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'center',
            gap: 'var(--space-2)', marginTop: 'var(--space-5)',
          }}>
            <button
              onClick={() => fetchShipments(page - 1, filter)}
              disabled={page === 1}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)', background: '#fff',
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                opacity: page === 1 ? 0.4 : 1,
                fontFamily: 'var(--font-sans)', fontSize: '13px',
              }}
            >
              ← Anterior
            </button>
            <span style={{
              padding: '6px 14px', fontSize: '13px', color: 'var(--text-secondary)',
              display: 'flex', alignItems: 'center',
            }}>
              {page} / {pages}
            </span>
            <button
              onClick={() => fetchShipments(page + 1, filter)}
              disabled={page === pages}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)', background: '#fff',
                cursor: page === pages ? 'not-allowed' : 'pointer',
                opacity: page === pages ? 0.4 : 1,
                fontFamily: 'var(--font-sans)', fontSize: '13px',
              }}
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>
    </>
  );
}