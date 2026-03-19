import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TICKET_PRIORITY_LABELS, TicketPriority } from '../../../core/models/ticket.model';

@Component({
  selector: 'app-priority-chip',
  standalone: true,
  imports: [NgClass],
  templateUrl: './priority-chip.component.html',
  styleUrl: './priority-chip.component.scss'
})
export class PriorityChipComponent {
  @Input({ required: true }) priority!: TicketPriority;

  get label(): string {
    return TICKET_PRIORITY_LABELS[this.priority];
  }

  get classes(): string {
    switch (this.priority) {
      case 'baja':
        return 'chip-low';
      case 'media':
        return 'chip-medium';
      case 'alta':
        return 'chip-high';
      case 'urgente':
        return 'chip-urgent';
      default:
        return '';
    }
  }
}
