import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { SlaApi, SlaCountdown } from '../../../api/sla/sla.api';
import { Ticket } from '../../../core/models/ticket.model';

@Component({
  selector: 'app-countdown-timer',
  standalone: true,
  imports: [AsyncPipe, NgClass, NgIf],
  templateUrl: './countdown-timer.component.html',
  styleUrl: './countdown-timer.component.scss'
})
export class CountdownTimerComponent {
  @Input() compact = false;

  @Input({ required: true })
  set ticket(value: Ticket) {
    this.ticketRef = value;
    this.countdown$ = this.sla.getRemainingTime(value);
  }

  get ticket(): Ticket {
    return this.ticketRef;
  }

  countdown$?: Observable<SlaCountdown>;
  private ticketRef!: Ticket;

  constructor(private readonly sla: SlaApi) {}

  statusClass(status: SlaCountdown['status']): string {
    if (status === 'breached') {
      return 'is-breached';
    }

    if (status === 'at_risk') {
      return 'is-risk';
    }

    return 'is-ok';
  }
}
