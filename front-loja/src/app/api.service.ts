import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../environments/environment';
import {
  Categoria,
  CreateOrderRequest,
  Encomenda,
  OrderStatus,
  ProductStatus,
  Produto,
  TokenResponse,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  cadastro(dados: { nome: string; email: string; senha: string }): Observable<TokenResponse> {
    return this.http.post<TokenResponse | null>(`${this.baseUrl}/auth/cadastro`, dados).pipe(
      map(response => this.validarTokenResponse(response)),
    );
  }

  login(dados: { email: string; senha: string }): Observable<TokenResponse> {
    return this.http.post<TokenResponse | null>(`${this.baseUrl}/auth/login`, dados).pipe(
      map(response => this.validarTokenResponse(response)),
    );
  }

  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`);
  }

  criarCategoria(nome: string): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.baseUrl}/categorias`, { nome });
  }

  editarCategoria(id: number, nome: string): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.baseUrl}/categorias/${id}`, { nome });
  }

  excluirCategoria(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categorias/${id}`);
  }

  produtos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.baseUrl}/produtos`);
  }

  criarProduto(dados: { nome: string; statusProduto: ProductStatus; idCategoria: number }): Observable<Produto> {
    return this.http.post<Produto>(`${this.baseUrl}/produtos`, dados);
  }

  editarProduto(
    id: number,
    dados: { nome: string; statusProduto: ProductStatus; idCategoria: number },
  ): Observable<Produto> {
    return this.http.put<Produto>(`${this.baseUrl}/produtos/${id}`, dados);
  }

  excluirProduto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/produtos/${id}`);
  }

  encomendas(): Observable<Encomenda[]> {
    return this.http.get<Encomenda[]>(`${this.baseUrl}/encomendas`);
  }

  encomendasDoCliente(idCliente: number): Observable<Encomenda[]> {
    return this.http.get<Encomenda[]>(`${this.baseUrl}/encomendas/cliente/${idCliente}`);
  }

  encomenda(id: number): Observable<Encomenda> {
    return this.http.get<Encomenda>(`${this.baseUrl}/encomendas/${id}`);
  }

  criarEncomenda(dados: CreateOrderRequest): Observable<Encomenda> {
    return this.http.post<Encomenda | null>(`${this.baseUrl}/encomendas`, dados).pipe(
      map(response => this.validarEncomendaResponse(response)),
    );
  }

  alterarStatus(id: number, status: OrderStatus): Observable<Encomenda> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<Encomenda>(`${this.baseUrl}/encomendas/${id}/status`, null, { params });
  }

  excluirEncomenda(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/encomendas/${id}`);
  }

  private validarTokenResponse(response: TokenResponse | null): TokenResponse {
    if (
      typeof response?.token !== 'string' ||
      !response.token ||
      response.tipo !== 'Bearer' ||
      !Number.isInteger(response.idUsuario) ||
      !response.nome ||
      (response.role !== 'CLIENTE' && response.role !== 'VENDEDOR')
    ) {
      throw new Error('A API retornou uma resposta de autenticação inválida.');
    }

    return response;
  }

  private validarEncomendaResponse(response: Encomenda | null): Encomenda {
    const statusValido = response?.statusEncomenda === 'ENVIADA'
      || response?.statusEncomenda === 'PREPARACAO'
      || response?.statusEncomenda === 'PRONTA_PARA_BUSCAR';
    const itensValidos = Array.isArray(response?.itensEncomenda)
      && response.itensEncomenda.length > 0
      && response.itensEncomenda.every(item =>
        Number.isInteger(item.id)
        && typeof item.nomeProduto === 'string'
        && Number.isInteger(item.idProduto),
      );

    if (
      !response ||
      !Number.isInteger(response.id) ||
      !Number.isInteger(response.idCliente) ||
      typeof response.descricao !== 'string' ||
      !statusValido ||
      typeof response.dataEncomenda !== 'string' ||
      !(response.dataEntrega === null || typeof response.dataEntrega === 'string') ||
      !itensValidos
    ) {
      throw new Error('A API não confirmou a criação da encomenda.');
    }

    return response;
  }
}
