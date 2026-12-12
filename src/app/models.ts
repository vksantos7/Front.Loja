export interface TokenResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nome: string;
  role: 'CLIENTE' | 'VENDEDOR';
}

export interface Categoria { id: number; nome: string; }
export interface Produto { id: number; nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number; nomeCategoria: string; }
export interface ItemEncomenda { id: number; nomeProduto: string; idProduto: number; }
export interface Encomenda { id: number; idCliente: number; descricao: string; statusEncomenda: 'ENVIADA' | 'PREPARACAO' | 'PRONTA_PARA_BUSCAR'; dataEncomenda: string; dataEntrega: string | null; itensEncomenda: ItemEncomenda[]; }
export interface ApiError { mensagem?: string; data?: string; }
