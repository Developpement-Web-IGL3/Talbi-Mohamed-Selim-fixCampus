import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Room } from '../../models/room.model';
import { Ticket } from '../../models/ticket.model';

export type RoomInput = Omit<Room, 'id'>;
@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly http = inject(HttpClient); private readonly url = environment.apiUrl + '/rooms';
  getAll(): Observable<Room[]> { return this.http.get<Room[]>(this.url); }
  getById(id: number): Observable<Room> { return this.http.get<Room>(this.url + '/' + id); }
  getTickets(id: number): Observable<Ticket[]> { return this.http.get<Ticket[]>(this.url + '/' + id + '/tickets'); }
  create(room: RoomInput): Observable<Room> { return this.http.post<Room>(this.url, this.toApi(room)); }
  update(id: number, room: Partial<RoomInput>): Observable<Room> { return this.http.put<Room>(this.url + '/' + id, this.toApi(room)); }
  delete(id: number): Observable<void> { return this.http.delete<void>(this.url + '/' + id); }
  private toApi(room: Partial<RoomInput>): Record<string, unknown> { const body: Record<string, unknown> = { ...room }; if ('equipmentType' in body) { body['equipment_type'] = body['equipmentType']; delete body['equipmentType']; } return body; }
}
