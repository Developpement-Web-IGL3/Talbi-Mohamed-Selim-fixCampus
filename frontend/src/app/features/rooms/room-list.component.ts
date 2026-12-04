import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Room } from '../../models/room.model';
import { RoomInput, RoomService } from './room.service';

@Component({ selector: 'app-room-list', standalone: true, imports: [ReactiveFormsModule, RouterLink], templateUrl: './room-list.component.html', styleUrl: './room-pages.component.css' })
export class RoomListComponent implements OnInit {
  private readonly api = inject(RoomService); private readonly fb = inject(FormBuilder); readonly auth = inject(AuthService);
  rooms: Room[] = []; editingId: number | null = null; error = ''; showForm = false;
  readonly form = this.fb.group({ name: ['', Validators.required], building: ['', Validators.required], floor: [0, Validators.required], equipmentType: ['', Validators.required] });
  ngOnInit(): void { this.load(); }
  load(): void { this.api.getAll().subscribe({ next: rooms => this.rooms = rooms, error: () => this.error = 'Rooms could not be loaded.' }); }
  edit(room: Room): void { this.editingId = room.id; this.showForm = true; this.form.patchValue(room); }
  save(): void { this.form.markAllAsTouched(); if (this.form.invalid) return; const value = this.form.getRawValue() as RoomInput; const request = this.editingId ? this.api.update(this.editingId, value) : this.api.create(value); request.subscribe({ next: () => { this.cancel(); this.load(); }, error: () => this.error = 'Room could not be saved.' }); }
  remove(id: number): void { this.api.delete(id).subscribe({ next: () => this.rooms = this.rooms.filter(room => room.id !== id), error: () => this.error = 'Room could not be deleted.' }); }
  cancel(): void { this.showForm = false; this.editingId = null; this.form.reset({ name: '', building: '', floor: 0, equipmentType: '' }); }
}
