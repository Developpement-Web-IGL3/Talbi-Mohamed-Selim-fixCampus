import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ticket } from '../models/ticket.model';
import { PriorityBadgeComponent } from './priority-badge.component';
import { StatusBadgeComponent } from './status-badge.component';
import { TimeAgoPipe } from './time-ago.pipe';

@Component({
  selector: 'app-ticket-card',
  standalone: true,
  imports: [RouterLink, PriorityBadgeComponent, StatusBadgeComponent, TimeAgoPipe],
  templateUrl: './ticket-card.component.html',
  styleUrl: './ticket-card.component.css'
})
export class TicketCardComponent {
  @Input({ required: true }) ticket!: Ticket;
}