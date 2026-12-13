import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Produto } from '../models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<section class="page-hero"><span class="eyebrow">AGENDE SUA ENCOMENDA</span><h1>Conte-nos o seu momento</h1><p>Escolha um produto e a data desejada. Seu pedido ficará disponível em Minhas encomendas.</p></section><section class="container"><form class="schedule-card" (ngSubmit)="agendar()"><div class="schedule-fields"><label>Data desejada<input type="datetime-local" [(ngModel)]="data" name="data" required></label><label>Produto<select [(ngModel)]="produtoId" name="produto" required><option [ngValue]="null">Escolha um produto</option><option *ngFor="let produto of produtos" [ngValue]="produto.id">{{produto.nome}} — {{produto.nomeCategoria}}</option></select></label><label class="wide">Detalhes do pedido<textarea [(ngModel)]="descricao" name="descricao" rows="5" placeholder="Quantidade, sabores, tema e outros detalhes"></textarea></label></div><div class="form-error" *ngIf="mensagem">{{mensagem}}</div><button class="btn btn-primary full" type="submit" [disabled]="!produtos.length">Solicitar agendamento</button></form></section>`,
})
export class ScheduleComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);
  produtos: Produto[] = [];
  produtoId: number | string | null = null;
  data = '';
  descricao = '';
  mensagem = '';

  ngOnInit() {
    this.api.produtos().subscribe({
      next: produtos => {
        this.produtos = produtos.filter(produto => produto.statusProduto === 'ATIVO');
        this.cdr.markForCheck();
      },
      error: error => {
        this.mensagem = error.error?.mensagem || 'Não foi possível carregar os produtos para agendamento.';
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

    const produto = this.produtos.find(item => String(item.id) === String(this.produtoId));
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
        this.mensagem = error.error?.mensagem || 'Não foi possível salvar o agendamento.';
        this.cdr.markForCheck();
      },
    });
  }
}
