import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { routes } from './app/core/app.routes';
import { authInterceptor } from './app/features/auth/auth.interceptor';
import { errorInterceptor } from './app/features/auth/error.interceptor';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideRouter(routes)
  ]
}).catch((error: unknown) => console.error('Application startup failed', error));