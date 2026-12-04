import { computed, inject, Injectable, signal } from '@angular/core';
import { Ticket } from '../../models/ticket.model';
import { TicketFilters, TicketStatus } from '../../models/ticket.types';
import { TicketService } from './ticket.service';

@Injectable({ providedIn: 'root' })
export class TicketStore {
  private readonly ticketService = inject(TicketService);

  readonly tickets = signal<Ticket[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly updatingId = signal<number | null>(null);
  readonly openCount = computed(() => this.count('open'));
  readonly inProgressCount = computed(() => this.count('in_progress'));
  readonly resolvedCount = computed(() => this.count('resolved'));
  readonly closedCount = computed(() => this.count('closed'));

  load(filters: TicketFilters = {}): void {
    this.loading.set(true);
    this.error.set(null);

    this.ticketService.getAll(filters).subscribe({
      next: (tickets) => {
        this.tickets.set(tickets);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Tickets could not be loaded.');
        this.loading.set(false);
      }
    });
  }

  updateStatus(id: number, status: TicketStatus): void {
    this.updatingId.set(id);
    this.ticketService.updateStatus(id, status).subscribe({
      next: (updated) => {
        this.replace(updated);
        this.updatingId.set(null);
      },
      error: () => {
        this.error.set('Ticket status could not be updated.');
        this.updatingId.set(null);
      }
    });
  }

  private count(status: TicketStatus): number {
    return this.tickets().filter((ticket) => ticket.status === status).length;
  }

  private replace(updated: Ticket): void {
    this.tickets.update((tickets) =>
      tickets.map((ticket) => ticket.id === updated.id ? updated : ticket)
    );
  }
}