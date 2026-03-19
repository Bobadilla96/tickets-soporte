import { Routes } from '@angular/router';
import { authGuard, authChildGuard } from './core/auth/auth.guard';
import { UserRole } from './core/models/user.model';
import { SlaConfigComponent } from './features/admin/sla-config/sla-config.component';
import { AuditLogComponent } from './features/audit/audit-log/audit-log.component';
import { LoginComponent } from './features/auth/login/login.component';
import { TicketBoardComponent } from './features/tickets/ticket-board/ticket-board.component';
import { TicketDetailComponent } from './features/tickets/ticket-detail/ticket-detail.component';
import { TicketFormComponent } from './features/tickets/ticket-form/ticket-form.component';
import { TicketListComponent } from './features/tickets/ticket-list/ticket-list.component';
import { UnauthorizedComponent } from './features/unauthorized/unauthorized.component';
import { AppShellComponent } from './shared/components/layout/app-shell.component';

const ALL_ROLES: UserRole[] = ['usuario', 'agente', 'admin'];

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tickets' },
      { path: 'tickets', component: TicketListComponent, data: { roles: ALL_ROLES } },
      { path: 'tickets/new', component: TicketFormComponent, data: { roles: ALL_ROLES } },
      { path: 'tickets/:id', component: TicketDetailComponent, data: { roles: ALL_ROLES } },
      { path: 'tickets/:id/edit', component: TicketFormComponent, data: { roles: ['agente', 'admin'] } },
      { path: 'board', component: TicketBoardComponent, data: { roles: ['agente', 'admin'] } },
      { path: 'audit', component: AuditLogComponent, data: { roles: ['agente', 'admin'] } },
      { path: 'admin/sla', component: SlaConfigComponent, data: { roles: ['admin'] } }
    ]
  },
  { path: '**', redirectTo: '' }
];
