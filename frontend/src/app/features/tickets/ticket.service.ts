import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Ticket } from '../../models/ticket.model';
import { TicketFilters, TicketPriority, TicketStatus } from '../../models/ticket.types';

export interface TicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
  roomId: number | null;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tickets';

  getAll(filters: TicketFilters = {}): Observable<Ticket[]> {
    let params = new HttpParams();

    if (filters.status) params = params.set('status', filters.status);
    if (filters.priority) params = params.set('priority', filters.priority);
    if (filters.roomId !== undefined) params = params.set('room_id', filters.roomId);
    if (filters.mine) params = params.set('mine', 'true');

    return this.http.get<Ticket[]>(this.url, { params });
  }

  getById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(this.url + '/' + id);
  }

  create(input: TicketInput): Observable<Ticket> {
    return this.http.post<Ticket>(this.url, this.toApiInput(input));
  }

  update(id: number, input: Partial<TicketInput>): Observable<Ticket> {
    return this.http.put<Ticket>(this.url + '/' + id, this.toApiInput(input));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.url + '/' + id);
  }

  updateStatus(id: number, status: TicketStatus): Observable<Ticket> {
    return this.http.patch<Ticket>(this.url + '/' + id + '/status', { status });
  }

  assign(id: number, technicianId: number): Observable<Ticket> {
    return this.http.patch<Ticket>(this.url + '/' + id + '/assign', {
      technician_id: technicianId
    });
  }

  private toApiInput(input: Partial<TicketInput>): Record<string, unknown> {
    const body: Record<string, unknown> = { ...input };

    if ('roomId' in body) {
      body['room_id'] = body['roomId'];
      delete body['roomId'];
    }

    return body;
  }
}