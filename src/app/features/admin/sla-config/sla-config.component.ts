import { NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { SlaApi } from '../../../api/sla/sla.api';
import { SlaConfig } from '../../../core/models/sla-config.model';
import { TICKET_PRIORITY_LABELS } from '../../../core/models/ticket.model';

@Component({
  selector: 'app-sla-config',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf],
  templateUrl: './sla-config.component.html',
  styleUrl: './sla-config.component.scss'
})
export class SlaConfigComponent {
  readonly priorityLabels = TICKET_PRIORITY_LABELS;

  rows: SlaConfig[] = [];
  message = '';

  constructor(private readonly slaApi: SlaApi, destroyRef: DestroyRef) {
    this.slaApi.config$.pipe(takeUntilDestroyed(destroyRef)).subscribe((config) => {
      this.rows = config.map((item) => ({ ...item }));
    });
  }

  saveRow(row: SlaConfig): void {
    this.slaApi.updatePriority(row.priority, Number(row.maxResponseHours), Number(row.maxResolutionHours));
    this.message = `SLA actualizado para prioridad ${this.priorityLabels[row.priority]}.`;
  }
}
