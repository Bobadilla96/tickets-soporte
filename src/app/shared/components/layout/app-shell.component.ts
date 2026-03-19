import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Observable, filter, map, startWith } from 'rxjs';
import { TicketsApi } from '../../../api/tickets/tickets.api';
import { TICKET_STATUS_LABELS, TicketStatus } from '../../../core/models/ticket.model';
import { UserRole } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';

interface MenuItem {
  label: string;
  path: string;
  icon: string;
  roles: UserRole[];
  badge?: 'total' | TicketStatus;
}

interface StatusCounts {
  total: number;
  abierto: number;
  en_proceso: number;
  resuelto: number;
  cerrado: number;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  readonly user$ = this.auth.currentUser$;

  readonly statusCounts$: Observable<StatusCounts> = this.ticketsApi.tickets$.pipe(
    map((tickets) => ({
      total: tickets.length,
      abierto: tickets.filter((ticket) => ticket.status === 'abierto').length,
      en_proceso: tickets.filter((ticket) => ticket.status === 'en_proceso').length,
      resuelto: tickets.filter((ticket) => ticket.status === 'resuelto').length,
      cerrado: tickets.filter((ticket) => ticket.status === 'cerrado').length
    }))
  );

  readonly pageTitle$ = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    startWith(new NavigationEnd(0, this.router.url, this.router.url)),
    map((event) => this.resolveTitle(event.urlAfterRedirects))
  );

  readonly menuItems: MenuItem[] = [
    { label: 'Tickets', path: '/tickets', icon: '01', roles: ['usuario', 'agente', 'admin'], badge: 'total' },
    { label: 'Kanban', path: '/board', icon: '02', roles: ['agente', 'admin'], badge: 'en_proceso' },
    { label: 'Auditoria', path: '/audit', icon: '03', roles: ['agente', 'admin'] },
    { label: 'SLA Config', path: '/admin/sla', icon: '04', roles: ['admin'] }
  ];

  readonly statusRows = [
    { status: 'abierto', label: TICKET_STATUS_LABELS.abierto },
    { status: 'en_proceso', label: TICKET_STATUS_LABELS.en_proceso },
    { status: 'resuelto', label: TICKET_STATUS_LABELS.resuelto },
    { status: 'cerrado', label: TICKET_STATUS_LABELS.cerrado }
  ] as const;

  darkMode = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly ticketsApi: TicketsApi
  ) {
    this.darkMode = localStorage.getItem('tickets_dark_mode') === '1';
    this.applyTheme();
  }

  toggleTheme(): void {
    this.darkMode = !this.darkMode;
    localStorage.setItem('tickets_dark_mode', this.darkMode ? '1' : '0');
    this.applyTheme();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  canAccess(role: UserRole | undefined, item: MenuItem): boolean {
    return role ? item.roles.includes(role) : false;
  }

  getBadgeCount(counts: StatusCounts, key: MenuItem['badge']): number {
    if (!key) {
      return 0;
    }

    return counts[key];
  }

  private applyTheme(): void {
    document.body.classList.toggle('tk-dark', this.darkMode);
  }

  private resolveTitle(url: string): string {
    if (url.includes('/tickets/new')) {
      return 'Nuevo ticket';
    }

    if (url.includes('/tickets/') && url.includes('/edit')) {
      return 'Editar ticket';
    }

    if (url.includes('/tickets/')) {
      return 'Detalle de ticket';
    }

    if (url.includes('/board')) {
      return 'Kanban de soporte';
    }

    if (url.includes('/audit')) {
      return 'Log de auditoria';
    }

    if (url.includes('/admin/sla')) {
      return 'Configuracion SLA';
    }

    return 'Tickets de soporte';
  }
}
