import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Room } from '../../models/room.model';
import { TicketFilters } from '../../models/ticket.types';
import { RoomService } from '../rooms/room.service';
import { TicketStore } from './ticket.store';
import { TicketCardComponent } from '../../shared/ticket-card.component';
import { TicketFilterComponent } from '../../shared/ticket-filter.component';

@Component({ selector: 'app-ticket-list', standalone: true, imports: [RouterLink, TicketCardComponent, TicketFilterComponent], templateUrl: './ticket-list.component.html', styleUrl: './ticket-pages.component.css' })
export class TicketListComponent implements OnInit {
  readonly store = inject(TicketStore);
  private readonly router = inject(Router);
  private readonly roomService = inject(RoomService);
  rooms: Room[] = [];
  readonly mine = this.router.url === '/my-tickets';
  ngOnInit(): void {
    this.store.load(this.mine ? { mine: true } : {});
    this.roomService.getAll().subscribe({ next: rooms => this.rooms = rooms, error: () => this.rooms = [] });
  }
  filter(filters: TicketFilters): void { this.store.load({ ...filters, ...(this.mine ? { mine: true } : {}) }); }
  open(id: number): void { void this.router.navigate(['/tickets', id]); }
}
