import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UserRole } from '../../models/user.model';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as UserRole[];

  if (!auth.token()) {
    return router.createUrlTree(['/login']);
  }

  const user = auth.currentUser();
  if (user) {
    return allowedRoles.includes(user.role)
      ? true
      : router.createUrlTree(['/tickets']);
  }

  return auth.loadCurrentUser().pipe(
    map((currentUser) => currentUser && allowedRoles.includes(currentUser.role)
      ? true
      : router.createUrlTree(['/tickets'])),
    catchError(() => of(router.createUrlTree(['/login'])))
  );
};