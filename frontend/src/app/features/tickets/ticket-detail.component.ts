import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Ticket } from '../../models/ticket.model';
import { TicketStatus } from '../../models/ticket.types';
import { TicketService } from './ticket.service';
import { TicketStore } from './ticket.store';
import { PriorityBadgeComponent } from '../../shared/priority-badge.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { TimeAgoPipe } from '../../shared/time-ago.pipe';

@Component({ selector: 'app-ticket-detail', standalone: true, imports: [RouterLink, PriorityBadgeComponent, StatusBadgeComponent, TimeAgoPipe], templateUrl: './ticket-detail.component.html', styleUrl: './ticket-pages.component.css' })
export class TicketDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute); private readonly router = inject(Router); private readonly api = inject(TicketService);
  readonly auth = inject(AuthService); readonly store = inject(TicketStore); readonly ticket = signal<Ticket | null>(null); readonly error = signal('');
  readonly canEdit = computed(() => { const t = this.ticket(); const u = this.auth.currentUser(); return !!t && !!u && (u.role !== 'member' || t.authorId === u.id); });
  readonly nextStatus = computed<TicketStatus | null>(() => { const s = this.ticket()?.status; return s === 'open' ? 'in_progress' : s === 'in_progress' ? 'resolved' : s === 'resolved' ? 'closed' : null; });
  ngOnInit(): void { const id = Number(this.route.snapshot.paramMap.get('id')); this.api.getById(id).subscribe({ next: t => this.ticket.set(t), error: () => this.error.set('Ticket could not be loaded.') }); }
  changeStatus(): void { const t = this.ticket(); const status = this.nextStatus(); if (!t || !status) return; this.api.updateStatus(t.id, status).subscribe({ next: updated => this.ticket.set(updated), error: () => this.error.set('Status could not be updated.') }); }
  takeCharge(): void { const t = this.ticket(); const user = this.auth.currentUser(); if (!t || !user) return; this.api.assign(t.id, user.id).subscribe({ next: assigned => { this.ticket.set(assigned); this.api.updateStatus(t.id, 'in_progress').subscribe({ next: updated => this.ticket.set(updated), error: () => this.error.set('Ticket was assigned, but its status could not be changed.') }); }, error: () => this.error.set('Ticket could not be assigned.') }); }
  delete(): void { const t = this.ticket(); if (!t) return; this.api.delete(t.id).subscribe({ next: () => void this.router.navigate(['/tickets']), error: () => this.error.set('Ticket could not be deleted.') }); }
}
