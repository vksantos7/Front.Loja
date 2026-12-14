import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../api-error';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Produto } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `<section class="page-hero"><span class="eyebrow">AGENDE SUA ENCOMENDA</span><h1>Conte-nos o seu momento</h1><p>Escolha um produto e a data desejada. Seu pedido ficará disponível em Minhas encomendas.</p></section><section class="container" *ngIf="auth.isLogged; else loginRequired"><form class="schedule-card" (ngSubmit)="agendar()"><div class="schedule-fields"><label>Data desejada<input type="datetime-local" [(ngModel)]="data" name="data" required></label><label>Produto<select [(ngModel)]="produtoId" name="produto" required><option [ngValue]="null">Escolha um produto</option><option *ngFor="let produto of produtos" [ngValue]="produto.id">{{produto.nome}} — {{produto.nomeCategoria}}</option></select></label><label class="wide">Detalhes do pedido<textarea [(ngModel)]="descricao" name="descricao" rows="5" placeholder="Quantidade, sabores, tema e outros detalhes"></textarea></label></div><div class="form-error" *ngIf="mensagem">{{mensagem}}</div><button class="btn btn-primary full" type="submit" [disabled]="!produtos.length">Solicitar agendamento</button></form></section><ng-template #loginRequired><section class="container"><div class="empty-state"><h2>Entre na sua conta para agendar</h2><a class="btn btn-primary" routerLink="/login">Entrar</a></div></section></ng-template>`,
})
export class ScheduleComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);
  produtos: Produto[] = [];
  produtoId: number | null = null;
  data = '';
  descricao = '';
  mensagem = '';

  ngOnInit() {
    if (!this.auth.isLogged) return;

    this.api.produtos().subscribe({
      next: produtos => {
        this.produtos = produtos.filter(produto => produto.statusProduto === 'ATIVO');
        this.cdr.markForCheck();
      },
      error: error => {
        this.mensagem = apiErrorMessage(error, 'Não foi possível carregar os produtos para agendamento.');
        this.cdr.markForCheck();
      },
    });
  }

  agendar() {
    if (!this.auth.isLogged) {
      this.mensagem = 'Entre na sua conta para solicitar um agendamento.';
      return;
    }

    if (!this.data || this.produtoId === null) {
      this.mensagem = 'Escolha o produto e informe a data desejada.';
      return;
    }

    const produto = this.produtos.find(item => item.id === this.produtoId);
    if (!produto) {
      this.mensagem = 'O produto selecionado não está disponível.';
      return;
    }

    const descricao = `Agendamento para ${this.data} — ${produto.nome}${this.descricao.trim() ? ` — ${this.descricao.trim()}` : ''}`;
    this.api.criarEncomenda({
      descricao,
      itensEncomenda: [{ idProduto: produto.id }],
    }).subscribe({
      next: () => this.router.navigate(['/encomendas']),
      error: error => {
        this.mensagem = apiErrorMessage(error, 'Não foi possível salvar o agendamento.');
        this.cdr.markForCheck();
      },
    });
  }
}
