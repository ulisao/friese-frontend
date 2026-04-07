// src/apps/operator/pages/NewShipmentPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOperatorAuth } from '../../../stores/operatorAuth';
import { operatorApi } from '../../../services/api';

// ─── Tipos locales ────────────────────────────────────────────────────────────

interface ProductoForm {
  descripcion: string;
  cantidad:    string;
  lote:        string;
  marca:       string;
  material:    string;
}

interface CreatedItem {
  id:          string;
  descripcion: string;
  cantidad:    number;
  photos:      File[];
  uploaded:    boolean;
}

type Step = 'form' | 'photos' | 'done';

const emptyProducto = (): ProductoForm => ({
  descripcion: '', cantidad: '', lote: '', marca: '', material: ''
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function sha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// ─── Componentes internos ─────────────────────────────────────────────────────

function StepIndicator({ step }: { step: Step }) {
  const steps = [
    { key: 'form',   label: 'Datos' },
    { key: 'photos', label: 'Fotos' },
    { key: 'done',   label: 'Listo' },
  ];
  const currentIndex = steps.findIndex(s => s.key === step);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
      {steps.map((s, i) => (
        <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flex: i < steps.length - 1 ? 1 : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: i <= currentIndex ? 'var(--color-primary)' : 'var(--bg-subtle)',
              color: i <= currentIndex ? '#fff' : 'var(--text-tertiary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: 600,
              transition: 'background var(--transition-base)',
            }}>
              {i < currentIndex ? '✓' : i + 1}
            </div>
            <span style={{
              fontSize: '10px', fontWeight: 500,
              color: i <= currentIndex ? 'var(--text-primary)' : 'var(--text-tertiary)',
            }}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              flex: 1, height: '1px', marginBottom: '16px',
              background: i < currentIndex ? 'var(--color-primary)' : 'var(--border-subtle)',
              transition: 'background var(--transition-base)',
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

function InputField({
  label, value, onChange, placeholder, type = 'text', required = false
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
        {label} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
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
          color: 'var(--text-primary)', background: 'var(--bg-surface)',
          outline: 'none', transition: 'border-color var(--transition-fast)',
          WebkitAppearance: 'none',
        }}
        onFocus={e => (e.target.style.borderColor = 'var(--color-primary)')}
        onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
      />
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function NewShipmentPage() {
  const { session } = useOperatorAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Paso 1 — datos del envío
  const [email, setEmail]             = useState('');
  const [destinatario, setDestinatario] = useState('');
  const [productos, setProductos]     = useState<ProductoForm[]>([emptyProducto()]);

  // Paso 2 — fotos por item
  const [shipmentId, setShipmentId]   = useState('');
  const [items, setItems]             = useState<CreatedItem[]>([]);
  const [uploadingItem, setUploadingItem] = useState<string | null>(null);

  // ── Paso 1: crear envío ───────────────────────────────────────────────────

  const handleCreateShipment = async () => {
    setError(null);

    if (!email || !destinatario) {
      setError('Email y destinatario son obligatorios.'); return;
    }
    if (productos.some(p => !p.descripcion || !p.cantidad)) {
      setError('Todos los productos necesitan descripción y cantidad.'); return;
    }

    setLoading(true);
    try {
      const res: any = await operatorApi.createShipment(session!.token, {
        email,
        destinatario,
        productos: productos.map(p => ({
          descripcion: p.descripcion,
          cantidad:    parseInt(p.cantidad),
          lote:        p.lote || undefined,
          marca:       p.marca || undefined,
          material:    p.material || undefined,
        }))
      });

      setShipmentId(res.shipment_id);
      setItems(res.items.map((item: any) => ({
        id:          item.id,
        descripcion: item.descripcion,
        cantidad:    item.cantidad,
        photos:      [],
        uploaded:    false,
      })));
      setStep('photos');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Paso 2: subir fotos ───────────────────────────────────────────────────

  const handleAddPhoto = (itemId: string, file: File) => {
    setItems(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, photos: [...item.photos, file] }
        : item
    ));
  };

  const handleRemovePhoto = (itemId: string, index: number) => {
    setItems(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, photos: item.photos.filter((_, i) => i !== index) }
        : item
    ));
  };

  const handleUploadItem = async (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item || item.photos.length === 0) {
      setError('Agregá al menos una foto para este producto.'); return;
    }

    setUploadingItem(itemId);
    setError(null);

    try {
      for (const photo of item.photos) {
        const hash = await sha256(photo);
        await operatorApi.uploadEvidence(session!.token, shipmentId, itemId, photo, hash);
      }
      setItems(prev => prev.map(i =>
        i.id === itemId ? { ...i, uploaded: true } : i
      ));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploadingItem(null);
    }
  };

  const handleFinalize = async () => {
    const pending = items.filter(i => !i.uploaded);
    if (pending.length > 0) {
      setError(`Falta subir las fotos de: ${pending.map(i => i.descripcion).join(', ')}`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await operatorApi.finalize(session!.token, shipmentId);
      setStep('done');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg-base); font-family: var(--font-sans); }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>

      <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>

        {/* Header */}
        <header style={{
          background: 'var(--color-primary)',
          padding: 'var(--space-4) var(--space-5)',
          display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          {step !== 'done' && (
            <button
              onClick={() => step === 'form' ? navigate('/operator') : setStep('form')}
              style={{
                background: 'rgba(255,255,255,0.1)', border: 'none',
                color: '#fff', borderRadius: 'var(--radius-sm)',
                padding: '6px 10px', cursor: 'pointer',
                fontFamily: 'var(--font-sans)', fontSize: '13px',
              }}
            >
              ← Volver
            </button>
          )}
          <span style={{ color: '#fff', fontWeight: 600, fontSize: '15px' }}>
            Nuevo envío
          </span>
        </header>

        <main style={{
          maxWidth: '480px', margin: '0 auto',
          padding: 'var(--space-5) var(--space-4)',
          animation: 'fadeUp 0.3s ease both',
        }}>

          <StepIndicator step={step} />

          {/* Error global */}
          {error && (
            <div style={{
              background: '#FEF2F2', border: '1px solid #FECACA',
              borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)',
              marginBottom: 'var(--space-4)', fontSize: '13px', color: 'var(--color-danger)',
            }}>
              {error}
            </div>
          )}

          {/* ── PASO 1: Formulario ── */}
          {step === 'form' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

              {/* Datos del receptor */}
              <div style={{
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-5)', border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)',
              }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Destinatario
                </h3>
                <InputField label="Nombre" value={destinatario} onChange={setDestinatario} placeholder="Juan Pérez" required />
                <InputField label="Email" value={email} onChange={setEmail} placeholder="juan@empresa.com" type="email" required />
              </div>

              {/* Productos */}
              <div style={{
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-5)', border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Productos
                  </h3>
                  <button
                    onClick={() => setProductos([...productos, emptyProducto()])}
                    style={{
                      background: 'var(--bg-subtle)', border: 'none',
                      borderRadius: 'var(--radius-sm)', padding: '4px 10px',
                      fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                      color: 'var(--text-primary)', fontFamily: 'var(--font-sans)',
                    }}
                  >
                    + Agregar
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                  {productos.map((p, i) => (
                    <div key={i} style={{
                      padding: 'var(--space-4)', background: 'var(--bg-base)',
                      borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)',
                      display: 'flex', flexDirection: 'column', gap: 'var(--space-3)',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          Producto {i + 1}
                        </span>
                        {productos.length > 1 && (
                          <button
                            onClick={() => setProductos(productos.filter((_, j) => j !== i))}
                            style={{
                              background: 'none', border: 'none', color: 'var(--color-danger)',
                              fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                            }}
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                      <InputField label="Descripción" value={p.descripcion} required
                        onChange={v => setProductos(productos.map((x, j) => j === i ? { ...x, descripcion: v } : x))}
                        placeholder="Ej: Tornillos M8" />
                      <InputField label="Cantidad" value={p.cantidad} type="number" required
                        onChange={v => setProductos(productos.map((x, j) => j === i ? { ...x, cantidad: v } : x))}
                        placeholder="100" />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                        <InputField label="Lote" value={p.lote}
                          onChange={v => setProductos(productos.map((x, j) => j === i ? { ...x, lote: v } : x))}
                          placeholder="A-01" />
                        <InputField label="Marca" value={p.marca}
                          onChange={v => setProductos(productos.map((x, j) => j === i ? { ...x, marca: v } : x))}
                          placeholder="Opcional" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateShipment}
                disabled={loading}
                style={{
                  padding: 'var(--space-4)', background: 'var(--color-primary)',
                  color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? 'Creando envío...' : 'Continuar →'}
              </button>
            </div>
          )}

          {/* ── PASO 2: Fotos ── */}
          {step === 'photos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Subí al menos una foto por cada producto antes de despachar.
              </p>

              {items.map(item => (
                <div key={item.id} style={{
                  background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
                  border: `1.5px solid ${item.uploaded ? 'var(--color-success)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-sm)', overflow: 'hidden',
                  transition: 'border-color var(--transition-base)',
                }}>
                  {/* Header del item */}
                  <div style={{
                    padding: 'var(--space-4) var(--space-5)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: item.uploaded ? '#F0FDF4' : 'var(--bg-surface)',
                    borderBottom: item.photos.length > 0 ? '1px solid var(--border-subtle)' : 'none',
                  }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
                        {item.descripcion}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                        {item.cantidad} unidades
                      </p>
                    </div>
                    {item.uploaded
                      ? <span style={{ color: 'var(--color-success)', fontSize: '20px' }}>✓</span>
                      : <span style={{
                          fontSize: '12px', color: 'var(--text-tertiary)',
                          background: 'var(--bg-subtle)', padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                        }}>
                          {item.photos.length} foto{item.photos.length !== 1 ? 's' : ''}
                        </span>
                    }
                  </div>

                  {/* Fotos agregadas */}
                  {item.photos.length > 0 && (
                    <div style={{
                      padding: 'var(--space-3)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 'var(--space-2)',
                      background: 'var(--bg-base)',
                    }}>
                      {item.photos.map((photo, idx) => (
                        <div key={idx} style={{ position: 'relative' }}>
                          <img
                            src={URL.createObjectURL(photo)}
                            alt={`Foto ${idx + 1}`}
                            style={{
                              width: '100%', aspectRatio: '1',
                              objectFit: 'cover', borderRadius: 'var(--radius-sm)',
                            }}
                          />
                          {!item.uploaded && (
                            <button
                              onClick={() => handleRemovePhoto(item.id, idx)}
                              style={{
                                position: 'absolute', top: '4px', right: '4px',
                                background: 'rgba(0,0,0,0.6)', border: 'none',
                                color: '#fff', borderRadius: '50%',
                                width: '20px', height: '20px',
                                fontSize: '10px', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                              }}
                            >✕</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Acciones del item */}
                  {!item.uploaded && (
                    <div style={{
                      padding: 'var(--space-3) var(--space-4)',
                      display: 'flex', gap: 'var(--space-2)',
                      borderTop: item.photos.length > 0 ? '1px solid var(--border-subtle)' : 'none',
                    }}>
                      <label style={{
                        flex: 1, padding: 'var(--space-3)',
                        background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)',
                        textAlign: 'center', fontSize: '13px', fontWeight: 500,
                        cursor: 'pointer', color: 'var(--text-primary)',
                        fontFamily: 'var(--font-sans)',
                      }}>
                        📷 Agregar foto
                        <input
                          type="file" accept="image/*" capture="environment"
                          style={{ display: 'none' }}
                          onChange={e => {
                            const f = e.target.files?.[0];
                            if (f) handleAddPhoto(item.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {item.photos.length > 0 && (
                        <button
                          onClick={() => handleUploadItem(item.id)}
                          disabled={uploadingItem === item.id}
                          style={{
                            flex: 1, padding: 'var(--space-3)',
                            background: 'var(--color-primary)', color: '#fff',
                            border: 'none', borderRadius: 'var(--radius-md)',
                            fontSize: '13px', fontWeight: 600, cursor: uploadingItem === item.id ? 'wait' : 'pointer',
                            opacity: uploadingItem === item.id ? 0.7 : 1,
                            fontFamily: 'var(--font-sans)',
                          }}
                        >
                          {uploadingItem === item.id ? 'Subiendo...' : 'Confirmar fotos'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Botón finalizar */}
              <button
                onClick={handleFinalize}
                disabled={loading || items.some(i => !i.uploaded)}
                style={{
                  padding: 'var(--space-4)', borderRadius: 'var(--radius-md)',
                  background: items.every(i => i.uploaded) ? 'var(--color-success)' : 'var(--bg-subtle)',
                  color: items.every(i => i.uploaded) ? '#fff' : 'var(--text-tertiary)',
                  border: 'none', fontFamily: 'var(--font-sans)',
                  fontSize: '16px', fontWeight: 600,
                  cursor: items.every(i => i.uploaded) ? 'pointer' : 'not-allowed',
                  opacity: loading ? 0.7 : 1,
                  transition: 'background var(--transition-base), color var(--transition-base)',
                }}
              >
                {loading ? 'Despachando...' : '🚚 Despachar envío'}
              </button>
            </div>
          )}

          {/* ── PASO 3: Listo ── */}
          {step === 'done' && (
            <div style={{
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-10)', textAlign: 'center',
              border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ fontSize: '64px', marginBottom: 'var(--space-4)' }}>🎉</div>
              <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
                ¡Envío despachado!
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                El receptor fue notificado por email. La empresa puede seguir el envío desde el panel de administración.
              </p>
              <button
                onClick={() => navigate('/operator')}
                style={{
                  padding: 'var(--space-4) var(--space-8)',
                  background: 'var(--color-primary)', color: '#fff',
                  border: 'none', borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-sans)', fontSize: '15px',
                  fontWeight: 600, cursor: 'pointer',
                }}
              >
                Nuevo envío
              </button>
            </div>
          )}

        </main>
      </div>
    </>
  );
}