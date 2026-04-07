// src/types/index.ts

export type ShipmentStatus =
  | 'PENDING_EVIDENCE'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CLOSED'
  | 'DISPUTE'
  | 'DISPUTE_RESOLVED';

export type EvidenceType = 'DEPARTURE' | 'COMPLAINT';

export interface Evidence {
  id: string;
  url: string;
  hash: string;
  createdAt: string;
}

export interface ShipmentItem {
  id: string;
  descripcion: string;
  lote: string | null;
  cantidad: number;
  marca: string | null;
  material: string | null;
  evidence: Evidence[];
}

export interface AuditLog {
  id: string;
  fromStatus: ShipmentStatus | null;
  toStatus: ShipmentStatus;
  actor: string;
  timestamp: string;
}

export interface TrackingData {
  id: string;
  tracking_code: string;
  status: ShipmentStatus;
  destinatario: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  items: ShipmentItem[];
  complaint_evidence: Evidence[];
  audit_logs: AuditLog[];
}

// Auth
export interface Company {
  id: string;
  email: string;
  name: string;
}

export interface Device {
  id: string;
  operatorName: string;
}

// API responses
export interface ApiError {
  error: string;
}