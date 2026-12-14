import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Categoria, Encomenda, OrderStatus, ProductStatus, Produto } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-hero">
      <span class="eyebrow">ÁREA DO VENDEDOR</span>
      <h1>Gerenciar loja</h1>
    </section>
    <section class="container admin-layout">
      <aside class="admin-tabs">
        <button [class.selected]="aba === 'produtos'" (click)="aba = 'produtos'">Produtos</button>
        <button [class.selected]="aba === 'categorias'" (click)="aba = 'categorias'">Categorias</button>
        <button [class.selected]="aba === 'encomendas'" (click)="aba = 'encomendas'">Encomendas</button>
      </aside>
      <div class="admin-content">
        <p class="form-error" *ngIf="erro">{{ erro }}</p>
        <p *ngIf="carregando">Carregando dados da loja...</p>

        <ng-container *ngIf="!carregando">
        <div *ngIf="aba === 'categorias'">
          <div class="admin-head"><h2>Categorias</h2></div>
          <form class="inline-form" (ngSubmit)="criarCategoria()">
            <input [(ngModel)]="novaCategoria" name="novaCategoria" required placeholder="Nova categoria" />
            <button class="btn btn-primary" type="submit">Adicionar</button>
          </form>
          <article class="admin-row" *ngFor="let categoria of categorias">
            <strong>{{ categoria.nome }}</strong>
            <div>
              <button type="button" (click)="editarCategoria(categoria)">Editar</button>
              <button type="button" class="danger" (click)="excluirCategoria(categoria)">Excluir</button>
            </div>
          </article>
          <div class="empty-state" *ngIf="!categorias.length">Nenhuma categoria retornada pela API.</div>
        </div>

        <div *ngIf="aba === 'produtos'">
          <div class="admin-head"><h2>Produtos</h2></div>
          <form class="product-form" (ngSubmit)="criarProduto()">
            <input [(ngModel)]="produtoNome" name="produtoNome" required placeholder="Nome do produto" />
            <select [(ngModel)]="produtoCategoria" name="produtoCategoria" required>
              <option [ngValue]="null">Categoria</option>
              <option *ngFor="let categoria of categorias" [ngValue]="categoria.id">{{ categoria.nome }}</option>
            </select>
            <select [(ngModel)]="produtoStatus" name="produtoStatus">
              <option value="ATIVO">Ativo</option>
              <option value="INATIVO">Inativo</option>
            </select>
            <button class="btn btn-primary" type="submit">Adicionar</button>
          </form>
          <article class="admin-row" *ngFor="let produto of produtos">
            <ng-container *ngIf="produtoEmEdicao === produto.id; else produtoSalvo">
              <form class="product-form" (ngSubmit)="salvarEdicaoProduto(produto)">
                <input [(ngModel)]="edicaoNome" [name]="'edicaoNome' + produto.id" required />
                <select [(ngModel)]="edicaoCategoria" [name]="'edicaoCategoria' + produto.id" required>
                  <option *ngFor="let categoria of categorias" [ngValue]="categoria.id">{{ categoria.nome }}</option>
                </select>
                <select [(ngModel)]="edicaoStatus" [name]="'edicaoStatus' + produto.id">
                  <option value="ATIVO">Ativo</option>
                  <option value="INATIVO">Inativo</option>
                </select>
                <button class="btn btn-primary" type="submit">Salvar</button>
                <button type="button" (click)="cancelarEdicaoProduto()">Cancelar</button>
              </form>
            </ng-container>
            <ng-template #produtoSalvo>
              <div>
                <strong>{{ produto.nome }}</strong>
                <small>{{ produto.nomeCategoria }} · {{ produto.statusProduto }}</small>
              </div>
              <div>
                <button type="button" (click)="iniciarEdicaoProduto(produto)">Editar</button>
                <button type="button" class="danger" (click)="excluirProduto(produto)">Excluir</button>
              </div>
            </ng-template>
          </article>
          <div class="empty-state" *ngIf="!produtos.length">Nenhum produto retornado pela API.</div>
        </div>

        <div *ngIf="aba === 'encomendas'">
          <div class="admin-head"><h2>Encomendas</h2></div>
          <article class="order-card" *ngFor="let encomenda of encomendas">
            <div class="order-main">
              <div>
                <span class="order-number">#{{ encomenda.id }} · Cliente {{ encomenda.idCliente }}</span>
                <h3>{{ encomenda.descricao }}</h3>
              </div>
              <select
                [ngModel]="encomenda.statusEncomenda"
                [ngModelOptions]="{ standalone: true }"
                (ngModelChange)="alterarStatus(encomenda, $event)"
              >
                <option value="PREPARACAO">Preparação</option>
                <option value="PRONTA_PARA_BUSCAR">Pronta para buscar</option>
                <option value="ENVIADA">Enviada</option>
              </select>
            </div>
            <div class="order-items">
              <span *ngFor="let item of encomenda.itensEncomenda">🍰 {{ item.nomeProduto }}</span>
            </div>
            <button type="button" class="delete-link" (click)="excluirEncomenda(encomenda)">Excluir encomenda</button>
          </article>
          <div class="empty-state" *ngIf="!encomendas.length && !erro">Nenhuma encomenda retornada pela API.</div>
        </div>
        </ng-container>
      </div>
    </section>
  `,
})
export class AdminComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  aba: 'produtos' | 'categorias' | 'encomendas' = 'produtos';
  carregando = true;
  erro = '';
  categorias: Categoria[] = [];
  produtos: Produto[] = [];
  encomendas: Encomenda[] = [];
  novaCategoria = '';
  produtoNome = '';
  produtoCategoria: number | null = null;
  produtoStatus: ProductStatus = 'ATIVO';
  produtoEmEdicao: number | null = null;
  edicaoNome = '';
  edicaoCategoria: number | null = null;
  edicaoStatus: ProductStatus = 'ATIVO';

  ngOnInit(): void {
    if (!this.auth.isVendor) {
      this.carregando = false;
      this.erro = 'Esta área é exclusiva para vendedores.';
      return;
    }
    this.carregar();
  }

  carregar(): void {
    this.carregando = true;
    this.erro = '';
    this.cdr.markForCheck();
    forkJoin({
      categorias: this.api.categorias(),
      produtos: this.api.produtos(),
      encomendas: this.api.encomendas(),
    }).subscribe({
      next: resultado => {
        this.categorias = resultado.categorias;
        this.produtos = resultado.produtos;
        this.encomendas = resultado.encomendas;
        this.carregando = false;
        this.limparErro();
      },
      error: error => {
        this.carregando = false;
        this.mostrarErro(error, 'Não foi possível carregar os dados da loja.');
      },
    });
  }

  criarCategoria(): void {
    const nome = this.novaCategoria.trim();
    if (!nome) return;

    this.api.criarCategoria(nome).subscribe({
      next: categoria => {
        this.categorias = [...this.categorias, categoria];
        this.novaCategoria = '';
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível criar a categoria.'),
    });
  }

  editarCategoria(categoria: Categoria): void {
    const nome = prompt('Novo nome da categoria', categoria.nome)?.trim();
    if (!nome || nome === categoria.nome) return;

    this.api.editarCategoria(categoria.id, nome).subscribe({
      next: () => this.carregar(),
      error: error => this.mostrarErro(error, 'Não foi possível editar a categoria.'),
    });
  }

  excluirCategoria(categoria: Categoria): void {
    if (!confirm(`Excluir ${categoria.nome}?`)) return;

    this.api.excluirCategoria(categoria.id).subscribe({
      next: () => {
        this.categorias = this.categorias.filter(item => item.id !== categoria.id);
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível excluir a categoria.'),
    });
  }

  criarProduto(): void {
    const nome = this.produtoNome.trim();
    if (!nome || this.produtoCategoria === null) return;

    this.api.criarProduto({
      nome,
      statusProduto: this.produtoStatus,
      idCategoria: this.produtoCategoria,
    }).subscribe({
      next: produto => {
        this.produtos = [...this.produtos, produto];
        this.produtoNome = '';
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível criar o produto.'),
    });
  }

  iniciarEdicaoProduto(produto: Produto): void {
    this.produtoEmEdicao = produto.id;
    this.edicaoNome = produto.nome;
    this.edicaoCategoria = produto.idCategoria;
    this.edicaoStatus = produto.statusProduto;
  }

  cancelarEdicaoProduto(): void {
    this.produtoEmEdicao = null;
  }

  salvarEdicaoProduto(produto: Produto): void {
    const nome = this.edicaoNome.trim();
    if (!nome || this.edicaoCategoria === null) return;

    this.api.editarProduto(produto.id, {
      nome,
      statusProduto: this.edicaoStatus,
      idCategoria: this.edicaoCategoria,
    }).subscribe({
      next: atualizado => {
        this.produtos = this.produtos.map(item => item.id === atualizado.id ? atualizado : item);
        this.produtoEmEdicao = null;
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível editar o produto.'),
    });
  }

  excluirProduto(produto: Produto): void {
    if (!confirm(`Excluir ${produto.nome}?`)) return;

    this.api.excluirProduto(produto.id).subscribe({
      next: () => {
        this.produtos = this.produtos.filter(item => item.id !== produto.id);
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível excluir o produto.'),
    });
  }

  alterarStatus(encomenda: Encomenda, status: string): void {
    if (!this.isOrderStatus(status)) return;

    this.api.alterarStatus(encomenda.id, status).subscribe({
      next: atualizada => {
        this.encomendas = this.encomendas.map(item => item.id === atualizada.id ? atualizada : item);
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível alterar o status da encomenda.'),
    });
  }

  excluirEncomenda(encomenda: Encomenda): void {
    if (!confirm(`Excluir encomenda #${encomenda.id}?`)) return;

    this.api.excluirEncomenda(encomenda.id).subscribe({
      next: () => {
        this.encomendas = this.encomendas.filter(item => item.id !== encomenda.id);
        this.limparErro();
      },
      error: error => this.mostrarErro(error, 'Não foi possível excluir a encomenda.'),
    });
  }

  private isOrderStatus(value: string): value is OrderStatus {
    return value === 'ENVIADA' || value === 'PREPARACAO' || value === 'PRONTA_PARA_BUSCAR';
  }

  private limparErro(): void {
    this.erro = '';
    this.cdr.markForCheck();
  }

  private mostrarErro(error: unknown, fallback: string): void {
    this.erro = apiErrorMessage(error, fallback);
    this.cdr.markForCheck();
  }
}
