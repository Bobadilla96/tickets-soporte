import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {
  Ticket,
  TicketCategory,
  TicketComment,
  TicketPriority,
  TicketStatus,
  VALID_TRANSITIONS
} from '../../core/models/ticket.model';
import { MOCK_TICKETS } from '../../mocks/tickets.mock';
import { AuthService } from '../../core/services/auth.service';
import { AuditApi } from '../audit/audit.api';
import { SlaApi } from '../sla/sla.api';

export interface TicketCreatePayload {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  tags: string[];
  assignedTo: number | null;
}

export interface TicketUpdatePayload extends TicketCreatePayload {
  status: TicketStatus;
}

@Injectable({ providedIn: 'root' })
export class TicketsApi {
  private readonly ticketsSubject = new BehaviorSubject<Ticket[]>(MOCK_TICKETS);

  readonly tickets$ = this.ticketsSubject.asObservable();

  constructor(
    private readonly auth: AuthService,
    private readonly audit: AuditApi,
    private readonly sla: SlaApi
  ) {}

  getSnapshot(): Ticket[] {
    return this.ticketsSubject.value;
  }

  getTicketById(ticketId: string): Observable<Ticket | undefined> {
    return this.tickets$.pipe(map((tickets) => tickets.find((ticket) => ticket.id === ticketId)));
  }

  createTicket(payload: TicketCreatePayload): Ticket {
    const currentUser = this.auth.getCurrentUser();
    const now = new Date().toISOString();
    const cleanPriority = payload.priority;

    const ticket: Ticket = {
      id: this.generateNextId(),
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      priority: cleanPriority,
      status: 'abierto',
      createdBy: currentUser?.id ?? 0,
      assignedTo: payload.assignedTo,
      createdAt: now,
      updatedAt: now,
      slaDeadline: this.sla.calculateDeadline(cleanPriority, now),
      tags: payload.tags,
      comments: []
    };

    this.ticketsSubject.next([ticket, ...this.ticketsSubject.value]);
    this.audit.logAction(ticket.id, 'created');

    if (ticket.assignedTo !== null) {
      this.audit.logAction(ticket.id, 'assigned', 'sin_asignar', String(ticket.assignedTo));
    }

    return ticket;
  }

  updateTicket(ticketId: string, payload: TicketUpdatePayload): Ticket | null {
    const current = this.ticketsSubject.value.find((ticket) => ticket.id === ticketId);
    if (!current) {
      return null;
    }

    const updatedTicket: Ticket = {
      ...current,
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      priority: payload.priority,
      status: payload.status,
      assignedTo: payload.assignedTo,
      tags: payload.tags,
      updatedAt: new Date().toISOString()
    };

    if (current.priority !== updatedTicket.priority) {
      updatedTicket.slaDeadline = this.sla.calculateDeadline(updatedTicket.priority, updatedTicket.createdAt);
    }

    if (updatedTicket.status === 'resuelto' && !updatedTicket.resolvedAt) {
      updatedTicket.resolvedAt = new Date().toISOString();
    }

    if (updatedTicket.status !== 'resuelto' && updatedTicket.status !== 'cerrado') {
      updatedTicket.resolvedAt = undefined;
    }

    this.ticketsSubject.next(
      this.ticketsSubject.value.map((ticket) => (ticket.id === ticketId ? updatedTicket : ticket))
    );

    if (current.status !== updatedTicket.status) {
      this.audit.logAction(ticketId, 'status_changed', current.status, updatedTicket.status);
    }

    if (current.priority !== updatedTicket.priority) {
      this.audit.logAction(ticketId, 'priority_changed', current.priority, updatedTicket.priority);
    }

    if (current.assignedTo !== updatedTicket.assignedTo) {
      this.audit.logAction(
        ticketId,
        'assigned',
        String(current.assignedTo ?? 'sin_asignar'),
        String(updatedTicket.assignedTo ?? 'sin_asignar')
      );
    }

    return updatedTicket;
  }

  deleteTicket(ticketId: string): void {
    this.ticketsSubject.next(this.ticketsSubject.value.filter((ticket) => ticket.id !== ticketId));
  }

  changeStatus(ticketId: string, nextStatus: TicketStatus): boolean {
    const current = this.ticketsSubject.value.find((ticket) => ticket.id === ticketId);
    if (!current || current.status === nextStatus) {
      return false;
    }

    if (!VALID_TRANSITIONS[current.status].includes(nextStatus)) {
      return false;
    }

    const updated = this.ticketsSubject.value.map((ticket) =>
      ticket.id === ticketId
        ? {
            ...ticket,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
            resolvedAt: nextStatus === 'resuelto' ? new Date().toISOString() : ticket.resolvedAt
          }
        : ticket
    );

    this.ticketsSubject.next(updated);

    if (nextStatus === 'resuelto') {
      this.audit.logAction(ticketId, 'resolved', current.status, nextStatus);
    } else if (nextStatus === 'cerrado') {
      this.audit.logAction(ticketId, 'closed', current.status, nextStatus);
    } else {
      this.audit.logAction(ticketId, 'status_changed', current.status, nextStatus);
    }

    return true;
  }

  assignTicket(ticketId: string, assignedTo: number | null): void {
    const current = this.ticketsSubject.value.find((ticket) => ticket.id === ticketId);
    if (!current || current.assignedTo === assignedTo) {
      return;
    }

    const updated = this.ticketsSubject.value.map((ticket) =>
      ticket.id === ticketId
        ? {
            ...ticket,
            assignedTo,
            updatedAt: new Date().toISOString()
          }
        : ticket
    );

    this.ticketsSubject.next(updated);
    this.audit.logAction(ticketId, 'assigned', String(current.assignedTo ?? 'sin_asignar'), String(assignedTo ?? 'sin_asignar'));
  }

  changePriority(ticketId: string, priority: TicketPriority): void {
    const current = this.ticketsSubject.value.find((ticket) => ticket.id === ticketId);
    if (!current || current.priority === priority) {
      return;
    }

    const updated = this.ticketsSubject.value.map((ticket) =>
      ticket.id === ticketId
        ? {
            ...ticket,
            priority,
            slaDeadline: this.sla.calculateDeadline(priority, ticket.createdAt),
            updatedAt: new Date().toISOString()
          }
        : ticket
    );

    this.ticketsSubject.next(updated);
    this.audit.logAction(ticketId, 'priority_changed', current.priority, priority);
  }

  addComment(ticketId: string, message: string): void {
    const currentUser = this.auth.getCurrentUser();
    if (!currentUser || !message.trim()) {
      return;
    }

    const comment: TicketComment = {
      id: `COM-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      message: message.trim(),
      timestamp: new Date().toISOString()
    };

    const updated = this.ticketsSubject.value.map((ticket) =>
      ticket.id === ticketId
        ? {
            ...ticket,
            comments: [...ticket.comments, comment],
            updatedAt: new Date().toISOString()
          }
        : ticket
    );

    this.ticketsSubject.next(updated);
    this.audit.logAction(ticketId, 'commented', undefined, comment.message, currentUser);
  }

  private generateNextId(): string {
    const maxId = this.ticketsSubject.value.reduce((max, ticket) => {
      const n = Number(ticket.id.replace('TKT-', ''));
      return Number.isFinite(n) ? Math.max(max, n) : max;
    }, 0);

    return `TKT-${String(maxId + 1).padStart(3, '0')}`;
  }
}
