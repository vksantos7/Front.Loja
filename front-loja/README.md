# Sandra Cakes

Frontend Angular da loja Sandra Cakes, conectado por padrão à API Spring Boot em `http://localhost:8080`.

## Executar localmente

```bash
npm install
npm start
```

Acesse `http://localhost:4200`. Antes, inicie o backend Spring Boot e configure `SENHA_SQL` e `JWT_SECRET` conforme a documentação da API. O frontend usa o token JWT recebido no cadastro/login no cabeçalho `Authorization: Bearer ...`.

Categorias, produtos, encomendas e a sessão de usuário são obtidos da API; o frontend não mantém catálogo nem pedidos locais. As rotas protegidas enviam o JWT no cabeçalho `Authorization`, e o backend aplica as permissões por papel.

## Build e testes

```powershell
npm run build
npm test
```
