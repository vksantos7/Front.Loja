export interface TokenResponse {
  token: string;
  tipo: string;
  idUsuario: number | string;
  nome: string;
  role: 'CLIENTE' | 'VENDEDOR';
}

export interface Categoria { id: number | string; nome: string; }
export interface Produto { id: number | string; nome: string; statusProduto: 'ATIVO' | 'INATIVO'; idCategoria: number | string; nomeCategoria: string; }
export interface ItemEncomenda { id: number | string; nomeProduto: string; idProduto: number | string; }
export interface Encomenda { id: number | string; idCliente: number | string; descricao: string; statusEncomenda: 'ENVIADA' | 'PREPARACAO' | 'PRONTA_PARA_BUSCAR'; dataEncomenda: string; dataEntrega: string | null; itensEncomenda: ItemEncomenda[]; }
export interface ApiError { mensagem?: string; data?: string; }
