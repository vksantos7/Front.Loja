import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Categoria, Produto } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">SANDRA CAKES</span>
        <h1>Encontre os produtos disponíveis na loja.</h1>
        <p>As categorias e os produtos são carregados diretamente do catálogo da loja.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" routerLink="/catalogo">{{ auth.isLogged ? 'Ver catálogo' : 'Entrar para ver o catálogo' }}</a>
          <a *ngIf="!auth.isLogged" class="btn btn-outline" routerLink="/cadastro">Criar conta</a>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="cake"><div class="cake-top">✿</div><div class="cake-layer layer-one"></div><div class="cake-layer layer-two"></div></div>
        <div class="berry b1">●</div><div class="berry b2">●</div><div class="berry b3">●</div>
      </div>
    </section>

    <section class="section" *ngIf="auth.isLogged">
      <div class="section-heading">
        <span>CATÁLOGO DA LOJA</span>
        <h2>Categorias</h2>
      </div>
      <p class="form-error" *ngIf="erro">{{ erro }}</p>
      <p *ngIf="carregando">Carregando dados da loja...</p>
      <div class="category-cards" *ngIf="!carregando && !erro && categorias.length">
        <a *ngFor="let categoria of categorias" [routerLink]="['/catalogo', categoria.id]" class="category-card">
          <span class="feature-icon" aria-hidden="true">🧁</span>
          <h3>{{ categoria.nome }}</h3>
          <strong>Ver produtos →</strong>
        </a>
      </div>
      <div class="empty-state" *ngIf="!carregando && !erro && !categorias.length">
        Nenhuma categoria foi cadastrada.
      </div>
      <div class="section-heading" *ngIf="!carregando && !erro">
        <span>CATÁLOGO DA LOJA</span>
        <h2>Produtos</h2>
      </div>
      <div class="product-grid" *ngIf="!carregando && !erro">
        <article class="product-card" *ngFor="let produto of produtos">
          <div class="product-art">
            <span class="feature-icon" aria-hidden="true">🍰</span>
            <small>{{ produto.nomeCategoria }}</small>
          </div>
          <div class="product-info">
            <h3>{{ produto.nome }}</h3>
            <small>{{ produto.statusProduto }}</small>
          </div>
        </article>
      </div>
      <div class="empty-state" *ngIf="!carregando && !erro && !produtos.length">
        Nenhum produto foi cadastrado.
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);

  categorias: Categoria[] = [];
  produtos: Produto[] = [];
  erro = '';
  carregando = false;

  ngOnInit(): void {
    if (!this.auth.isLogged) return;

    this.carregando = true;
    forkJoin({
      categorias: this.api.categorias(),
      produtos: this.api.produtos(),
    }).subscribe({
      next: resultado => {
        this.categorias = resultado.categorias;
        this.produtos = resultado.produtos;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível carregar os dados da loja.');
        this.carregando = false;
        this.cdr.markForCheck();
      },
    });
  }
}
