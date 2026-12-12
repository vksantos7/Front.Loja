import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria, Encomenda, Produto, TokenResponse } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly baseUrl = 'http://localhost:8080';

  private headers(): HttpHeaders {
    const token = localStorage.getItem('sandra_token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' });
  }

  cadastro(dados: { nome: string; email: string; senha: string }): Observable<TokenResponse> { return this.http.post<TokenResponse>(`${this.baseUrl}/auth/cadastro`, dados, { headers: this.headers() }); }
  login(dados: { email: string; senha: string }): Observable<TokenResponse> { return this.http.post<TokenResponse>(`${this.baseUrl}/auth/login`, dados, { headers: this.headers() }); }
  categorias(): Observable<Categoria[]> { return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`, { headers: this.headers() }); }
  criarCategoria(nome: string): Observable<Categoria> { return this.http.post<Categoria>(`${this.baseUrl}/categorias`, { nome }, { headers: this.headers() }); }
  editarCategoria(id: number, nome: string): Observable<Categoria> { return this.http.put<Categoria>(`${this.baseUrl}/categorias/${id}`, { nome }, { headers: this.headers() }); }
  excluirCategoria(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/categorias/${id}`, { headers: this.headers() }); }
  produtos(): Observable<Produto[]> { return this.http.get<Produto[]>(`${this.baseUrl}/produtos`, { headers: this.headers() }); }
  criarProduto(dados: { nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number }): Observable<Produto> { return this.http.post<Produto>(`${this.baseUrl}/produtos`, dados, { headers: this.headers() }); }
  editarProduto(id: number, dados: { nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number }): Observable<Produto> { return this.http.put<Produto>(`${this.baseUrl}/produtos/${id}`, dados, { headers: this.headers() }); }
  excluirProduto(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/produtos/${id}`, { headers: this.headers() }); }
  encomendas(): Observable<Encomenda[]> { return this.http.get<Encomenda[]>(`${this.baseUrl}/encomendas`, { headers: this.headers() }); }
  encomenda(id: number): Observable<Encomenda> { return this.http.get<Encomenda>(`${this.baseUrl}/encomendas/${id}`, { headers: this.headers() }); }
  criarEncomenda(dados: { descricao: string; itensEncomenda: { idProduto: number }[] }): Observable<Encomenda> { return this.http.post<Encomenda>(`${this.baseUrl}/encomendas`, dados, { headers: this.headers() }); }
  alterarStatus(id: number, status: string): Observable<Encomenda> { const params = new HttpParams().set('status', status); return this.http.patch<Encomenda>(`${this.baseUrl}/encomendas/${id}/status`, {}, { headers: this.headers(), params }); }
  excluirEncomenda(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/encomendas/${id}`, { headers: this.headers() }); }
}
