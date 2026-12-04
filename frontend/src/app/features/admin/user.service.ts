import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/users';

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.url);
  }

  updateRole(id: number, role: UserRole): Observable<User> {
    return this.http.put<User>(this.url + '/' + id, { role });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.url + '/' + id);
  }
}
