import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Room } from '../models/room.model';
import { TicketFilters, TicketPriority, TicketStatus } from '../models/ticket.types';

@Component({
  selector: 'app-ticket-filter',
  standalone: true,
  templateUrl: './ticket-filter.component.html',
  styleUrl: './ticket-filter.component.css'
})
export class TicketFilterComponent {
  @Input() rooms: Room[] = [];
  @Output() filtersChanged = new EventEmitter<TicketFilters>();

  statusValue = '';
  priorityValue = '';
  roomValue = '';

  updateStatus(value: string): void {
    this.statusValue = value;
    this.emitFilters();
  }

  updatePriority(value: string): void {
    this.priorityValue = value;
    this.emitFilters();
  }

  updateRoom(value: string): void {
    this.roomValue = value;
    this.emitFilters();
  }

  private emitFilters(): void {
    const filters: TicketFilters = {};

    if (this.statusValue) filters.status = this.statusValue as TicketStatus;
    if (this.priorityValue) filters.priority = this.priorityValue as TicketPriority;
    if (this.roomValue) filters.roomId = Number(this.roomValue);

    this.filtersChanged.emit(filters);
  }
}