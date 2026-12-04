import { Component, OnInit, inject } from '@angular/core';
import { NEXT_STATUS, STATUSES, STATUS_LABELS, TicketStatus } from '../../models/ticket.types';
import { TicketCardComponent } from '../../shared/ticket-card.component';
import { TicketStore } from './ticket.store';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [TicketCardComponent],
  templateUrl: './kanban.component.html',
  styleUrl: './ticket-pages.component.css'
})
export class KanbanComponent implements OnInit {
  readonly store = inject(TicketStore);
  readonly statuses = STATUSES;
  readonly labels = STATUS_LABELS;
  readonly next = NEXT_STATUS;

  ngOnInit(): void {
    this.store.load();
  }

  tickets(status: TicketStatus) {
    return this.store.tickets().filter((ticket) => ticket.status === status);
  }
}
