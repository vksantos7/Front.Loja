import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { Categoria, Encomenda, Produto } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styles: [`
    .quantity-control {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 12px;
    }

    .quantity-control button {
      width: 36px;
      height: 36px;
      border: 1px solid #decac4;
      border-radius: 50%;
      background: white;
      color: var(--brown);
      cursor: pointer;
    }

    .quantity-control button:disabled {
      opacity: 0.45;
      cursor: default;
    }

    :host .order-dock {
      flex-wrap: wrap;
    }

    :host .order-dock label {
      display: grid;
      gap: 4px;
      font-size: 12px;
    }

    :host .order-dock input {
      min-width: 220px;
      border: 1px solid #decac4;
      border-radius: 5px;
      padding: 8px;
    }

    @media (max-width: 600px) {
      :host .order-dock label,
      :host .order-dock button {
        width: 100%;
      }
    }
  `],
  template: `
    <section class="page-hero">
      <span class="eyebrow">SANDRA CAKES</span>
      <h1>{{ categoriaSelecionada?.nome || 'Cardápio' }}</h1>
      <p>Consulte as categorias e produtos disponíveis na loja.</p>
    </section>

    <section class="container">
      <p class="form-error" *ngIf="erro">{{ erro }}</p>
      <p *ngIf="carregando">Carregando o cardápio...</p>

      <ng-container *ngIf="!carregando && !erro">
        <ng-container *ngIf="!tipo; else produtosDaCategoria">
          <div class="category-cards" *ngIf="categorias.length; else semCategorias">
            <a
              *ngFor="let categoria of categorias"
              [routerLink]="['/catalogo', categoria.id]"
              class="category-card"
            >
              <span class="feature-icon" aria-hidden="true">🧁</span>
              <h2>{{ categoria.nome }}</h2>
              <strong>Ver produtos →</strong>
            </a>
          </div>
          <ng-template #semCategorias>
            <div class="empty-state">Nenhuma categoria foi cadastrada.</div>
          </ng-template>
        </ng-container>

        <ng-template #produtosDaCategoria>
          <a routerLink="/catalogo" class="back-link">← Todas as categorias</a>
          <div class="product-grid">
            <article class="product-card" *ngFor="let produto of produtosFiltrados">
              <div class="product-art">
                <span class="feature-icon" aria-hidden="true">🍰</span>
                <small>{{ produto.nomeCategoria }}</small>
              </div>
              <div class="product-info">
                <h3>{{ produto.nome }}</h3>
                <small>{{ produto.statusProduto }}</small>
                <div class="quantity-control">
                  <button
                    type="button"
                    [disabled]="quantidadeProduto(produto.id) === 0 || enviando"
                    [attr.aria-label]="'Remover uma unidade de ' + produto.nome"
                    (click)="alterarQuantidade(produto, -1)"
                  >−</button>
                  <span>{{ quantidadeProduto(produto.id) }}</span>
                  <button
                    type="button"
                    [disabled]="produto.statusProduto === 'INATIVO' || enviando"
                    [attr.aria-label]="'Adicionar uma unidade de ' + produto.nome"
                    (click)="alterarQuantidade(produto, 1)"
                  >+</button>
                </div>
              </div>
            </article>
            <div *ngIf="!produtosFiltrados.length" class="empty-state">
              Nenhum produto foi retornado para esta categoria.
            </div>
          </div>
        </ng-template>
      </ng-container>
    </section>

    <div class="order-dock" *ngIf="quantidadeSelecionada > 0">
      <span>{{ quantidadeSelecionada }} item(ns) selecionado(s)</span>
      <label>
        Descrição da encomenda
        <input [(ngModel)]="descricaoEncomenda" name="descricaoEncomenda" required />
      </label>
      <button class="btn btn-accent" [disabled]="enviando || !descricaoEncomenda.trim()" (click)="criarEncomenda()">
        {{ enviando ? 'Enviando...' : 'Finalizar encomenda' }}
      </button>
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  categorias: Categoria[] = [];
  produtos: Produto[] = [];
  tipo = '';
  quantidades: Record<number, number> = {};
  descricaoEncomenda = '';
  erro = '';
  carregando = true;
  enviando = false;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.tipo = params.get('tipo') || '';
      this.cdr.markForCheck();
    });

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
        this.erro = apiErrorMessage(error, 'Não foi possível carregar o cardápio.');
        this.carregando = false;
        this.cdr.markForCheck();
      },
    });
  }

  get categoriaSelecionada(): Categoria | undefined {
    return this.categorias.find(categoria => String(categoria.id) === this.tipo);
  }

  get produtosFiltrados(): Produto[] {
    return this.produtos.filter(produto => String(produto.idCategoria) === this.tipo);
  }

  get quantidadeSelecionada(): number {
    return Object.values(this.quantidades).reduce((total, quantidade) => total + quantidade, 0);
  }

  quantidadeProduto(idProduto: number): number {
    return this.quantidades[idProduto] || 0;
  }

  alterarQuantidade(produto: Produto, alteracao: number): void {
    const quantidadeAtual = this.quantidadeProduto(produto.id);
    this.quantidades[produto.id] = Math.max(0, quantidadeAtual + alteracao);
  }

  criarEncomenda(): void {
    if (this.enviando || this.quantidadeSelecionada === 0 || !this.descricaoEncomenda.trim()) return;

    const itensEncomenda = this.produtos
      .flatMap(produto => Array.from(
        { length: this.quantidadeProduto(produto.id) },
        () => ({ idProduto: produto.id }),
      ));

    this.enviando = true;
    this.erro = '';
    this.api.criarEncomenda({
      descricao: this.descricaoEncomenda.trim(),
      itensEncomenda,
    }).subscribe({
      next: (encomenda: Encomenda) => {
        this.quantidades = {};
        this.descricaoEncomenda = '';
        this.router.navigate(['/encomendas'], { queryParams: { criada: encomenda.id } });
      },
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível criar a encomenda.');
        this.enviando = false;
        this.cdr.markForCheck();
      },
    });
  }
}
