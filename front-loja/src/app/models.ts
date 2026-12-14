export type UserRole = 'CLIENTE' | 'VENDEDOR';
export type ProductStatus = 'ATIVO' | 'INATIVO';
export type OrderStatus = 'ENVIADA' | 'PREPARACAO' | 'PRONTA_PARA_BUSCAR';

export interface TokenResponse {
  token: string;
  tipo: 'Bearer';
  idUsuario: number;
  nome: string;
  role: UserRole;
}

export interface Categoria {
  id: number;
  nome: string;
}

export interface Produto {
  id: number;
  nome: string;
  statusProduto: ProductStatus;
  idCategoria: number;
  nomeCategoria: string;
}

export interface ItemEncomenda {
  id: number;
  nomeProduto: string;
  idProduto: number;
}

export interface Encomenda {
  id: number;
  idCliente: number;
  descricao: string;
  statusEncomenda: OrderStatus;
  dataEncomenda: string;
  dataEntrega: string | null;
  itensEncomenda: ItemEncomenda[];
}

export interface CreateOrderRequest {
  descricao: string;
  itensEncomenda: { idProduto: number }[];
}

export interface ApiError {
  mensagem?: string;
  data?: string;
}
