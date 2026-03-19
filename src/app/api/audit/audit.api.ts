import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { AuditEntry } from '../../core/models/audit-log.model';
import { PublicUser } from '../../core/models/user.model';
import { MOCK_AUDIT_LOG } from '../../mocks/audit-log.mock';
import { AuthService } from '../../core/services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuditApi {
  private readonly auditSubject = new BehaviorSubject<AuditEntry[]>(MOCK_AUDIT_LOG);

  readonly entries$ = this.auditSubject.asObservable();

  constructor(private readonly auth: AuthService) {}

  getAuditLog(ticketId?: string): Observable<AuditEntry[]> {
    return this.entries$.pipe(
      map((entries) =>
        entries
          .filter((entry) => (ticketId ? entry.ticketId === ticketId : true))
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      )
    );
  }

  logAction(
    ticketId: string,
    action: AuditEntry['action'],
    oldValue?: string,
    newValue?: string,
    actor?: PublicUser | null
  ): void {
    const user = actor ?? this.auth.getCurrentUser();
    const entry: AuditEntry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ticketId,
      userId: user?.id ?? 0,
      userName: user?.name ?? 'System',
      action,
      oldValue,
      newValue,
      timestamp: new Date().toISOString()
    };

    this.auditSubject.next([entry, ...this.auditSubject.value]);
  }
}
