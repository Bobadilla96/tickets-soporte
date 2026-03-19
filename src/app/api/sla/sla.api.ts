import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, map, startWith } from 'rxjs';
import { SlaConfig } from '../../core/models/sla-config.model';
import { Ticket, TicketPriority } from '../../core/models/ticket.model';
import { MOCK_SLA_CONFIG } from '../../mocks/sla-config.mock';

export type SlaStatus = 'on_time' | 'at_risk' | 'breached';

export interface SlaCountdown {
  hours: number;
  minutes: number;
  seconds: number;
  status: SlaStatus;
  isOverdue: boolean;
  label: string;
  progressPercent: number;
  remainingMs: number;
}

@Injectable({ providedIn: 'root' })
export class SlaApi {
  private readonly configSubject = new BehaviorSubject<SlaConfig[]>(MOCK_SLA_CONFIG);

  readonly config$ = this.configSubject.asObservable();

  getCurrentConfig(): SlaConfig[] {
    return this.configSubject.value;
  }

  updatePriority(priority: TicketPriority, maxResponseHours: number, maxResolutionHours: number): void {
    const updated = this.configSubject.value.map((config) =>
      config.priority === priority
        ? {
            ...config,
            maxResponseHours: Number(maxResponseHours),
            maxResolutionHours: Number(maxResolutionHours)
          }
        : config
    );

    this.configSubject.next(updated);
  }

  calculateDeadline(priority: TicketPriority, createdAt: string): string {
    const created = new Date(createdAt).getTime();
    const config = this.configSubject.value.find((item) => item.priority === priority);
    const hours = config?.maxResolutionHours ?? 24;
    return new Date(created + hours * 60 * 60 * 1000).toISOString();
  }

  getSlaStatus(ticket: Ticket, nowMs: number = Date.now()): SlaStatus {
    const created = new Date(ticket.createdAt).getTime();
    const deadline = new Date(ticket.slaDeadline).getTime();
    const total = Math.max(deadline - created, 1);
    const remaining = deadline - nowMs;

    if (remaining <= 0) {
      return 'breached';
    }

    const ratio = remaining / total;
    return ratio <= 0.25 ? 'at_risk' : 'on_time';
  }

  getRemainingTime(ticket: Ticket): Observable<SlaCountdown> {
    return interval(1000).pipe(startWith(0), map(() => this.computeCountdown(ticket)));
  }

  private computeCountdown(ticket: Ticket): SlaCountdown {
    const now = Date.now();
    const created = new Date(ticket.createdAt).getTime();
    const deadline = new Date(ticket.slaDeadline).getTime();

    const total = Math.max(deadline - created, 1);
    const remaining = deadline - now;
    const status = this.getSlaStatus(ticket, now);
    const isOverdue = remaining < 0;
    const absoluteMs = Math.abs(remaining);

    const hours = Math.floor(absoluteMs / (1000 * 60 * 60));
    const minutes = Math.floor((absoluteMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((absoluteMs % (1000 * 60)) / 1000);

    const label = `${isOverdue ? '-' : ''}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const consumed = ((now - created) / total) * 100;
    const progressPercent = Math.max(0, Math.min(100, consumed));

    return {
      hours,
      minutes,
      seconds,
      status,
      isOverdue,
      label,
      progressPercent,
      remainingMs: remaining
    };
  }
}
