import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Ticket } from '../models/ticket.model';
import { PriorityBadgeComponent } from './priority-badge.component';
import { StatusBadgeComponent } from './status-badge.component';
import { TimeAgoPipe } from './time-ago.pipe';

@Component({
  selector: 'app-ticket-card',
  standalone: true,
  imports: [PriorityBadgeComponent, StatusBadgeComponent, TimeAgoPipe],
  templateUrl: './ticket-card.component.html',
  styleUrl: './ticket-card.component.css'
})
export class TicketCardComponent {
  @Input({ required: true }) ticket!: Ticket;
  @Output() selected = new EventEmitter<Ticket>();
}