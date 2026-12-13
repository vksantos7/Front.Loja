import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { Categoria,Produto,Encomenda } from '../models';
@Component({standalone:true,imports:[CommonModule,FormsModule],template:`<section class="page-hero"><span class="eyebrow">ÁREA DO VENDEDOR</span><h1>Gerenciar loja</h1></section><section class="container admin-layout"><aside class="admin-tabs"><button [class.selected]="aba==='produtos'" (click)="aba='produtos'">Produtos</button><button [class.selected]="aba==='categorias'" (click)="aba='categorias'">Categorias</button><button [class.selected]="aba==='encomendas'" (click)="aba='encomendas'">Encomendas</button></aside><div class="admin-content"><p class="form-error" *ngIf="erro">{{erro}}</p><div *ngIf="aba==='categorias'"><div class="admin-head"><h2>Categorias</h2></div><form class="inline-form" (ngSubmit)="criarCategoria()"><input [(ngModel)]="novaCategoria" name="nova" placeholder="Nova categoria"><button class="btn btn-primary" type="submit">Adicionar</button></form><article class="admin-row" *ngFor="let c of categorias"><strong>{{c.nome}}</strong><div><button (click)="editarCategoria(c)">Editar</button><button class="danger" (click)="excluirCategoria(c)">Excluir</button></div></article></div><div *ngIf="aba==='produtos'"><div class="admin-head"><h2>Produtos</h2></div><form class="product-form" (ngSubmit)="criarProduto()"><input [(ngModel)]="produtoNome" name="nomeProduto" placeholder="Nome do produto"><select [(ngModel)]="produtoCategoria" name="catProduto"><option [ngValue]="null">Categoria</option><option *ngFor="let c of categorias" [ngValue]="c.id">{{c.nome}}</option></select><select [(ngModel)]="produtoStatus" name="statusProduto"><option value="ATIVO">Ativo</option><option value="INATIVO">Inativo</option></select><button class="btn btn-primary" type="submit">Adicionar</button></form><article class="admin-row" *ngFor="let p of produtos"><div><strong>{{p.nome}}</strong><small>{{p.nomeCategoria}} · {{p.statusProduto}}</small></div><button class="danger" (click)="excluirProduto(p)">Excluir</button></article></div><div *ngIf="aba==='encomendas'"><div class="admin-head"><h2>Encomendas</h2></div><article class="order-card" *ngFor="let o of encomendas"><div class="order-main"><div><span class="order-number">#{{o.id}} · Cliente {{o.idCliente}}</span><h3>{{o.descricao}}</h3></div><select [ngModel]="o.statusEncomenda" (ngModelChange)="status(o,$event)"><option value="PREPARACAO">Preparação</option><option value="PRONTA_PARA_BUSCAR">Pronta para buscar</option><option value="ENVIADA">Enviada</option></select></div><div class="order-items"><span *ngFor="let i of o.itensEncomenda">🍰 {{i.nomeProduto}}</span></div><button class="delete-link" (click)="excluirEncomenda(o)">Excluir encomenda</button></article></div></div></section>`})
export class AdminComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  cdr = inject(ChangeDetectorRef);
  aba = 'produtos';
  erro = '';
  categorias: Categoria[] = [];
  produtos: Produto[] = [];
  encomendas: Encomenda[] = [];
  novaCategoria = '';
  produtoNome = '';
  produtoCategoria: number | string | null = null;
  produtoStatus: 'ATIVO' | 'INATIVO' = 'ATIVO';

  ngOnInit() {
    if (!this.auth.isVendor) {
      this.erro = 'Esta área é exclusiva para vendedores.';
      return;
    }
    this.carregar();
  }

  carregar() {
    this.api.categorias().subscribe({
      next: values => { this.categorias = values; this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao carregar categorias'; this.cdr.markForCheck(); },
    });
    this.api.produtos().subscribe({
      next: values => { this.produtos = values; this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao carregar produtos'; this.cdr.markForCheck(); },
    });
    this.api.encomendas().subscribe({
      next: values => { this.encomendas = values; this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao carregar encomendas'; this.cdr.markForCheck(); },
    });
  }

  criarCategoria() {
    if (!this.novaCategoria.trim()) return;
    this.api.criarCategoria(this.novaCategoria).subscribe({
      next: categoria => { this.categorias = [...this.categorias, categoria]; this.novaCategoria = ''; this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao criar categoria'; this.cdr.markForCheck(); },
    });
  }

  editarCategoria(categoria: Categoria) {
    const nome = prompt('Novo nome da categoria', categoria.nome)?.trim();
    if (nome && nome !== categoria.nome) {
      this.api.editarCategoria(categoria.id, nome).subscribe({
        next: updated => { this.categorias = this.categorias.map(item => item.id === updated.id ? updated : item); this.cdr.markForCheck(); },
        error: error => { this.erro = error.error?.mensagem || 'Erro ao editar'; this.cdr.markForCheck(); },
      });
    }
  }

  excluirCategoria(categoria: Categoria) {
    if (confirm(`Excluir ${categoria.nome}?`)) {
      this.api.excluirCategoria(categoria.id).subscribe({
        next: () => { this.categorias = this.categorias.filter(item => item.id !== categoria.id); this.cdr.markForCheck(); },
        error: error => { this.erro = error.error?.mensagem || 'Erro ao excluir'; this.cdr.markForCheck(); },
      });
    }
  }

  criarProduto() {
    if (!this.produtoNome.trim() || !this.produtoCategoria) return;
    this.api.criarProduto({ nome: this.produtoNome, statusProduto: this.produtoStatus, idCategoria: this.produtoCategoria }).subscribe({
      next: produto => { this.produtos = [...this.produtos, produto]; this.produtoNome = ''; this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao criar produto'; this.cdr.markForCheck(); },
    });
  }

  excluirProduto(produto: Produto) {
    if (confirm(`Excluir ${produto.nome}?`)) {
      this.api.excluirProduto(produto.id).subscribe({
        next: () => { this.produtos = this.produtos.filter(item => item.id !== produto.id); this.cdr.markForCheck(); },
        error: error => { this.erro = error.error?.mensagem || 'Erro ao excluir'; this.cdr.markForCheck(); },
      });
    }
  }

  status(encomenda: Encomenda, value: string) {
    this.api.alterarStatus(encomenda.id, value).subscribe({
      next: updated => { this.encomendas = this.encomendas.map(item => item.id === updated.id ? updated : item); this.cdr.markForCheck(); },
      error: error => { this.erro = error.error?.mensagem || 'Erro ao alterar status'; this.cdr.markForCheck(); },
    });
  }

  excluirEncomenda(encomenda: Encomenda) {
    if (confirm(`Excluir encomenda #${encomenda.id}?`)) {
      this.api.excluirEncomenda(encomenda.id).subscribe({
        next: () => { this.encomendas = this.encomendas.filter(item => item.id !== encomenda.id); this.cdr.markForCheck(); },
        error: error => { this.erro = error.error?.mensagem || 'Erro ao excluir'; this.cdr.markForCheck(); },
      });
    }
  }
}