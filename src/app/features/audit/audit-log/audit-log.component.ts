import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuditApi } from '../../../api/audit/audit.api';
import { AuditEntry } from '../../../core/models/audit-log.model';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [DatePipe, FormsModule, NgFor, NgIf, RouterLink],
  templateUrl: './audit-log.component.html',
  styleUrl: './audit-log.component.scss'
})
export class AuditLogComponent {
  entries: AuditEntry[] = [];
  filterText = '';

  constructor(private readonly auditApi: AuditApi, destroyRef: DestroyRef) {
    this.auditApi
      .getAuditLog()
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe((entries) => {
        this.entries = entries;
      });
  }

  get filteredEntries(): AuditEntry[] {
    const term = this.filterText.trim().toLowerCase();
    if (!term) {
      return this.entries;
    }

    return this.entries.filter((entry) => {
      return (
        entry.ticketId.toLowerCase().includes(term) ||
        entry.userName.toLowerCase().includes(term) ||
        this.actionText(entry).toLowerCase().includes(term)
      );
    });
  }

  actionText(entry: AuditEntry): string {
    switch (entry.action) {
      case 'created':
        return 'Creado';
      case 'assigned':
        return 'Asignado';
      case 'status_changed':
        return 'Cambio de estado';
      case 'priority_changed':
        return 'Cambio de prioridad';
      case 'commented':
        return 'Comentario';
      case 'resolved':
        return 'Resuelto';
      case 'closed':
        return 'Cerrado';
      default:
        return entry.action;
    }
  }
}
