import { Injectable, signal } from '@angular/core';
import { TokenResponse } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  session = signal<TokenResponse | null>(this.readSession());

  private readSession(): TokenResponse | null {
    try { return JSON.parse(localStorage.getItem('sandra_session') || 'null'); } catch { return null; }
  }

  save(session: TokenResponse) {
    localStorage.setItem('sandra_token', session.token);
    localStorage.setItem('sandra_session', JSON.stringify(session));
    this.session.set(session);
  }

  logout() {
    localStorage.removeItem('sandra_token');
    localStorage.removeItem('sandra_session');
    this.session.set(null);
  }

  get isVendor() { return this.session()?.role === 'VENDEDOR'; }
  get isLogged() { return !!this.session(); }
}
