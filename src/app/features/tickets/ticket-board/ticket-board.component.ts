import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TicketsApi } from '../../../api/tickets/tickets.api';
import { STATUS_ORDER, Ticket, TicketStatus, TICKET_STATUS_LABELS } from '../../../core/models/ticket.model';
import { AuthService } from '../../../core/services/auth.service';
import { PriorityChipComponent } from '../../../shared/components/priority-chip/priority-chip.component';
import { SlaBadgeComponent } from '../../../shared/components/sla-badge/sla-badge.component';

@Component({
  selector: 'app-ticket-board',
  standalone: true,
  imports: [DatePipe, DragDropModule, NgFor, NgIf, RouterLink, PriorityChipComponent, SlaBadgeComponent],
  templateUrl: './ticket-board.component.html',
  styleUrl: './ticket-board.component.scss'
})
export class TicketBoardComponent {
  readonly statuses = STATUS_ORDER;
  readonly statusLabels = TICKET_STATUS_LABELS;
  readonly connectedDropLists = this.statuses.map((status) => this.dropListId(status));

  ticketsByStatus: Record<TicketStatus, Ticket[]> = {
    abierto: [],
    en_proceso: [],
    resuelto: [],
    cerrado: []
  };

  message = '';

  constructor(
    private readonly ticketsApi: TicketsApi,
    private readonly auth: AuthService,
    private readonly router: Router,
    destroyRef: DestroyRef
  ) {
    this.ticketsApi.tickets$.pipe(takeUntilDestroyed(destroyRef)).subscribe((tickets) => {
      this.ticketsByStatus = {
        abierto: tickets.filter((ticket) => ticket.status === 'abierto'),
        en_proceso: tickets.filter((ticket) => ticket.status === 'en_proceso'),
        resuelto: tickets.filter((ticket) => ticket.status === 'resuelto'),
        cerrado: tickets.filter((ticket) => ticket.status === 'cerrado')
      };
    });
  }

  dropListId(status: TicketStatus): string {
    return `drop-${status}`;
  }

  onDrop(event: CdkDragDrop<Ticket[]>, targetStatus: TicketStatus): void {
    this.message = '';

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const moved = event.previousContainer.data[event.previousIndex];
    if (!moved) {
      return;
    }

    const changed = this.ticketsApi.changeStatus(moved.id, targetStatus);

    if (!changed) {
      this.message = `Transicion no permitida: ${this.statusLabels[moved.status]} -> ${this.statusLabels[targetStatus]}`;
    }
  }

  goToDetail(ticketId: string): void {
    this.router.navigate(['/tickets', ticketId]);
  }

  getAssignedName(userId: number | null): string {
    if (userId === null) {
      return 'Sin asignar';
    }

    return this.auth.getUserById(userId)?.name ?? `ID ${userId}`;
  }

  trackByTicket(_: number, ticket: Ticket): string {
    return ticket.id;
  }
}
