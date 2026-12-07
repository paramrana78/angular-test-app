import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

interface LoginResponse extends AuthUser {
  accessToken?: string;
  token?: string;
}

/**
 * Auth state backed by DummyJSON's real /auth/login endpoint.
 * Token + user are signals persisted to localStorage via an effect.
 * Demo credentials: emilys / emilyspass
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = 'https://dummyjson.com/auth';

  private readonly _user = signal<AuthUser | null>(this.loadUser());
  private readonly _token = signal<string | null>(localStorage.getItem('att-token'));

  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());

  constructor() {
    effect(() => {
      const user = this._user();
      const token = this._token();
      if (user && token) {
        localStorage.setItem('att-user', JSON.stringify(user));
        localStorage.setItem('att-token', token);
      } else {
        localStorage.removeItem('att-user');
        localStorage.removeItem('att-token');
      }
    });
  }

  login(username: string, password: string): Observable<AuthUser> {
    return this.http
      .post<LoginResponse>(`${this.base}/login`, { username, password, expiresInMins: 60 })
      .pipe(
        tap((res) => {
          this._token.set(res.accessToken ?? res.token ?? null);
          this._user.set({
            id: res.id,
            username: res.username,
            email: res.email,
            firstName: res.firstName,
            lastName: res.lastName,
            image: res.image,
          });
        }),
        map(() => this._user()!),
      );
  }

  logout(): void {
    this._token.set(null);
    this._user.set(null);
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem('att-user');
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
