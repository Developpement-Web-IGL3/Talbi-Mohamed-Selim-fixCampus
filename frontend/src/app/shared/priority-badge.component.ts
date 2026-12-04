import { Component, Input } from '@angular/core';
import { TicketPriority } from '../models/ticket.types';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  templateUrl: './priority-badge.component.html',
  styleUrl: './priority-badge.component.css'
})
export class PriorityBadgeComponent {
  @Input({ required: true }) priority!: TicketPriority;

  get label(): string {
    return this.priority.charAt(0).toUpperCase() + this.priority.slice(1);
  }
}
