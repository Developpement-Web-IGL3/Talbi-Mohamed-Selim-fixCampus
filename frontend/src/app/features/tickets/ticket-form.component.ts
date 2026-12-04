import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Room } from '../../models/room.model';
import { TicketPriority } from '../../models/ticket.types';
import { RoomService } from '../rooms/room.service';
import { TicketService } from './ticket.service';

const criticalDescription: ValidatorFn = (form: AbstractControl): ValidationErrors | null =>
  form.get('priority')?.value === 'critical' && String(form.get('description')?.value ?? '').trim().length < 30
    ? { criticalDescription: true }
    : null;

@Component({
  selector: 'app-ticket-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './ticket-form.component.html',
  styleUrl: './ticket-pages.component.css'
})
export class TicketFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly api = inject(TicketService);
  private readonly roomsApi = inject(RoomService);

  readonly ticketId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;
  readonly rooms = signal<Room[]>([]);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(180)]],
    description: ['', Validators.required],
    priority: ['medium' as TicketPriority, Validators.required],
    roomId: this.fb.control<number | null>(null)
  }, { validators: criticalDescription });

  ngOnInit(): void {
    this.roomsApi.getAll().subscribe((rooms) => this.rooms.set(rooms));
    if (this.ticketId) {
      this.api.getById(this.ticketId).subscribe((ticket) => this.form.patchValue(ticket));
    }
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    const input = this.form.getRawValue();
    const request = this.ticketId ? this.api.update(this.ticketId, input) : this.api.create(input);
    request.subscribe({
      next: (ticket) => void this.router.navigate(['/tickets', ticket.id]),
      error: () => this.saving.set(false)
    });
  }
}
