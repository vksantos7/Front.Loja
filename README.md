# Sandra Cakes

Frontend Angular da loja Sandra Cakes. O projeto pode apontar para a API Spring Boot real ou para o JSON Server local de testes.

## Testar com `db.json`

Abra dois terminais na raiz do repositório.

Terminal 1 — inicia o banco JSON na porta 3000:

```powershell
npm run mock-api
```

Terminal 2 — inicia o frontend configurado para o JSON Server:

```powershell
cd front-loja
npm start
```

Acesse `http://localhost:4200`. O comando `npm start` agora usa o `db.json`, assim o cadastro feito pelo formulário é persistido em `usuarios`.

Contas pré-cadastradas para teste:

- Cliente: `cliente@sandracakes.com` / `cliente123`
- Vendedora: `vendedor@sandracakes.com` / `vendedor123`

O `db.json` usa os nomes de atributos da API documentada: `statusProduto`, `idCategoria`, `nomeCategoria`, `idCliente`, `statusEncomenda`, `dataEncomenda`, `dataEntrega` e `itensEncomenda`. O modo mock simula autenticação local e não substitui as regras de segurança do backend. Não use essas credenciais nem o JSON Server em produção.

## Usar a API Spring Boot

Para usar o backend Spring Boot em `http://localhost:8080`, inicie-o e execute:

```powershell
cd front-loja
npm run start:backend
```

## Build e testes

```powershell
npm run build
npm test
```
