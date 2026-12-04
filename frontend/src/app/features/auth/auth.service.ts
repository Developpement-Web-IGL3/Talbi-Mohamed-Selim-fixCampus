import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../../models/user.model';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterDetails extends LoginCredentials {
  name: string;
}

interface AuthResponse {
  user: User;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageKey = 'fixit-campus-token';

  readonly token = signal<string | null>(this.readToken());
  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly errorMessage = signal<string | null>(null);

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(environment.apiUrl + '/auth/login', credentials)
      .pipe(tap((response) => this.setSession(response)));
  }

  register(details: RegisterDetails): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(environment.apiUrl + '/auth/register', details)
      .pipe(tap((response) => this.setSession(response)));
  }

  loadCurrentUser(): Observable<User | null> {
    if (!this.token()) {
      return of(null);
    }

    return this.http.get<{ user: User }>(environment.apiUrl + '/auth/me').pipe(
      tap((response) => this.currentUser.set(response.user)),
      tap(() => this.errorMessage.set(null)),
      map((response) => response.user)
    );
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }

    this.token.set(null);
    this.currentUser.set(null);
    this.errorMessage.set(null);
  }

  setErrorMessage(message: string): void {
    this.errorMessage.set(message);
  }

  clearErrorMessage(): void {
    this.errorMessage.set(null);
  }

  private setSession(response: AuthResponse): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.storageKey, response.token);
    }

    this.token.set(response.token);
    this.currentUser.set(response.user);
    this.errorMessage.set(null);
  }

  private readToken(): string | null {
    return typeof localStorage === 'undefined'
      ? null
      : localStorage.getItem(this.storageKey);
  }
}