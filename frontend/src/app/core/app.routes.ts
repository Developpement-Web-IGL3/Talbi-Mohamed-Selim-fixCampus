import { Routes } from '@angular/router';
import { LoginComponent } from '../features/auth/login.component';
import { RegisterComponent } from '../features/auth/register.component';
import { authGuard } from '../features/auth/auth.guard';
import { roleGuard } from '../features/auth/role.guard';
import { SectionPlaceholderComponent } from './pages/section-placeholder.component';
import { TicketListComponent } from '../features/tickets/ticket-list.component';
import { TicketDetailComponent } from '../features/tickets/ticket-detail.component';
import { TicketFormComponent } from '../features/tickets/ticket-form.component';
import { KanbanComponent } from '../features/tickets/kanban.component';
import { RoomListComponent } from '../features/rooms/room-list.component';
import { RoomTicketsComponent } from '../features/rooms/room-tickets.component';
import { AdminDashboardComponent } from '../features/admin/admin-dashboard.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tickets' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'tickets', component: TicketListComponent },
  { path: 'my-tickets', component: TicketListComponent },
  { path: 'tickets/new', component: TicketFormComponent, canActivate: [authGuard] },
  { path: 'tickets/:id/edit', component: TicketFormComponent, canActivate: [authGuard] },
  { path: 'tickets/:id', component: TicketDetailComponent },
  { path: 'kanban', component: KanbanComponent, canActivate: [authGuard, roleGuard], data: { roles: ['technician', 'admin'] } },
  { path: 'salles', component: RoomListComponent },
  { path: 'salles/:id/tickets', component: RoomTicketsComponent },
  {
    path: 'technician',
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { title: 'Technician', roles: ['technician', 'admin'] }
  },
  {
    path: 'admin',
    component: SectionPlaceholderComponent,
    canActivate: [authGuard, roleGuard],
    data: { title: 'Administration', roles: ['admin'] }
  },
  { path: '**', redirectTo: 'tickets' }
];
