import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TICKET_STATUS_LABELS, TicketStatus } from '../../../core/models/ticket.model';

@Component({
  selector: 'app-status-chip',
  standalone: true,
  imports: [NgClass],
  templateUrl: './status-chip.component.html',
  styleUrl: './status-chip.component.scss'
})
export class StatusChipComponent {
  @Input({ required: true }) status!: TicketStatus;

  get label(): string {
    return TICKET_STATUS_LABELS[this.status];
  }

  get classes(): string {
    switch (this.status) {
      case 'abierto':
        return 'chip-open';
      case 'en_proceso':
        return 'chip-progress';
      case 'resuelto':
        return 'chip-resolved';
      case 'cerrado':
        return 'chip-closed';
      default:
        return '';
    }
  }
}
