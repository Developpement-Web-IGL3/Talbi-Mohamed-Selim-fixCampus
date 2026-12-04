import { Component, OnInit, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PRIORITIES, TicketPriority } from '../../models/ticket.types';
import { TicketStore } from '../tickets/ticket.store';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [TitleCasePipe, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  readonly store = inject(TicketStore);
  readonly priorities = PRIORITIES;

  ngOnInit(): void {
    this.store.load();
  }

  countPriority(priority: TicketPriority): number {
    return this.store.tickets().filter((ticket) => ticket.priority === priority).length;
  }
}
