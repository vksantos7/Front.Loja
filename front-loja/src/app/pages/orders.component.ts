import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Encomenda, OrderStatus } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <span class="eyebrow">ENCOMENDAS</span>
      <h1>{{ auth.isVendor ? 'Todas as encomendas' : 'Minhas encomendas' }}</h1>
    </section>
    <section class="container">
      <div class="orders-head">
        <p>{{ encomendas.length }} encomenda(s)</p>
        <a class="btn btn-primary" routerLink="/catalogo">Nova encomenda</a>
      </div>
      <p class="form-error" *ngIf="erro">{{ erro }}</p>
      <p *ngIf="carregando">Carregando encomendas...</p>

      <article class="order-card" *ngFor="let encomenda of encomendas">
        <div class="order-main">
          <div>
            <span class="order-number">ENCOMENDA #{{ encomenda.id }}</span>
            <h3>{{ encomenda.descricao }}</h3>
          </div>
          <span
            class="status"
            [class.ready]="encomenda.statusEncomenda === 'PRONTA_PARA_BUSCAR'"
            [class.sent]="encomenda.statusEncomenda === 'ENVIADA'"
          >
            {{ nomeStatus(encomenda.statusEncomenda) }}
          </span>
        </div>
        <div class="order-progress">
          <div
            class="progress-step"
            *ngFor="let etapa of etapas; let i = index"
            [class.done]="etapaAtual(encomenda) >= i"
            [class.current]="etapaAtual(encomenda) === i"
          >
            <span>{{ etapaAtual(encomenda) > i ? '✓' : i + 1 }}</span>
            <small>{{ etapa }}</small>
          </div>
        </div>
        <div class="order-items">
          <span *ngFor="let item of encomenda.itensEncomenda">🍰 {{ item.nomeProduto }}</span>
        </div>
        <div class="order-meta">
          <span>Pedido em {{ encomenda.dataEncomenda | date: 'dd/MM/yyyy HH:mm' }}</span>
          <span *ngIf="encomenda.dataEntrega">Pronto em {{ encomenda.dataEntrega | date: 'dd/MM/yyyy HH:mm' }}</span>
          <button type="button" class="delete-link" (click)="alternarDetalhes(encomenda.id)">
            {{ carregandoDetalhe === encomenda.id ? 'Carregando...' : detalheId === encomenda.id ? 'Fechar detalhes' : 'Ver detalhes' }}
          </button>
          <button type="button" class="delete-link" (click)="excluir(encomenda)">Excluir</button>
        </div>
        <div class="order-meta" *ngIf="detalheId === encomenda.id && detalhe">
          <span>ID do cliente: {{ detalhe.idCliente }}</span>
          <span>Status: {{ nomeStatus(detalhe.statusEncomenda) }}</span>
          <span *ngIf="detalhe.dataEntrega">Data de entrega: {{ detalhe.dataEntrega | date: 'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </article>

      <div class="empty-state" *ngIf="!carregando && !encomendas.length && !erro">
        <span>🧁</span>
        <h3>A API não retornou encomendas para esta conta.</h3>
        <a routerLink="/catalogo">Consultar catálogo</a>
      </div>
    </section>
  `,
})
export class OrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);

  encomendas: Encomenda[] = [];
  detalhe: Encomenda | null = null;
  detalheId: number | null = null;
  carregandoDetalhe: number | null = null;
  carregando = true;
  erro = '';
  readonly etapas = ['Pedido feito', 'Pedido sendo preparado', 'Pedido pronto'];

  ngOnInit(): void {
    this.api.encomendas().subscribe({
      next: values => {
        this.encomendas = values;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível carregar as encomendas.');
        this.carregando = false;
        this.cdr.markForCheck();
      },
    });
  }

  alternarDetalhes(id: number): void {
    if (this.detalheId === id) {
      this.detalheId = null;
      this.detalhe = null;
      return;
    }

    this.detalheId = id;
    this.detalhe = null;
    this.carregandoDetalhe = id;
    this.api.encomenda(id).subscribe({
      next: detalhe => {
        this.detalhe = detalhe;
        this.carregandoDetalhe = null;
        this.erro = '';
        this.cdr.markForCheck();
      },
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível carregar os detalhes da encomenda.');
        this.carregandoDetalhe = null;
        this.cdr.markForCheck();
      },
    });
  }

  etapaAtual(encomenda: Encomenda): number {
    if (encomenda.statusEncomenda === 'PRONTA_PARA_BUSCAR') return 2;
    if (encomenda.statusEncomenda === 'PREPARACAO') return 1;
    return 0;
  }

  nomeStatus(status: OrderStatus): string {
    if (status === 'PREPARACAO') return 'Pedido sendo preparado';
    if (status === 'PRONTA_PARA_BUSCAR') return 'Pedido pronto';
    return 'Enviado';
  }

  excluir(encomenda: Encomenda): void {
    if (!confirm(`Excluir a encomenda #${encomenda.id}?`)) return;

    this.api.excluirEncomenda(encomenda.id).subscribe({
      next: () => {
        this.encomendas = this.encomendas.filter(item => item.id !== encomenda.id);
        if (this.detalheId === encomenda.id) {
          this.detalheId = null;
          this.detalhe = null;
        }
        this.erro = '';
        this.cdr.markForCheck();
      },
      error: error => {
        this.erro = apiErrorMessage(error, 'Não foi possível excluir a encomenda.');
        this.cdr.markForCheck();
      },
    });
  }
}
