import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Room } from '../../models/room.model';
import { RoomService } from '../rooms/room.service';
import { TicketService } from './ticket.service';

const criticalDescription: ValidatorFn = (control: AbstractControl): ValidationErrors | null => control.get('priority')?.value === 'critical' && String(control.get('description')?.value ?? '').trim().length < 30 ? { criticalDescription: true } : null;

@Component({ selector: 'app-ticket-form', standalone: true, imports: [ReactiveFormsModule, RouterLink], templateUrl: './ticket-form.component.html', styleUrl: './ticket-pages.component.css' })
export class TicketFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder); private readonly route = inject(ActivatedRoute); private readonly router = inject(Router); private readonly api = inject(TicketService); private readonly roomsApi = inject(RoomService);
  rooms: Room[] = []; error = ''; saving = false; ticketId: number | null = null;
  readonly form = this.fb.group({ title: ['', [Validators.required]], description: ['', [Validators.required]], priority: ['medium', [Validators.required]], roomId: [null as number | null] }, { validators: criticalDescription });
  ngOnInit(): void { this.roomsApi.getAll().subscribe({ next: rooms => this.rooms = rooms }); this.ticketId = Number(this.route.snapshot.paramMap.get('id')) || null; if (this.ticketId) this.api.getById(this.ticketId).subscribe({ next: t => this.form.patchValue({ title: t.title, description: t.description, priority: t.priority, roomId: t.roomId }), error: () => this.error = 'Ticket could not be loaded.' }); }
  submit(): void { this.form.markAllAsTouched(); if (this.form.invalid) return; this.saving = true; const input = this.form.getRawValue() as { title: string; description: string; priority: 'low' | 'medium' | 'high' | 'critical'; roomId: number | null }; const request = this.ticketId ? this.api.update(this.ticketId, input) : this.api.create(input); request.subscribe({ next: ticket => void this.router.navigate(['/tickets', ticket.id]), error: () => { this.error = 'Ticket could not be saved.'; this.saving = false; } }); }
}
