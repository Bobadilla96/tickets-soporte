import { TicketPriority } from './ticket.model';

export interface SlaConfig {
  priority: TicketPriority;
  maxResponseHours: number;
  maxResolutionHours: number;
}

export const DEFAULT_SLA: SlaConfig[] = [
  { priority: 'urgente', maxResponseHours: 1, maxResolutionHours: 4 },
  { priority: 'alta', maxResponseHours: 4, maxResolutionHours: 8 },
  { priority: 'media', maxResponseHours: 8, maxResolutionHours: 24 },
  { priority: 'baja', maxResponseHours: 24, maxResolutionHours: 72 }
];
