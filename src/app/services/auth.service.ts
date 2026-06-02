import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { FeedbackApiService } from './feedback-api.service';

const tokenStorageKey = 'feedback-admin-token';
const userStorageKey = 'feedback-admin-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(FeedbackApiService);
  private readonly tokenState = signal<string | null>(
    localStorage.getItem(tokenStorageKey),
  );
  private readonly usernameState = signal<string | null>(
    localStorage.getItem(userStorageKey),
  );

  readonly token = this.tokenState.asReadonly();
  readonly username = this.usernameState.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.tokenState()));

  login(username: string, password: string) {
    return this.api.login(username, password).pipe(
      tap((response) => {
        localStorage.setItem(tokenStorageKey, response.token);
        localStorage.setItem(userStorageKey, response.username);
        this.tokenState.set(response.token);
        this.usernameState.set(response.username);
      }),
    );
  }

  logout() {
    const token = this.tokenState();
    this.clearSession();

    if (!token) {
      return;
    }

    this.api.logout(token).subscribe({ error: () => undefined });
  }

  private clearSession(): void {
    localStorage.removeItem(tokenStorageKey);
    localStorage.removeItem(userStorageKey);
    this.tokenState.set(null);
    this.usernameState.set(null);
  }
}
