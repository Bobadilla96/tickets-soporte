import { UserRole } from './user.model';

export type TicketStatus = 'abierto' | 'en_proceso' | 'resuelto' | 'cerrado';
export type TicketPriority = 'baja' | 'media' | 'alta' | 'urgente';
export type TicketCategory = 'billing' | 'technical' | 'account' | 'general';

export interface TicketComment {
  id: string;
  userId: number;
  userName: string;
  message: string;
  timestamp: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: number;
  assignedTo: number | null;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string;
  resolvedAt?: string;
  tags: string[];
  comments: TicketComment[];
}

export const VALID_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  abierto: ['en_proceso', 'cerrado'],
  en_proceso: ['resuelto', 'cerrado'],
  resuelto: ['cerrado'],
  cerrado: []
};

export const STATUS_ORDER: TicketStatus[] = ['abierto', 'en_proceso', 'resuelto', 'cerrado'];
export const PRIORITY_ORDER: TicketPriority[] = ['urgente', 'alta', 'media', 'baja'];
export const CATEGORY_ORDER: TicketCategory[] = ['technical', 'billing', 'account', 'general'];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  abierto: 'Abierto',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
  cerrado: 'Cerrado'
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  urgente: 'Urgente'
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  billing: 'Facturacion',
  technical: 'Tecnico',
  account: 'Cuenta',
  general: 'General'
};

export type AppRole = UserRole;
