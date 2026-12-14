import { Injectable, signal } from '@angular/core';
import { TokenResponse } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentSession = signal<TokenResponse | null>(this.readSession());
  readonly session = this.currentSession.asReadonly();

  private readSession(): TokenResponse | null {
    const stored = localStorage.getItem('sandra_session');
    if (!stored) return null;

    try {
      const session = JSON.parse(stored) as TokenResponse;
      if (
        typeof session?.token === 'string' &&
        session.tipo === 'Bearer' &&
        Number.isInteger(session.idUsuario) &&
        typeof session.nome === 'string' &&
        (session.role === 'CLIENTE' || session.role === 'VENDEDOR')
      ) {
        return session;
      }
    } catch {
      this.clearStoredSession();
      return null;
    }

    this.clearStoredSession();
    return null;
  }

  save(session: TokenResponse): void {
    localStorage.setItem('sandra_session', JSON.stringify(session));
    this.currentSession.set(session);
  }

  logout(): void {
    this.clearStoredSession();
    this.currentSession.set(null);
  }

  get token(): string | null {
    return this.session()?.token ?? null;
  }

  get isVendor(): boolean {
    return this.session()?.role === 'VENDEDOR';
  }

  get isLogged(): boolean {
    return !!this.session();
  }

  private clearStoredSession(): void {
    localStorage.removeItem('sandra_session');
    localStorage.removeItem('sandra_token');
  }
}
