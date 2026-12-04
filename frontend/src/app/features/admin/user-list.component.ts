import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User, UserRole } from '../../models/user.model';
import { AuthService } from '../auth/auth.service';
import { UserService } from './user.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './user-list.component.html',
  styleUrl: '../rooms/room-pages.component.css'
})
export class UserListComponent implements OnInit {
  private readonly api = inject(UserService);
  readonly auth = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly roles: UserRole[] = ['member', 'technician', 'admin'];

  ngOnInit(): void {
    this.api.getAll().subscribe((users) => this.users.set(users));
  }

  changeRole(user: User, select: HTMLSelectElement): void {
    const role = select.value as UserRole;
    if (!confirm(`Make ${user.name} a ${role}?`)) {
      select.value = user.role;
      return;
    }
    this.api.updateRole(user.id, role).subscribe({
      next: (updated) => this.users.update((users) => users.map((u) => (u.id === updated.id ? updated : u))),
      error: () => (select.value = user.role)
    });
  }

  remove(user: User): void {
    if (!confirm(`Delete ${user.name}?`)) return;
    this.api.delete(user.id).subscribe(() => this.users.update((users) => users.filter((u) => u.id !== user.id)));
  }
}
