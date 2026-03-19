import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketsApi } from '../../../api/tickets/tickets.api';
import {
  CATEGORY_ORDER,
  PRIORITY_ORDER,
  STATUS_ORDER,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS
} from '../../../core/models/ticket.model';
import { AuthService } from '../../../core/services/auth.service';
import { CountdownTimerComponent } from '../../../shared/components/countdown-timer/countdown-timer.component';
import { PriorityChipComponent } from '../../../shared/components/priority-chip/priority-chip.component';
import { StatusChipComponent } from '../../../shared/components/status-chip/status-chip.component';

type SortField = 'id' | 'title' | 'priority' | 'createdAt';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [DatePipe, NgFor, NgIf, ReactiveFormsModule, CountdownTimerComponent, PriorityChipComponent, StatusChipComponent],
  templateUrl: './ticket-list.component.html',
  styleUrl: './ticket-list.component.scss'
})
export class TicketListComponent {
  readonly statusOptions = STATUS_ORDER;
  readonly priorityOptions = PRIORITY_ORDER;
  readonly categoryOptions = CATEGORY_ORDER;
  readonly agents = this.auth.listAgents();

  readonly statusLabels = TICKET_STATUS_LABELS;
  readonly priorityLabels = TICKET_PRIORITY_LABELS;
  readonly categoryLabels = TICKET_CATEGORY_LABELS;

  readonly filtersForm = this.fb.nonNullable.group({
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    assignedTo: 'all'
  });

  tickets: Ticket[] = [];
  filteredTickets: Ticket[] = [];
  pagedTickets: Ticket[] = [];

  page = 1;
  readonly pageSize = 8;
  totalPages = 1;

  sortField: SortField = 'createdAt';
  sortDirection: SortDirection = 'desc';

  readonly canManage = this.auth.hasAnyRole(['agente', 'admin']);
  readonly isAdmin = this.auth.hasAnyRole(['admin']);

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly ticketsApi: TicketsApi,
    private readonly router: Router,
    destroyRef: DestroyRef
  ) {
    this.ticketsApi.tickets$
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe((tickets) => {
        this.tickets = tickets;
        this.recompute();
      });

    this.filtersForm.valueChanges.pipe(takeUntilDestroyed(destroyRef)).subscribe(() => {
      this.page = 1;
      this.recompute();
    });
  }

  trackTicket(_: number, ticket: Ticket): string {
    return ticket.id;
  }

  toggleSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = field === 'createdAt' ? 'desc' : 'asc';
    }

    this.recompute();
  }

  sortArrow(field: SortField): string {
    if (this.sortField !== field) {
      return '?';
    }

    return this.sortDirection === 'asc' ? '?' : '?';
  }

  goToPage(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages) {
      return;
    }

    this.page = nextPage;
    this.recomputePaged();
  }

  openDetail(ticketId: string): void {
    this.router.navigate(['/tickets', ticketId]);
  }

  openEdit(ticketId: string, event: MouseEvent): void {
    event.stopPropagation();
    this.router.navigate(['/tickets', ticketId, 'edit']);
  }

  removeTicket(ticketId: string, event: MouseEvent): void {
    event.stopPropagation();

    if (!confirm('Eliminar ticket definitivamente?')) {
      return;
    }

    this.ticketsApi.deleteTicket(ticketId);
  }

  createTicket(): void {
    this.router.navigate(['/tickets/new']);
  }

  openBoard(): void {
    this.router.navigate(['/board']);
  }

  getAssignedName(userId: number | null): string {
    if (userId === null) {
      return 'Sin asignar';
    }

    return this.auth.getUserById(userId)?.name ?? `ID ${userId}`;
  }

  private recompute(): void {
    const { search, status, priority, category, assignedTo } = this.filtersForm.getRawValue();
    const term = search.trim().toLowerCase();

    const filtered = this.tickets
      .filter((ticket) => {
        if (!term) {
          return true;
        }

        return (
          ticket.id.toLowerCase().includes(term) ||
          ticket.title.toLowerCase().includes(term) ||
          ticket.description.toLowerCase().includes(term)
        );
      })
      .filter((ticket) => (status === 'all' ? true : ticket.status === status))
      .filter((ticket) => (priority === 'all' ? true : ticket.priority === priority))
      .filter((ticket) => (category === 'all' ? true : ticket.category === category))
      .filter((ticket) => (assignedTo === 'all' ? true : ticket.assignedTo === Number(assignedTo)));

    const sorted = [...filtered].sort((left, right) => this.compareTickets(left, right));

    this.filteredTickets = sorted;
    this.totalPages = Math.max(1, Math.ceil(sorted.length / this.pageSize));

    if (this.page > this.totalPages) {
      this.page = this.totalPages;
    }

    this.recomputePaged();
  }

  private recomputePaged(): void {
    const from = (this.page - 1) * this.pageSize;
    const to = from + this.pageSize;
    this.pagedTickets = this.filteredTickets.slice(from, to);
  }

  private compareTickets(left: Ticket, right: Ticket): number {
    let result = 0;

    if (this.sortField === 'id') {
      result = left.id.localeCompare(right.id);
    }

    if (this.sortField === 'title') {
      result = left.title.localeCompare(right.title);
    }

    if (this.sortField === 'createdAt') {
      result = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
    }

    if (this.sortField === 'priority') {
      const leftPriority = PRIORITY_ORDER.indexOf(left.priority);
      const rightPriority = PRIORITY_ORDER.indexOf(right.priority);
      result = leftPriority - rightPriority;
    }

    return this.sortDirection === 'asc' ? result : -result;
  }
}
