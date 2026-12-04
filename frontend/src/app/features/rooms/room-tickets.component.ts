import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ticket } from '../../models/ticket.model';
import { RoomService } from './room.service';
import { TicketCardComponent } from '../../shared/ticket-card.component';

@Component({ selector: 'app-room-tickets', standalone: true, imports: [RouterLink, TicketCardComponent], templateUrl: './room-tickets.component.html', styleUrl: './room-pages.component.css' })
export class RoomTicketsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute); private readonly api = inject(RoomService);
  readonly roomName = signal('Room tickets'); readonly tickets = signal<Ticket[]>([]); readonly error = signal('');
  ngOnInit(): void { const id = Number(this.route.snapshot.paramMap.get('id')); this.api.getById(id).subscribe({ next: room => this.roomName.set(room.name), error: () => this.error.set('Room could not be loaded.') }); this.api.getTickets(id).subscribe({ next: tickets => this.tickets.set(tickets), error: () => this.error.set('Tickets could not be loaded.') }); }
}
