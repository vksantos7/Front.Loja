# Sandra Cakes

Frontend Angular da loja Sandra Cakes. O projeto pode apontar para a API Spring Boot real ou para o JSON Server local de testes.

## Executar localmente

```bash
npm install
npm start
```

Acesse `http://localhost:4200`. O comando inicia o frontend e a API mock em `http://127.0.0.1:3000`. Cadastros, encomendas e agendamentos são gravados em `db.local.json`, criado a partir de `db.json` e ignorado pelo Git para que o arquivo de exemplo versionado não seja alterado.

Para iniciar somente a API mock, execute `npm run mock-api`.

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
