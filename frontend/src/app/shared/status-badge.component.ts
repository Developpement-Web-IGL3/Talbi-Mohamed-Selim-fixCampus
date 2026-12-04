import { Component, Input } from '@angular/core';
import { TicketStatus } from '../models/ticket.types';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css'
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: TicketStatus;

  get label(): string {
    return this.status === 'in_progress'
      ? 'In progress'
      : this.status.charAt(0).toUpperCase() + this.status.slice(1);
  }
}
