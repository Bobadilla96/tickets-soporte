import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { distinctUntilChanged, filter, map, switchMap, tap } from 'rxjs';
import { AuditApi } from '../../../api/audit/audit.api';
import { TicketsApi } from '../../../api/tickets/tickets.api';
import { AuditEntry } from '../../../core/models/audit-log.model';
import {
  Ticket,
  TicketPriority,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS
} from '../../../core/models/ticket.model';
import { PublicUser } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { CountdownTimerComponent } from '../../../shared/components/countdown-timer/countdown-timer.component';
import { PriorityChipComponent } from '../../../shared/components/priority-chip/priority-chip.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [DatePipe, FormsModule, NgFor, NgIf, ReactiveFormsModule, RouterLink, CountdownTimerComponent, PriorityChipComponent, StatusChipComponent],
  templateUrl: './ticket-detail.component.html',
  styleUrl: './ticket-detail.component.scss'
})
export class TicketDetailComponent {
  readonly priorityLabels = TICKET_PRIORITY_LABELS;
  readonly categoryLabels = TICKET_CATEGORY_LABELS;
  readonly priorityOptions: TicketPriority[] = ['urgente', 'alta', 'media', 'baja'];
  readonly agents = this.auth.listAgents();

  readonly commentForm = this.fb.nonNullable.group({
    message: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(500)]]
  });

  ticket: Ticket | null = null;
  auditEntries: AuditEntry[] = [];
  selectedAssignedTo = '';
  selectedPriority: TicketPriority = 'media';
  message = '';

  readonly currentUser: PublicUser | null = this.auth.getCurrentUser();
  readonly canOperate = this.auth.hasAnyRole(['agente', 'admin']);
  readonly isAdmin = this.auth.hasAnyRole(['admin']);

  private ticketId = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly ticketsApi: TicketsApi,
    private readonly auditApi: AuditApi,
    destroyRef: DestroyRef
  ) {
    const ticketId$ = this.route.paramMap.pipe(
      map((params) => params.get('id')),
      filter((ticketId): ticketId is string => ticketId !== null),
      distinctUntilChanged(),
      tap((ticketId) => {
        this.ticketId = ticketId;
      })
    );

    ticketId$
      .pipe(
        switchMap((ticketId) => this.ticketsApi.getTicketById(ticketId)),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((ticket) => {
        this.ticket = ticket ?? null;

        if (ticket) {
          this.selectedAssignedTo = ticket.assignedTo !== null ? String(ticket.assignedTo) : '';
          this.selectedPriority = ticket.priority;
        }
      });

    ticketId$
      .pipe(
        switchMap((ticketId) => this.auditApi.getAuditLog(ticketId)),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((entries) => {
        this.auditEntries = entries;
      });
  }

  takeTicket(): void {
    if (!this.ticket || !this.currentUser || !this.canOperate) {
      return;
    }

    this.ticketsApi.assignTicket(this.ticket.id, this.currentUser.id);
    if (this.ticket.status === 'abierto') {
      this.ticketsApi.changeStatus(this.ticket.id, 'en_proceso');
    }

    this.message = 'Ticket tomado correctamente.';
  }

  changeStatus(next: 'resuelto' | 'cerrado' | 'en_proceso'): void {
    if (!this.ticket || !this.canOperate) {
      return;
    }

    const changed = this.ticketsApi.changeStatus(this.ticket.id, next);
    this.message = changed ? 'Estado actualizado.' : 'No se permite ese cambio de estado.';
  }

  applyReassign(): void {
    if (!this.ticket || !this.canOperate) {
      return;
    }

    const nextAssigned = this.selectedAssignedTo ? Number(this.selectedAssignedTo) : null;
    this.ticketsApi.assignTicket(this.ticket.id, nextAssigned);
    this.message = 'Asignacion actualizada.';
  }

  applyPriority(): void {
    if (!this.ticket || !this.isAdmin) {
      return;
    }

    this.ticketsApi.changePriority(this.ticket.id, this.selectedPriority);
    this.message = 'Prioridad actualizada.';
  }

  addComment(): void {
    if (!this.ticket || this.commentForm.invalid) {
      this.commentForm.markAllAsTouched();
      return;
    }

    const { message } = this.commentForm.getRawValue();
    this.ticketsApi.addComment(this.ticket.id, message);
    this.commentForm.reset();
  }

  openEdit(): void {
    if (!this.ticket) {
      return;
    }

    this.router.navigate(['/tickets', this.ticket.id, 'edit']);
  }

  removeTicket(): void {
    if (!this.ticket || !this.isAdmin) {
      return;
    }

    if (!confirm('Eliminar ticket definitivamente?')) {
      return;
    }

    this.ticketsApi.deleteTicket(this.ticket.id);
    this.router.navigate(['/tickets']);
  }

  canTake(ticket: Ticket): boolean {
    return this.canOperate && ticket.assignedTo === null && ticket.status === 'abierto';
  }

  actionLabel(entry: AuditEntry): string {
    switch (entry.action) {
      case 'created':
        return 'creo el ticket';
      case 'assigned':
        return `reasigno (${entry.oldValue ?? '-'} -> ${entry.newValue ?? '-'})`;
      case 'status_changed':
        return `cambio estado (${entry.oldValue ?? '-'} -> ${entry.newValue ?? '-'})`;
      case 'priority_changed':
        return `cambio prioridad (${entry.oldValue ?? '-'} -> ${entry.newValue ?? '-'})`;
      case 'commented':
        return 'agrego comentario';
      case 'resolved':
        return 'resolvio el ticket';
      case 'closed':
        return 'cerro el ticket';
      default:
        return entry.action;
    }
  }

  getAssignedName(userId: number | null): string {
    if (userId === null) {
      return 'Sin asignar';
    }

    return this.auth.getUserById(userId)?.name ?? `ID ${userId}`;
  }

  getTicketId(): string {
    return this.ticketId;
  }
}
