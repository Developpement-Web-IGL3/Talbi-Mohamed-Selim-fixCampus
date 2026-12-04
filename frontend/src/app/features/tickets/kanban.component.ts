import { Component, OnInit, inject } from '@angular/core';
import { TicketStatus } from '../../models/ticket.types';
import { TicketStore } from './ticket.store';
import { TicketCardComponent } from '../../shared/ticket-card.component';

@Component({ selector: 'app-kanban', standalone: true, imports: [TicketCardComponent], templateUrl: './kanban.component.html', styleUrl: './ticket-pages.component.css' })
export class KanbanComponent implements OnInit {
  readonly store = inject(TicketStore); readonly columns: { status: TicketStatus; label: string }[] = [{ status: 'open', label: 'Open' }, { status: 'in_progress', label: 'In progress' }, { status: 'resolved', label: 'Resolved' }, { status: 'closed', label: 'Closed' }];
  ngOnInit(): void { this.store.load(); }
  tickets(status: TicketStatus) { return this.store.tickets().filter(ticket => ticket.status === status); }
  advance(id: number, status: TicketStatus): void { this.store.updateStatus(id, status); }
}
