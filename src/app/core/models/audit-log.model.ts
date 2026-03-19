export interface AuditEntry {
  id: string;
  ticketId: string;
  userId: number;
  userName: string;
  action: 'created' | 'assigned' | 'status_changed' | 'priority_changed' | 'commented' | 'resolved' | 'closed';
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}
