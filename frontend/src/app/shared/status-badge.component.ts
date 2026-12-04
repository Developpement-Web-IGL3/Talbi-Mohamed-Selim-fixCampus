import { Component, Input } from '@angular/core';
import { STATUS_LABELS, TicketStatus } from '../models/ticket.types';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css'
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: TicketStatus;

  get label(): string {
    return STATUS_LABELS[this.status];
  }
}
