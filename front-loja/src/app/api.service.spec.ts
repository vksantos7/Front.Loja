import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiService } from './api.service';
import { authInterceptor } from './auth.interceptor';
import { environment } from '../environments/environment';
import { Encomenda } from './models';

@Component({ standalone: true, template: '' })
class LoginTestRouteComponent {}

describe('ApiService backend contract', () => {
  let api: ApiService;
  let http: HttpTestingController;

  const session = {
    token: 'jwt-token',
    tipo: 'Bearer' as const,
    idUsuario: 1,
    nome: 'Ana',
    role: 'CLIENTE' as const,
  };

  const createdOrder: Encomenda = {
    id: 25,
    idCliente: 1,
    descricao: 'Pedido para retirada',
    statusEncomenda: 'PREPARACAO',
    dataEncomenda: '2026-12-14T12:00:00',
    dataEntrega: null,
    itensEncomenda: [{ id: 40, nomeProduto: 'Café', idProduto: 10 }],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'login', component: LoginTestRouteComponent }]),
      ],
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function authenticate(): void {
    localStorage.setItem('sandra_session', JSON.stringify(session));
  }

  it('creates a client account without sending an existing token', () => {
    authenticate();
    api.cadastro({ nome: 'Ana Silva', email: 'ana@example.com', senha: 'senha' }).subscribe();
    const request = http.expectOne(`${environment.apiBaseUrl}/auth/cadastro`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ nome: 'Ana Silva', email: 'ana@example.com', senha: 'senha' });
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({ ...session, nome: 'Ana Silva' });
  });

  it('logs in without sending an existing token', () => {
    authenticate();
    api.login({ email: 'ana@example.com', senha: 'senha' }).subscribe();
    const request = http.expectOne(`${environment.apiBaseUrl}/auth/login`);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush(session);
  });

  it('sends the stored JWT with protected endpoints', () => {
    authenticate();
    api.categorias().subscribe();
    const request = http.expectOne(`${environment.apiBaseUrl}/categorias`);

    expect(request.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    request.flush([]);
  });

  it('clears an expired JWT after the backend rejects a protected request', () => {
    authenticate();
    api.produtos().subscribe({ error: () => undefined });
    const request = http.expectOne(`${environment.apiBaseUrl}/produtos`);
    request.flush({ mensagem: 'Token expirado' }, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('sandra_session')).toBeNull();
  });

  it('uses the documented category CRUD endpoints and bodies', () => {
    authenticate();

    api.criarCategoria('Bebidas').subscribe();
    const create = http.expectOne(`${environment.apiBaseUrl}/categorias`);
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({ nome: 'Bebidas' });
    create.flush({ id: 3, nome: 'Bebidas' });

    api.editarCategoria(3, 'Bebidas quentes').subscribe();
    const update = http.expectOne(`${environment.apiBaseUrl}/categorias/3`);
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual({ nome: 'Bebidas quentes' });
    update.flush({ id: 3, nome: 'Bebidas quentes' });

    api.excluirCategoria(3).subscribe();
    const remove = http.expectOne(`${environment.apiBaseUrl}/categorias/3`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });

  it('uses the documented product CRUD endpoints and DTO shape', () => {
    authenticate();

    api.produtos().subscribe();
    const list = http.expectOne(`${environment.apiBaseUrl}/produtos`);
    expect(list.request.method).toBe('GET');
    list.flush([]);

    const dados = { nome: 'Café', statusProduto: 'ATIVO' as const, idCategoria: 3 };
    api.criarProduto(dados).subscribe();
    const create = http.expectOne(`${environment.apiBaseUrl}/produtos`);
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual(dados);
    create.flush({ id: 10, ...dados, nomeCategoria: 'Bebidas' });

    api.editarProduto(10, { ...dados, nome: 'Café especial' }).subscribe();
    const update = http.expectOne(`${environment.apiBaseUrl}/produtos/10`);
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual({ ...dados, nome: 'Café especial' });
    update.flush({ id: 10, ...dados, nome: 'Café especial', nomeCategoria: 'Bebidas' });

    api.excluirProduto(10).subscribe();
    const remove = http.expectOne(`${environment.apiBaseUrl}/produtos/10`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });

  it('uses the documented order list, client list, and detail routes', () => {
    authenticate();

    api.encomendas().subscribe();
    const list = http.expectOne(`${environment.apiBaseUrl}/encomendas`);
    expect(list.request.method).toBe('GET');
    list.flush([createdOrder]);

    api.encomendasDoCliente(1).subscribe();
    const byClient = http.expectOne(`${environment.apiBaseUrl}/encomendas/cliente/1`);
    expect(byClient.request.method).toBe('GET');
    byClient.flush([createdOrder]);

    api.encomenda(25).subscribe();
    const detail = http.expectOne(`${environment.apiBaseUrl}/encomendas/25`);
    expect(detail.request.method).toBe('GET');
    detail.flush(createdOrder);
  });

  it('posts only documented order inputs, including repeated product IDs, and returns the API order', () => {
    authenticate();
    let response: Encomenda | undefined;

    api.criarEncomenda({
      descricao: 'Pedido para retirada',
      itensEncomenda: [{ idProduto: 10 }, { idProduto: 10 }],
    }).subscribe(order => { response = order; });
    const request = http.expectOne(`${environment.apiBaseUrl}/encomendas`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      descricao: 'Pedido para retirada',
      itensEncomenda: [{ idProduto: 10 }, { idProduto: 10 }],
    });
    const apiOrder: Encomenda = {
      ...createdOrder,
      itensEncomenda: [
        { id: 40, nomeProduto: 'Café', idProduto: 10 },
        { id: 41, nomeProduto: 'Café', idProduto: 10 },
      ],
    };
    request.flush(apiOrder);
    expect(response).toBe(apiOrder);
  });

  it('does not confirm an order without an API-generated ID', () => {
    let message = '';
    api.criarEncomenda({
      descricao: 'Pedido para retirada',
      itensEncomenda: [{ idProduto: 10 }],
    }).subscribe({ error: error => { message = error.message; } });
    http.expectOne(`${environment.apiBaseUrl}/encomendas`).flush(null);

    expect(message).toBe('A API não confirmou a criação da encomenda.');
  });

  it('does not accept incomplete order data in the API response', () => {
    let message = '';
    api.criarEncomenda({
      descricao: 'Pedido para retirada',
      itensEncomenda: [{ idProduto: 10 }],
    }).subscribe({ error: error => { message = error.message; } });
    http.expectOne(`${environment.apiBaseUrl}/encomendas`).flush({ id: 25 });

    expect(message).toBe('A API não confirmou a criação da encomenda.');
  });

  it('uses the documented status PATCH route and query parameter', () => {
    authenticate();
    api.alterarStatus(25, 'PRONTA_PARA_BUSCAR').subscribe();
    const request = http.expectOne(`${environment.apiBaseUrl}/encomendas/25/status?status=PRONTA_PARA_BUSCAR`);

    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toBeNull();
    expect(request.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    request.flush(createdOrder);
  });

  it('deletes an order using its documented route', () => {
    authenticate();
    api.excluirEncomenda(25).subscribe();
    const request = http.expectOne(`${environment.apiBaseUrl}/encomendas/25`);

    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
