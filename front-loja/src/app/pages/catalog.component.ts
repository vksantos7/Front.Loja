import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Produto } from '../models';

type CategoriaSlug = 'bolos' | 'doces' | 'salgados';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styles: [
    `
      .category-image {
        display: block;
        width: 150px;
        height: 120px;
        margin: 0 auto;
        object-fit: contain;
      }
    `,
  ],
  template: `
    <section class="page-hero">
      <span class="eyebrow">SANDRA CAKES</span>
      <h1>{{ tipoTitulo }}</h1>
      <p>Escolha suas delícias e monte sua encomenda.</p>
    </section>
    <section class="container">
      <div class="category-cards" *ngIf="!tipo">
        <a *ngFor="let categoria of principais" [routerLink]="['/catalogo', categoria.slug]" class="category-card">
          <img class="category-image" [src]="categoria.imagem" [alt]="categoria.nome" />
          <h2>{{ categoria.nome }}</h2>
          <p>{{ categoria.descricao }}</p>
          <strong>Explorar {{ categoria.nome }} →</strong>
        </a>
      </div>
      <ng-container *ngIf="tipo">
        <a routerLink="/catalogo" class="back-link">← Todas as categorias</a>
        <div class="subcategory-list">
          <button (click)="filtrarOpcao = ''" [class.selected]="!filtrarOpcao">Todas as opções</button>
          <button
            *ngFor="let opcao of opcoesProduto"
            (click)="filtrarOpcao = opcao"
            [class.selected]="filtrarOpcao === opcao"
          >
            {{ opcao }}
          </button>
        </div>
        <div class="catalog-toolbar">
          <span class="status-message">{{ mensagem }}</span>
        </div>
        <div class="product-grid">
          <article class="product-card" *ngFor="let produto of filtrados">
            <div class="product-art">
              <img class="product-image" [src]="imagem(produto)" [alt]="produto.nome" />
              <small>{{ produto.nomeCategoria }}</small>
            </div>
            <div class="product-info">
              <h3>{{ produto.nome }}</h3>
              <button
                class="btn btn-primary"
                [disabled]="produto.statusProduto === 'INATIVO'"
                (click)="adicionar(produto)"
              >
                {{ selecionados[produto.id] ? 'Adicionado ✓' : 'Adicionar à encomenda' }}
              </button>
            </div>
          </article>
          <div *ngIf="!filtrados.length && !mensagem" class="empty-state">
            Nenhuma opção encontrada nesta categoria.
          </div>
        </div>
      </ng-container>
    </section>
    <div class="order-dock" *ngIf="count > 0">
      <span>{{ count }} item(ns) selecionado(s)</span>
      <button class="btn btn-accent" (click)="encomendar()">Finalizar encomenda</button>
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);
  produtos: Produto[] = [];
  tipo = '';
  selecionados: { [key: string]: boolean } = {};
  mensagem = '';
  filtrarOpcao = '';

  opcoes: Record<CategoriaSlug, string[]> = {
    bolos: ['Bolo de limão', 'Bolo de chocolate', 'Bolo de baunilha', 'Bolo de morango', 'Bolo de cenoura'],
    doces: ['Brigadeiro', 'Beijinho', 'Casadinho', 'Trufa', 'Camafeu'],
    salgados: ['Coxinha', 'Empada', 'Esfiha', 'Kibe', 'Quiche'],
  };

  principais: { slug: CategoriaSlug; nome: string; descricao: string; imagem: string }[] = [
    {
      slug: 'bolos',
      nome: 'Bolos',
      descricao: 'Bolos personalizados, aniversários e celebrações.',
      imagem: '/images/bolo-artesanal.svg',
    },
    {
      slug: 'doces',
      nome: 'Doces',
      descricao: 'Brigadeiro, beijinho, trufas e doces finos.',
      imagem: '/images/doces-artesanais.svg',
    },
    {
      slug: 'salgados',
      nome: 'Salgados',
      descricao: 'Coxinhas, esfihas, empadas e kits para festas.',
      imagem: '/images/salgados-artesanais.svg',
    },
  ];

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.tipo = params.get('tipo') || '';
      this.filtrarOpcao = '';
    });

    this.api.produtos().subscribe({
      next: produtos => {
        this.produtos = produtos;
        this.cdr.markForCheck();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar o cardápio.';
        this.cdr.markForCheck();
      },
    });
  }

  get tipoTitulo() {
    if (this.tipo === 'bolos') return 'Bolos artesanais';
    if (this.tipo === 'doces') return 'Doces artesanais';
    if (this.tipo === 'salgados') return 'Salgados fresquinhos';
    return 'Nosso cardápio';
  }

  get opcoesProduto(): string[] {
    return this.tipo in this.opcoes ? this.opcoes[this.tipo as CategoriaSlug] : [];
  }

  get filtrados() {
    if (!this.tipo) return this.produtos;

    let lista = this.produtos.filter(
      produto => produto.nomeCategoria?.toLowerCase() === this.tipo,
    );
    if (this.filtrarOpcao) {
      const opcao = this.filtrarOpcao.toLowerCase().replace(/^bolo de /, '');
      lista = lista.filter(produto => produto.nome.toLowerCase().includes(opcao));
    }
    return lista;
  }

  get count() {
    return Object.values(this.selecionados).filter(Boolean).length;
  }

  adicionar(produto: Produto) {
    const id = String(produto.id);
    this.selecionados[id] = !this.selecionados[id];
    this.mensagem = this.selecionados[id] ? `${produto.nome} adicionado` : '';
  }

  imagem(produto: Produto) {
    const categoria = produto.nomeCategoria?.toLowerCase() || '';
    if (categoria.includes('bolo')) return '/images/bolo-artesanal.svg';
    if (categoria.includes('doce')) return '/images/doces-artesanais.svg';
    return '/images/salgados-artesanais.svg';
  }

  encomendar() {
    if (!this.auth.isLogged) {
      this.mensagem = 'Entre para realizar sua encomenda.';
      return;
    }

    const itensEncomenda = Object.entries(this.selecionados)
      .filter(([, selecionado]) => selecionado)
      .map(([idProduto]) => ({ idProduto }));
    const nomes = this.produtos
      .filter(produto => this.selecionados[String(produto.id)])
      .map(produto => produto.nome)
      .join(', ');

    this.api
      .criarEncomenda({
        descricao: `Encomenda pelo cardápio - ${this.tipoTitulo}${nomes ? `: ${nomes}` : ''}`,
        itensEncomenda,
      })
      .subscribe({
        next: () => {
          this.selecionados = {};
          this.router.navigate(['/encomendas']);
        },
        error: error => {
          this.mensagem = error.error?.mensagem || 'Não foi possível criar a encomenda.';
          this.cdr.markForCheck();
        },
      });
  }
}
