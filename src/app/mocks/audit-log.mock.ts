import { AuditEntry } from '../core/models/audit-log.model';

const now = Date.now();
const hours = (value: number) => value * 60 * 60 * 1000;

export const MOCK_AUDIT_LOG: AuditEntry[] = [
  { id: 'AUD-001', ticketId: 'TKT-001', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(20)).toISOString() },
  { id: 'AUD-002', ticketId: 'TKT-001', userId: 1, userName: 'Admin Principal', action: 'assigned', oldValue: 'sin_asignar', newValue: '2', timestamp: new Date(now - hours(19.5)).toISOString() },

  { id: 'AUD-003', ticketId: 'TKT-002', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(6)).toISOString() },
  { id: 'AUD-004', ticketId: 'TKT-002', userId: 3, userName: 'Pedro Soporte', action: 'status_changed', oldValue: 'abierto', newValue: 'en_proceso', timestamp: new Date(now - hours(5.5)).toISOString() },
  { id: 'AUD-005', ticketId: 'TKT-002', userId: 3, userName: 'Pedro Soporte', action: 'assigned', oldValue: 'sin_asignar', newValue: '3', timestamp: new Date(now - hours(5.4)).toISOString() },

  { id: 'AUD-006', ticketId: 'TKT-003', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(52)).toISOString() },
  { id: 'AUD-007', ticketId: 'TKT-003', userId: 2, userName: 'Maria Agente', action: 'status_changed', oldValue: 'abierto', newValue: 'en_proceso', timestamp: new Date(now - hours(46)).toISOString() },
  { id: 'AUD-008', ticketId: 'TKT-003', userId: 2, userName: 'Maria Agente', action: 'resolved', oldValue: 'en_proceso', newValue: 'resuelto', timestamp: new Date(now - hours(10)).toISOString() },

  { id: 'AUD-009', ticketId: 'TKT-004', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(90)).toISOString() },
  { id: 'AUD-010', ticketId: 'TKT-004', userId: 3, userName: 'Pedro Soporte', action: 'assigned', oldValue: 'sin_asignar', newValue: '3', timestamp: new Date(now - hours(88)).toISOString() },
  { id: 'AUD-011', ticketId: 'TKT-004', userId: 3, userName: 'Pedro Soporte', action: 'resolved', oldValue: 'en_proceso', newValue: 'resuelto', timestamp: new Date(now - hours(66)).toISOString() },
  { id: 'AUD-012', ticketId: 'TKT-004', userId: 1, userName: 'Admin Principal', action: 'closed', oldValue: 'resuelto', newValue: 'cerrado', timestamp: new Date(now - hours(64)).toISOString() },

  { id: 'AUD-013', ticketId: 'TKT-005', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(9)).toISOString() },
  { id: 'AUD-014', ticketId: 'TKT-006', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(9)).toISOString() },
  { id: 'AUD-015', ticketId: 'TKT-006', userId: 2, userName: 'Maria Agente', action: 'assigned', oldValue: 'sin_asignar', newValue: '2', timestamp: new Date(now - hours(8.8)).toISOString() },
  { id: 'AUD-016', ticketId: 'TKT-006', userId: 2, userName: 'Maria Agente', action: 'status_changed', oldValue: 'abierto', newValue: 'en_proceso', timestamp: new Date(now - hours(8.7)).toISOString() },

  { id: 'AUD-017', ticketId: 'TKT-007', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(14)).toISOString() },
  { id: 'AUD-018', ticketId: 'TKT-008', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(38)).toISOString() },

  { id: 'AUD-019', ticketId: 'TKT-009', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(11)).toISOString() },
  { id: 'AUD-020', ticketId: 'TKT-009', userId: 3, userName: 'Pedro Soporte', action: 'assigned', oldValue: 'sin_asignar', newValue: '3', timestamp: new Date(now - hours(10.8)).toISOString() },
  { id: 'AUD-021', ticketId: 'TKT-009', userId: 3, userName: 'Pedro Soporte', action: 'status_changed', oldValue: 'abierto', newValue: 'en_proceso', timestamp: new Date(now - hours(10.7)).toISOString() },

  { id: 'AUD-022', ticketId: 'TKT-010', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(60)).toISOString() },
  { id: 'AUD-023', ticketId: 'TKT-010', userId: 2, userName: 'Maria Agente', action: 'resolved', oldValue: 'en_proceso', newValue: 'resuelto', timestamp: new Date(now - hours(12)).toISOString() },

  { id: 'AUD-024', ticketId: 'TKT-011', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(120)).toISOString() },
  { id: 'AUD-025', ticketId: 'TKT-011', userId: 2, userName: 'Maria Agente', action: 'closed', oldValue: 'resuelto', newValue: 'cerrado', timestamp: new Date(now - hours(110)).toISOString() },

  { id: 'AUD-026', ticketId: 'TKT-012', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(3)).toISOString() },
  { id: 'AUD-027', ticketId: 'TKT-013', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(22)).toISOString() },
  { id: 'AUD-028', ticketId: 'TKT-013', userId: 3, userName: 'Pedro Soporte', action: 'status_changed', oldValue: 'abierto', newValue: 'en_proceso', timestamp: new Date(now - hours(21)).toISOString() },

  { id: 'AUD-029', ticketId: 'TKT-014', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(18)).toISOString() },
  { id: 'AUD-030', ticketId: 'TKT-014', userId: 2, userName: 'Maria Agente', action: 'assigned', oldValue: 'sin_asignar', newValue: '2', timestamp: new Date(now - hours(17.5)).toISOString() },

  { id: 'AUD-031', ticketId: 'TKT-015', userId: 4, userName: 'Juan Usuario', action: 'created', timestamp: new Date(now - hours(36)).toISOString() },
  { id: 'AUD-032', ticketId: 'TKT-015', userId: 3, userName: 'Pedro Soporte', action: 'resolved', oldValue: 'en_proceso', newValue: 'resuelto', timestamp: new Date(now - hours(28)).toISOString() },
  { id: 'AUD-033', ticketId: 'TKT-015', userId: 1, userName: 'Admin Principal', action: 'closed', oldValue: 'resuelto', newValue: 'cerrado', timestamp: new Date(now - hours(26)).toISOString() },

  { id: 'AUD-034', ticketId: 'TKT-016', userId: 5, userName: 'Laura Cliente', action: 'created', timestamp: new Date(now - hours(30)).toISOString() },
  { id: 'AUD-035', ticketId: 'TKT-016', userId: 2, userName: 'Maria Agente', action: 'commented', newValue: 'Se envio plantilla validada al equipo comercial.', timestamp: new Date(now - hours(5)).toISOString() },
  { id: 'AUD-036', ticketId: 'TKT-016', userId: 2, userName: 'Maria Agente', action: 'resolved', oldValue: 'en_proceso', newValue: 'resuelto', timestamp: new Date(now - hours(5)).toISOString() }
];
