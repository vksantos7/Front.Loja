import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, switchMap, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { Categoria, Encomenda, Produto, TokenResponse } from './models';

interface MockUser {
  id: number | string;
  nome: string;
  email: string;
  senha: string;
  role: 'CLIENTE' | 'VENDEDOR';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  private headers(): HttpHeaders {
    const token = localStorage.getItem('sandra_token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' });
  }

  private tokenFor(user: MockUser): TokenResponse {
    return {
      token: `mock-${user.id}`,
      tipo: 'Bearer',
      idUsuario: user.id,
      nome: user.nome,
      role: user.role,
    };
  }

  cadastro(dados: { nome: string; email: string; senha: string }): Observable<TokenResponse> {
    if (!environment.useMockApi) {
      return this.http.post<TokenResponse>(`${this.baseUrl}/auth/cadastro`, dados, { headers: this.headers() });
    }

    return this.http.get<MockUser[]>(`${this.baseUrl}/usuarios`, { params: { email: dados.email } }).pipe(
      switchMap(users => users.length
        ? throwError(() => ({ status: 400, error: { mensagem: 'E-mail já cadastrado' } }))
        : this.http.post<MockUser>(`${this.baseUrl}/usuarios`, { ...dados, role: 'CLIENTE' }).pipe(map(user => this.tokenFor(user)))),
    );
  }

  login(dados: { email: string; senha: string }): Observable<TokenResponse> {
    if (!environment.useMockApi) {
      return this.http.post<TokenResponse>(`${this.baseUrl}/auth/login`, dados, { headers: this.headers() });
    }

    return this.http.get<MockUser[]>(`${this.baseUrl}/usuarios`, { params: { email: dados.email } }).pipe(
      switchMap(users => {
        const user = users.find(candidate => candidate.senha === dados.senha);
        return user
          ? of(this.tokenFor(user))
          : throwError(() => ({ status: 401, error: { mensagem: 'E-mail ou senha inválidos' } }));
      }),
    );
  }

  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`, { headers: this.headers() });
  }

  criarCategoria(nome: string): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.baseUrl}/categorias`, { nome }, { headers: this.headers() });
  }

  editarCategoria(id: number | string, nome: string): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.baseUrl}/categorias/${id}`, { nome }, { headers: this.headers() });
  }

  excluirCategoria(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categorias/${id}`, { headers: this.headers() });
  }

  produtos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.baseUrl}/produtos`, { headers: this.headers() });
  }

  criarProduto(dados: { nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number | string }): Observable<Produto> {
    if (!environment.useMockApi) {
      return this.http.post<Produto>(`${this.baseUrl}/produtos`, { ...dados, idCategoria: Number(dados.idCategoria) }, { headers: this.headers() });
    }

    return this.http.get<Categoria>(`${this.baseUrl}/categorias/${dados.idCategoria}`).pipe(
      switchMap(categoria => this.http.post<Produto>(`${this.baseUrl}/produtos`, { ...dados, nomeCategoria: categoria.nome }, { headers: this.headers() })),
    );
  }

  editarProduto(id: number | string, dados: { nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number | string }): Observable<Produto> {
    if (!environment.useMockApi) {
      return this.http.put<Produto>(`${this.baseUrl}/produtos/${id}`, { ...dados, idCategoria: Number(dados.idCategoria) }, { headers: this.headers() });
    }

    return this.http.get<Categoria>(`${this.baseUrl}/categorias/${dados.idCategoria}`).pipe(
      switchMap(categoria => this.http.put<Produto>(`${this.baseUrl}/produtos/${id}`, { ...dados, nomeCategoria: categoria.nome }, { headers: this.headers() })),
    );
  }

  excluirProduto(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/produtos/${id}`, { headers: this.headers() });
  }

  encomendas(): Observable<Encomenda[]> {
    const orders = this.http.get<Encomenda[]>(`${this.baseUrl}/encomendas`, { headers: this.headers() });
    if (!environment.useMockApi) {
      return orders;
    }

    const session = JSON.parse(localStorage.getItem('sandra_session') || 'null') as TokenResponse | null;
    return orders.pipe(map(items => session?.role === 'VENDEDOR'
      ? items
      : items.filter(order => String(order.idCliente) === String(session?.idUsuario))));
  }

  encomenda(id: number | string): Observable<Encomenda> {
    return this.http.get<Encomenda>(`${this.baseUrl}/encomendas/${id}`, { headers: this.headers() });
  }

  criarEncomenda(dados: { descricao: string; itensEncomenda: { idProduto: number | string }[] }): Observable<Encomenda> {
    if (!environment.useMockApi) {
      const backendPayload = {
        ...dados,
        itensEncomenda: dados.itensEncomenda.map(item => ({ idProduto: Number(item.idProduto) })),
      };
      return this.http.post<Encomenda>(`${this.baseUrl}/encomendas`, backendPayload, { headers: this.headers() });
    }

    return this.produtos().pipe(
      switchMap(produtos => {
        const session = JSON.parse(localStorage.getItem('sandra_session') || 'null') as TokenResponse | null;
        const items = dados.itensEncomenda.map((item, index) => {
          const produto = produtos.find(candidate => String(candidate.id) === String(item.idProduto));
          if (!produto) {
            throw new Error(`Produto não encontrado: ${item.idProduto}`);
          }
          return { id: index + 1, nomeProduto: produto.nome, idProduto: produto.id };
        });

        const now = new Date().toISOString().slice(0, 19);
        const payload = {
          idCliente: session?.idUsuario ?? 1,
          descricao: dados.descricao,
          statusEncomenda: 'PREPARACAO',
          dataEncomenda: now,
          dataEntrega: null,
          itensEncomenda: items,
        };
        return this.http.post<Encomenda>(`${this.baseUrl}/encomendas`, payload, { headers: this.headers() });
      }),
    );
  }

  alterarStatus(id: number | string, status: string): Observable<Encomenda> {
    if (environment.useMockApi) {
      return this.http.patch<Encomenda>(`${this.baseUrl}/encomendas/${id}`, {
        statusEncomenda: status,
        ...(status === 'PRONTA_PARA_BUSCAR' ? { dataEntrega: new Date().toISOString().slice(0, 19) } : {}),
      }, { headers: this.headers() });
    }

    const params = new HttpParams().set('status', status);
    return this.http.patch<Encomenda>(`${this.baseUrl}/encomendas/${id}/status`, {}, { headers: this.headers(), params });
  }

  excluirEncomenda(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/encomendas/${id}`, { headers: this.headers() });
  }
}
