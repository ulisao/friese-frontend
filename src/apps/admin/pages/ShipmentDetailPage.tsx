// src/apps/admin/pages/ShipmentDetailPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminApi, receiverApi } from '../../../services/api';
import { useAdminAuth } from '../../../stores/adminAuth';
import type { TrackingData, ShipmentStatus } from '../../../types';

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; color: string; bg: string; icon: string }> = {
  PENDING_EVIDENCE: { label: 'Preparando',     color: '#6B7280', bg: '#F3F4F6', icon: '⏳' },
  IN_TRANSIT:       { label: 'En camino',       color: '#B45309', bg: '#FEF3C7', icon: '🚚' },
  DELIVERED:        { label: 'Entregado',        color: '#1D4ED8', bg: '#DBEAFE', icon: '📬' },
  CLOSED:           { label: 'Confirmado',       color: '#2D6A4F', bg: '#D1FAE5', icon: '✅' },
  DISPUTE:          { label: 'En disputa',       color: '#B91C1C', bg: '#FEE2E2', icon: '⚠️' },
  DISPUTE_RESOLVED: { label: 'Resuelto',         color: '#6B7280', bg: '#F3F4F6', icon: '🔒' },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('es-AR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useAdminAuth();
  const navigate = useNavigate();

  const [data, setData]         = useState<TrackingData | null>(null);
  const [loading, setLoading]   = useState(true);
  const [delivering, setDelivering] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [receiverToken, setReceiverToken] = useState('');

  useEffect(() => {
    if (!id || !session) return;
    // Primero obtenemos el tracking code desde la lista
    adminApi.getShipments(session.token, {})
      .then((res: any) => {
        const s = res.data.find((x: any) => x.id === id);
        if (s) {
          setTrackingCode(s.trackingCode);
          // El admin necesita el receiverLink token para ver el detalle completo
          // Por ahora mostramos lo que tenemos desde la lista + llamada al tracking
        }
      })
      .catch(() => {});
    setLoading(false);
  }, [id, session]);

  const handleMarkDelivered = async () => {
    if (!session || !id) return;
    setDelivering(true);
    try {
      await adminApi.markDelivered(session.token, id);
      navigate('/app');
    } catch {
      // silencioso
    } finally {
      setDelivering(false);
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)' }}>
      Cargando...
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{ animation: 'fadeUp 0.3s ease both', maxWidth: '800px' }}>

        <button
          onClick={() => navigate('/app')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)',
            fontSize: '14px', marginBottom: 'var(--space-5)', padding: 0,
          }}
        >
          ← Volver a envíos
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>
              Detalle del envío
            </h1>
            {trackingCode && (
              <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                {trackingCode}
              </p>
            )}
          </div>

          <button
            onClick={handleMarkDelivered}
            disabled={delivering}
            style={{
              padding: 'var(--space-3) var(--space-5)',
              background: '#DBEAFE', color: '#1D4ED8',
              border: 'none', borderRadius: 'var(--radius-md)',
              fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600,
              cursor: delivering ? 'wait' : 'pointer',
              opacity: delivering ? 0.6 : 1,
            }}
          >
            {delivering ? 'Marcando...' : '📬 Marcar como entregado'}
          </button>
        </div>

        <div style={{
          background: '#fff', borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-8)', border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)', textAlign: 'center',
          color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.8,
        }}>
          <p style={{ fontSize: '32px', marginBottom: 'var(--space-4)' }}>🔗</p>
          <p style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
            Vista completa del envío
          </p>
          <p>
            El detalle completo con fotos y audit log está disponible en el portal de tracking del receptor.<br />
            El link de tracking se envía automáticamente por email cuando el operario finaliza la carga.
          </p>
        </div>

      </div>
    </>
  );
}