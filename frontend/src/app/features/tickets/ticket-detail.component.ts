import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Ticket } from '../../models/ticket.model';
import { NEXT_STATUS, STATUS_LABELS } from '../../models/ticket.types';
import { PriorityBadgeComponent } from '../../shared/priority-badge.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { TimeAgoPipe } from '../../shared/time-ago.pipe';
import { AuthService } from '../auth/auth.service';
import { TicketService } from './ticket.service';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, PriorityBadgeComponent, StatusBadgeComponent, TimeAgoPipe],
  templateUrl: './ticket-detail.component.html',
  styleUrl: './ticket-pages.component.css'
})
export class TicketDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(TicketService);
  readonly auth = inject(AuthService);

  readonly ticket = signal<Ticket | null>(null);
  readonly loadFailed = signal(false);
  readonly busy = signal(false);

  readonly isStaff = computed(() => ['technician', 'admin'].includes(this.auth.currentUser()?.role ?? ''));
  readonly canEdit = computed(() => {
    const ticket = this.ticket();
    const user = this.auth.currentUser();
    return !!ticket && !!user && (user.role !== 'member' || ticket.authorId === user.id);
  });
  readonly nextStatus = computed(() => {
    const ticket = this.ticket();
    return ticket ? NEXT_STATUS[ticket.status] : null;
  });
  // Moving to in_progress as a technician also assigns the ticket to them (done by the API).
  readonly nextStatusLabel = computed(() => {
    const status = this.nextStatus();
    if (!status) return '';
    if (status === 'in_progress' && this.auth.currentUser()?.role === 'technician') return 'Take charge';
    return 'Mark ' + STATUS_LABELS[status].toLowerCase();
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getById(id).subscribe({
      next: (ticket) => this.ticket.set(ticket),
      error: () => this.loadFailed.set(true)
    });
  }

  changeStatus(): void {
    const ticket = this.ticket();
    const status = this.nextStatus();
    if (!ticket || !status) return;
    this.busy.set(true);
    this.api.updateStatus(ticket.id, status)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe((updated) => this.ticket.set(updated));
  }

  delete(): void {
    const ticket = this.ticket();
    if (!ticket || !confirm(`Delete ticket #${ticket.id}?`)) return;
    this.busy.set(true);
    this.api.delete(ticket.id)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe(() => void this.router.navigate(['/tickets']));
  }
}
