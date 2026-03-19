import { Component, Input } from '@angular/core';
import { Ticket } from '../../../core/models/ticket.model';
import { CountdownTimerComponent } from '../countdown-timer/countdown-timer.component';

@Component({
  selector: 'app-sla-badge',
  standalone: true,
  imports: [CountdownTimerComponent],
  templateUrl: './sla-badge.component.html',
  styleUrl: './sla-badge.component.scss'
})
export class SlaBadgeComponent {
  @Input({ required: true }) ticket!: Ticket;
}
