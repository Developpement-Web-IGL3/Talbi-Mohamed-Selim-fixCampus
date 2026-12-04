import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Room } from '../../models/room.model';
import { AuthService } from '../auth/auth.service';
import { RoomService } from './room.service';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './room-list.component.html',
  styleUrl: './room-pages.component.css'
})
export class RoomListComponent implements OnInit {
  private readonly api = inject(RoomService);
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);

  readonly rooms = signal<Room[] | null>(null);
  readonly showForm = signal(false);
  editingId: number | null = null;
  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    building: ['', Validators.required],
    floor: [0, [Validators.required, Validators.min(0)]],
    equipmentType: ['', Validators.required]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe((rooms) => this.rooms.set(rooms));
  }

  add(): void {
    this.cancel();
    this.showForm.set(true);
  }

  edit(room: Room): void {
    this.editingId = room.id;
    this.form.patchValue(room);
    this.showForm.set(true);
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const room = this.form.getRawValue();
    const request = this.editingId ? this.api.update(this.editingId, room) : this.api.create(room);
    request.subscribe(() => {
      this.cancel();
      this.load();
    });
  }

  remove(room: Room): void {
    if (!confirm(`Delete ${room.name}?`)) return;
    this.api.delete(room.id).subscribe(() => this.rooms.update((rooms) => rooms?.filter((r) => r.id !== room.id) ?? null));
  }

  cancel(): void {
    this.showForm.set(false);
    this.editingId = null;
    this.form.reset();
  }
}
