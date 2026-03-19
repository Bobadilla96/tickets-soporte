import { NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { take } from 'rxjs';
import { TicketCreatePayload, TicketUpdatePayload, TicketsApi } from '../../../api/tickets/tickets.api';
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
import { UserRole } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-ticket-form',
  standalone: true,
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './ticket-form.component.html',
  styleUrl: './ticket-form.component.scss'
})
export class TicketFormComponent {
  readonly categoryOptions = CATEGORY_ORDER;
  readonly priorityOptions = PRIORITY_ORDER;
  readonly statusOptions = STATUS_ORDER;
  readonly categoryLabels = TICKET_CATEGORY_LABELS;
  readonly priorityLabels = TICKET_PRIORITY_LABELS;
  readonly statusLabels = TICKET_STATUS_LABELS;
  readonly agents = this.auth.listAgents();

  readonly currentRole: UserRole = this.auth.getCurrentUser()?.role ?? 'usuario';

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(140)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    category: ['technical' as TicketCategory, [Validators.required]],
    priority: ['media' as TicketPriority, [Validators.required]],
    status: ['abierto' as TicketStatus, [Validators.required]],
    assignedTo: [''],
    tagsText: ['']
  });

  isEditMode = false;
  loading = false;
  ticketId: string | null = null;
  originalTicket: Ticket | null = null;
  errorMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly ticketsApi: TicketsApi,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.route.paramMap.subscribe((params) => {
      const ticketId = params.get('id');
      this.ticketId = ticketId;
      this.isEditMode = ticketId !== null;

      if (ticketId) {
        this.loadTicket(ticketId);
      }
    });

    if (this.currentRole === 'usuario') {
      this.form.controls.priority.setValue('media');
      this.form.controls.priority.disable();
      this.form.controls.assignedTo.disable();
      this.form.controls.status.disable();
    }
  }

  get canManageAdvanced(): boolean {
    return this.currentRole === 'agente' || this.currentRole === 'admin';
  }

  submit(): void {
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const parsedTags = raw.tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const assignedTo = this.canManageAdvanced && raw.assignedTo ? Number(raw.assignedTo) : null;
    const priority = this.canManageAdvanced ? raw.priority : 'media';

    if (this.isEditMode && this.ticketId) {
      const payload: TicketUpdatePayload = {
        title: raw.title,
        description: raw.description,
        category: raw.category,
        priority,
        tags: parsedTags,
        assignedTo,
        status: this.canManageAdvanced ? raw.status : this.originalTicket?.status ?? 'abierto'
      };

      const updated = this.ticketsApi.updateTicket(this.ticketId, payload);
      if (!updated) {
        this.errorMessage = 'No se pudo actualizar el ticket.';
        return;
      }

      this.router.navigate(['/tickets', updated.id]);
      return;
    }

    const payload: TicketCreatePayload = {
      title: raw.title,
      description: raw.description,
      category: raw.category,
      priority,
      tags: parsedTags,
      assignedTo
    };

    const created = this.ticketsApi.createTicket(payload);
    this.router.navigate(['/tickets', created.id]);
  }

  private loadTicket(ticketId: string): void {
    this.loading = true;

    this.ticketsApi
      .getTicketById(ticketId)
      .pipe(take(1))
      .subscribe((ticket) => {
        this.loading = false;

        if (!ticket) {
          this.errorMessage = 'Ticket no encontrado.';
          return;
        }

        this.originalTicket = ticket;

        this.form.patchValue({
          title: ticket.title,
          description: ticket.description,
          category: ticket.category,
          priority: ticket.priority,
          status: ticket.status,
          assignedTo: ticket.assignedTo !== null ? String(ticket.assignedTo) : '',
          tagsText: ticket.tags.join(', ')
        });
      });
  }
}
