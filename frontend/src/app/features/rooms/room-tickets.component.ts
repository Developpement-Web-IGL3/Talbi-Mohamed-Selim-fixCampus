import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Ticket } from '../../models/ticket.model';
import { TicketCardComponent } from '../../shared/ticket-card.component';
import { RoomService } from './room.service';

@Component({
  selector: 'app-room-tickets',
  standalone: true,
  imports: [RouterLink, TicketCardComponent],
  templateUrl: './room-tickets.component.html',
  styleUrl: './room-pages.component.css'
})
export class RoomTicketsComponent implements OnInit {
  private readonly api = inject(RoomService);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  readonly roomName = signal('Room tickets');
  readonly tickets = signal<Ticket[] | null>(null);

  ngOnInit(): void {
    this.api.getById(this.id).subscribe((room) => this.roomName.set(room.name));
    this.api.getTickets(this.id).subscribe((tickets) => this.tickets.set(tickets));
  }
}
