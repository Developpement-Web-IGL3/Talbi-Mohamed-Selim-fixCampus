import { Routes } from '@angular/router';
import { LoginComponent } from '../features/auth/login.component';
import { RegisterComponent } from '../features/auth/register.component';
import { authGuard } from '../features/auth/auth.guard';
import { roleGuard } from '../features/auth/role.guard';
import { TicketListComponent } from '../features/tickets/ticket-list.component';
import { TicketDetailComponent } from '../features/tickets/ticket-detail.component';
import { TicketFormComponent } from '../features/tickets/ticket-form.component';
import { KanbanComponent } from '../features/tickets/kanban.component';
import { RoomListComponent } from '../features/rooms/room-list.component';
import { RoomTicketsComponent } from '../features/rooms/room-tickets.component';
import { AdminDashboardComponent } from '../features/admin/admin-dashboard.component';
import { UserListComponent } from '../features/admin/user-list.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tickets' },
  { path: 'login', title: 'Log in · FixIt Campus', component: LoginComponent },
  { path: 'register', title: 'Create an account · FixIt Campus', component: RegisterComponent },
  { path: 'tickets', title: 'Tickets · FixIt Campus', component: TicketListComponent, canActivate: [authGuard] },
  { path: 'my-tickets', title: 'My tickets · FixIt Campus', component: TicketListComponent, canActivate: [authGuard] },
  { path: 'tickets/new', title: 'New ticket · FixIt Campus', component: TicketFormComponent, canActivate: [authGuard] },
  { path: 'tickets/:id/edit', title: 'Edit ticket · FixIt Campus', component: TicketFormComponent, canActivate: [authGuard] },
  { path: 'tickets/:id', title: 'Ticket · FixIt Campus', component: TicketDetailComponent, canActivate: [authGuard] },
  { path: 'kanban', title: 'Board · FixIt Campus', component: KanbanComponent, canActivate: [authGuard, roleGuard], data: { roles: ['technician', 'admin'] } },
  { path: 'salles', title: 'Rooms · FixIt Campus', component: RoomListComponent, canActivate: [authGuard] },
  { path: 'salles/:id/tickets', title: 'Room tickets · FixIt Campus', component: RoomTicketsComponent, canActivate: [authGuard] },
  { path: 'admin', title: 'Administration · FixIt Campus', component: AdminDashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['admin'] } },
  { path: 'admin/users', title: 'Users · FixIt Campus', component: UserListComponent, canActivate: [authGuard, roleGuard], data: { roles: ['admin'] } },
  { path: '**', redirectTo: 'tickets' }
];
