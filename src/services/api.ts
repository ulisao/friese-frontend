// src/services/api.ts
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    const err = new Error(data.error ?? 'Error desconocido');
    (err as any).status = res.status;
    throw err;
  }

  return data as T;
}

// ---------------------------------------------------------------------------
// Receptor
// ---------------------------------------------------------------------------

export const receiverApi = {
  getTracking: (code: string, token: string) =>
    request(`/tracking/${code}?token=${token}`),

  confirm: (shipmentId: string, token: string) =>
    request(`/shipments/${shipmentId}/confirm?token=${token}`, {
      method: 'POST'
    }),

  initiateDispute: (shipmentId: string, token: string) =>
    request(`/shipments/${shipmentId}/complaint?token=${token}`, {
      method: 'POST'
    }),

  uploadComplaintPhoto: (shipmentId: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return fetch(`${BASE_URL}/shipments/${shipmentId}/complaint/photo`, {
      method: 'POST',
      body: form,
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al subir la foto');
      return data;
    });
  },
};

// ---------------------------------------------------------------------------
// Admin — auth
// ---------------------------------------------------------------------------

export const adminApi = {
  register: (body: { name: string; email: string; password: string }) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  getShipments: (token: string, params?: { status?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    return request(`/shipments?${qs}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  markDelivered: (token: string, shipmentId: string) =>
    request(`/admin/shipments/${shipmentId}/deliver`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    }),

  getDevices: (token: string) =>
    request('/admin/devices', {
      headers: { Authorization: `Bearer ${token}` }
    }),

  createDevice: (token: string, body: { operatorName: string }) =>
    request('/admin/devices', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(body)
    }),

  revokeDevice: (token: string, deviceId: string) =>
    request(`/admin/devices/${deviceId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    }),
};

// ---------------------------------------------------------------------------
// Operario
// ---------------------------------------------------------------------------

export const operatorApi = {
  activate: (token: string) =>
    request(`/auth/activate?token=${token}`),

  createShipment: (authToken: string, body: object) =>
    request('/shipments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(body)
    }),

  uploadEvidence: (authToken: string, shipmentId: string, itemId: string, file: File, hash: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('hash', hash);
    form.append('metadata', JSON.stringify({}));
    return fetch(`${BASE_URL}/shipments/${shipmentId}/evidence?itemId=${itemId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: form,
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al subir evidencia');
      return data;
    });
  },

  finalize: (authToken: string, shipmentId: string) =>
    request(`/shipments/${shipmentId}/finalize`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` }
    }),
};