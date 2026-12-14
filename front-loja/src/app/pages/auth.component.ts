import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { TokenResponse } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-art">
          <span>🍰</span>
          <h2>O doce que torna o dia especial</h2>
        </div>
        <div class="auth-form">
          <span class="eyebrow">SANDRA CAKES</span>
          <h1>{{ cadastro ? 'Crie sua conta' : 'Bem-vinda de volta' }}</h1>
          <p>{{ cadastro ? 'Cadastre-se para fazer encomendas' : 'Entre para acompanhar seus pedidos' }}</p>
          <form (ngSubmit)="submit()">
            <label *ngIf="cadastro">
              Nome
              <input [(ngModel)]="nome" name="nome" required placeholder="Seu nome" />
            </label>
            <label>
              E-mail
              <input [(ngModel)]="email" name="email" type="email" required placeholder="seu@email.com" />
            </label>
            <label>
              Senha
              <input [(ngModel)]="senha" name="senha" type="password" required placeholder="Sua senha" />
            </label>
            <div class="form-error" *ngIf="erro">{{ erro }}</div>
            <button class="btn btn-primary full" type="submit" [disabled]="enviando">
              {{ enviando ? 'Aguarde...' : cadastro ? 'Criar conta' : 'Entrar' }}
            </button>
          </form>
          <p class="auth-switch">
            {{ cadastro ? 'Já tem uma conta?' : 'Ainda não tem conta?' }}
            <a [routerLink]="cadastro ? '/login' : '/cadastro'">{{ cadastro ? 'Entrar' : 'Criar conta' }}</a>
          </p>
        </div>
      </div>
    </section>
  `,
})
export class AuthComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly cadastro = this.route.snapshot.data['mode'] === 'cadastro';
  nome = '';
  email = '';
  senha = '';
  erro = '';
  enviando = false;

  submit(): void {
    if (this.enviando) return;

    this.erro = '';
    this.enviando = true;
    const request = this.cadastro
      ? this.api.cadastro({ nome: this.nome.trim(), email: this.email.trim(), senha: this.senha })
      : this.api.login({ email: this.email.trim(), senha: this.senha });

    request.subscribe({
      next: session => this.onAuthenticated(session),
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível autenticar.');
        this.enviando = false;
        this.cdr.markForCheck();
      },
    });
  }

  private onAuthenticated(session: TokenResponse): void {
    this.auth.save(session);
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const destination = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : '/catalogo';
    this.router.navigateByUrl(destination);
  }
}
