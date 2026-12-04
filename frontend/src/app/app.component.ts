import { Component, OnInit, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from './features/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  host: { '[class.with-shell]': 'showShell()' }
})
export class AppComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  // Auth pages use a centered layout without the app navigation.
  readonly showShell = computed(() => !['/login', '/register'].some((path) => this.url().startsWith(path)));

  constructor() {
    // An API error belongs to the page that caused it; /login keeps the "session expired" notice.
    effect(() => {
      if (!this.url().startsWith('/login')) this.auth.clearErrorMessage();
    });
  }

  ngOnInit(): void {
    if (this.auth.token()) {
      this.auth.loadCurrentUser().subscribe({ error: () => undefined });
    }
  }

  toggleTheme(): void {
    const theme = document.documentElement.dataset['theme'] === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset['theme'] = theme;
    localStorage.setItem('theme', theme);
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
