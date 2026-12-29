# Libera Aí — Backend

Backend da plataforma Libera Aí, desenvolvida para o hackathon do curso de Full Stack Development.
A API organiza solicitações de crédito, documentos, modalidades, usuários, análise e histórico de status.

## Problema

Bancos digitais, cooperativas e fintechs recebem pedidos de crédito por canais dispersos, como aplicativos, e-mails e
planilhas. Isso dificulta o acompanhamento pelo cliente e reduz a rastreabilidade da análise, da decisão e dos
documentos utilizados.

O desafio do hackathon é criar uma plataforma em que o cliente possa solicitar e acompanhar crédito e o analista possa
avaliar, decidir e registrar todas as mudanças de forma organizada e auditável.

## Solução

Este repositório contém o backend da solução. Ele disponibiliza uma API REST autenticada para:

- gerenciar usuários e perfis de acesso;
- cadastrar modalidades e tipos de documento;
- criar e acompanhar solicitações de crédito;
- anexar, consultar e armazenar documentos;
- atribuir analistas às solicitações;
- alterar status respeitando transições permitidas;
- registrar o histórico das mudanças de status;
- disponibilizar a documentação da API com Swagger/OpenAPI.

O projeto também possui um front-end, que pode ser acessado aqui: [https://github.com/MichelecFernandes/hackathon-fiap-frontend](https://github.com/MichelecFernandes/hackathon-fiap-frontend)

## Responsabilidades

- Autenticar usuários usando cookie de sessão ou Bearer token.
- Autorizar operações conforme os perfis `CLIENT`, `ANALYST` e `ADMIN`.
- Aplicar regras de acesso a solicitações e documentos.
- Validar UUIDs, status, papéis, modalidades, tipos de documento e arquivos.
- Persistir entidades e relacionamentos com TypeORM e PostgreSQL.
- Gerenciar o ciclo de vida da solicitação de crédito.
- Registrar o responsável, status anterior, novo status, data e observação no histórico.
- Armazenar arquivos binários e devolvê-los com o MIME type correto.
- Executar as migrations pendentes durante a inicialização do servidor.

## Funcionalidades

- Login, logout e consulta do usuário autenticado.
- Cadastro, consulta, atualização e exclusão de usuários.
- Criação de usuários com senha protegida por `bcryptjs`.
- Controle de acesso por perfil.
- CRUD de modalidades de crédito.
- CRUD de tipos de documento.
- Upload e listagem de documentos vinculados a usuários.
- Listagem geral de documentos para perfis autorizados.
- Consulta, atualização e exclusão de documentos.
- Visualização de arquivos PDF, PNG, JPG e JPEG armazenados no banco.
- Criação de solicitações com valor, finalidade, risco, modalidade e documentos anexos.
- Listagem paginada e filtrada de solicitações.
- Consulta detalhada de uma solicitação.
- Atribuição de analista responsável.
- Alteração de status com validação de transições.
- Estados de solicitação: `REQUESTED`, `UNDER_ANALYSIS`, `PENDING_DOCUMENTATION`, `APPROVED`, `REJECTED`,
  `CONTRACTED` e `CANCELLED`.
- Consulta do histórico de status.
- Registro de visualização de solicitações por usuário.
- Interface Swagger em `/docs`.

### Documentos por modalidade

A migration `SeedModalityDocuments1798537795396` configura os tipos de documento e os vínculos em
`modality_document_type`. A lista é retornada em `documentTypes` no `GET /api/modalities` e no
`GET /api/modalities/:id`. Cada tipo informa o `fieldName` esperado no upload.

| Modalidade | Documentos exigidos |
| --- | --- |
| Empréstimo pessoal | Identidade, três últimos comprovantes de renda e comprovante de residência |
| Crédito consignado | Identidade, comprovante de renda, extrato bancário e autorização para contratação e desconto no benefício |
| Financiamento de veículo | Identidade, proposta ou orçamento do veículo, nota fiscal ou CRLV-e/documento de registro, comprovante de residência e comprovante de renda |
| Aumento de limite do cartão | Identidade e três últimos comprovantes de renda |
| Crédito com garantia de imóvel | Identidade, comprovante de residência, comprovante de renda, matrícula atualizada do imóvel e IPTU do exercício vigente |

A configuração aproveita registros existentes pelo identificador de campo ou nome, preservando IDs, arquivos,
taxas e parcelas já cadastrados. Registros ausentes são criados e vínculos existentes não são duplicados.
Correspondências ambíguas interrompem a migration para revisão dos cadastros.
Por preservar dados que podem já estar em uso, essa migration não possui reversão automática.

O cadastro da solicitação permite documentos faltantes, sem exigir envio de todos os arquivos de uma vez.
Os documentos obrigatórios precisam estar presentes e validados antes da aprovação.

### Envio complementar de documentos

O cliente pode usar `PATCH /api/requests/:id` para enviar apenas os documentos novos ou corrigidos.
Os tipos não enviados mantêm seus anexos. Um arquivo diferente substitui somente o vínculo daquele tipo
na solicitação; o arquivo anterior não é alterado nem excluído, pois pode estar em uso em outra solicitação.
Reenviar o mesmo conteúdo para o mesmo tipo não cria outro arquivo.

Essa rota permite alterar somente solicitações do próprio cliente nos estados `REQUESTED`, `UNDER_ANALYSIS`
e `PENDING_DOCUMENTATION`. O envio não muda o status automaticamente. Arquivos e vínculos são salvos na mesma
transação, com bloqueio da solicitação durante a atualização para evitar perda de anexos em envios simultâneos.

Documentos vinculados a solicitações não podem ser editados ou excluídos pelas rotas genéricas de documentos.
As correções devem ser enviadas pela solicitação, preservando os arquivos analisados anteriormente.

### Validação pelo analista

A migration `AddRequestDocumentReviews1798588800000` cria o registro de validação por solicitação e documento.
Um mesmo arquivo usado em duas solicitações precisa ser analisado em cada uma delas.

- `PATCH /api/requests/:id/documents/:documentId/review`: analistas e administradores informam `status`
  (`APPROVED` ou `REJECTED`) e `observation`. O motivo é obrigatório ao reprovar o documento.
- A validação é permitida em `UNDER_ANALYSIS` e `PENDING_DOCUMENTATION` e não altera o status da solicitação.
- `PATCH /api/requests/:id/status` exige uma observação ao marcar `PENDING_DOCUMENTATION`, rejeitar ou cancelar.
  Uma solicitação pendente também pode ser rejeitada. Para aprovar, deve retornar a `UNDER_ANALYSIS`.
- A aprovação retorna `409` se faltar documento obrigatório, houver anexo reprovado ou sem validação,
  ou a modalidade não tiver documentos configurados. Status e histórico são salvos na mesma transação.
- `GET /api/requests/:id` retorna `request.documentation` com os documentos faltantes e IDs pendentes ou
  reprovados. Cada item de `request.documents` inclui `review`, com decisão, motivo, responsável e data.
  `review: null` indica que o arquivo atual ainda não foi validado.
- A substituição de um anexo exige nova validação. O envio de documentos não aprova a solicitação automaticamente.

As telas de complementação e validação desses documentos ainda precisam ser integradas no frontend.

## Tecnologias

- Node.js e TypeScript.
- Express 5.
- TypeORM 0.3.
- PostgreSQL.
- JWT, cookie de sessão e Bearer token.
- `bcryptjs` para hash de senhas.
- Multer para upload de arquivos em memória.
- Swagger UI e OpenAPI 3.0.3.
- Jest para testes.

## Arquitetura

O backend segue uma organização em camadas, com rotas responsáveis pelo encaminhamento HTTP, controllers pela entrada e
saída da API, services pelas regras de negócio e repositories pelo acesso ao banco:

```text
Frontend / Swagger UI / Cliente HTTP
                |
                v
        Rotas Express
                |
                v
  Auth, autorização e Multer
                |
                v
          Controllers
                |
                v
           Services
       (regras de negócio)
                |
                v
       Repositories / ORM
                |
                v
           PostgreSQL
```

As entidades principais são `User`, `Request`, `Modality`, `Document`, `DocumentType`, `StatusHistory` e `RequestView`.
Uma solicitação pertence a um cliente, pode ter um analista atribuído, está associada a uma modalidade e pode possuir
documentos anexos. Cada alteração de status cria um registro de histórico.

Os arquivos são recebidos pelo Multer como `Buffer` e armazenados em colunas `bytea` na tabela `documents`. A aplicação
salva a extensão e o nome original para devolver o conteúdo com `Content-Type` apropriado.

## Como rodar

### Pré-requisitos

- Node.js instalado.
- PostgreSQL acessível pela aplicação.
- Um banco de dados criado para o projeto.
- `psql` instalado para usar o script de criação de usuários no modo local.
- Docker e docker compose

### Instalação

```bash
npm install
cp .env.example .env
```

Edite o `.env` com as credenciais do PostgreSQL e um segredo JWT próprio para o ambiente.

### Desenvolvimento

```bash
npm run dev
```

Ao iniciar, o servidor conecta ao PostgreSQL, executa as migrations pendentes e escuta na porta definida em `PORT`.
O valor padrão é `3000`.

Documentação interativa:

```text
http://localhost:3000/docs
```

### Como rodar com Docker
```bash
docker compose up -d --build
```


Para encerrar os containers:
```bash
docker compose down
```

### Build e execução de produção

```bash
npm run check
npm run build
npm start
```

O `npm run check` verifica os tipos sem gerar arquivos. O `npm run build` gera a aplicação compilada em `dist`.

As migrations também podem ser executadas manualmente após o build:

```bash
npm run migration:run
```

Como o servidor também executa migrations na inicialização, escolha uma única estratégia em ambientes de produção para
evitar alterações automáticas inesperadas no banco.

### Testes

Para executar os testes, rode o comando a seguir:

```bash
npm test
```

### Criação de usuários pelo script shell

O `createUser.sh` solicita CPF, nome, e-mail, telefone, senha e role, gera o hash da senha com `bcryptjs` e insere o
usuário no PostgreSQL. A role informada precisa existir na tabela `roles`, criada pela migration inicial.

Para executar o script shell, execute:

```bash
chmod +x createUser.sh
./createUser.sh local
```

Para um banco executado em Docker:

```bash
./createUser.sh docker
```

Se a role não for informada durante o cadastro, o script utiliza `ADMIN` por padrão.

## Variáveis de ambiente

Copie `.env.example` para `.env` e substitua os valores de exemplo:

| Variável | Descrição | Padrão no código |
| --- | --- | --- |
| `PORT` | Porta HTTP da aplicação | `3000` |
| `DB_HOST` | Host do PostgreSQL | `postgres` |
| `DB_PORT` | Porta do PostgreSQL | `5432` |
| `DB_USERNAME` | Usuário do banco | `postgres` |
| `DB_PASSWORD` | Senha do banco | `postgres` |
| `DB_DATABASE` | Nome do banco | `hackathon-fiap` |
| `JWT_SECRET` | Segredo usado para assinar tokens | `development-secret` |
| `JWT_EXPIRES_IN` | Tempo de expiração do token | `1d` |
| `IS_PRODUCTION` | Indica execução em produção | — |
| `AUTH_COOKIE_NAME` | Nome do cookie de sessão | `session` |
| `AUTH_COOKIE_MAX_AGE_MS` | Duração máxima do cookie em milissegundos | `3600000` |
| `FRONTEND_URL` | Origem permitida pelo CORS | `http://localhost:2170` |

## Decisões técnicas

- **TypeScript com tipagem estrita:** ajuda a detectar inconsistências entre DTOs, entidades, controllers e services
  antes da execução.
- **Express com services separados:** mantém regras de negócio fora dos controllers e facilita a evolução do domínio.
- **TypeORM com migrations:** versiona o modelo relacional e os enums de status de forma reproduzível.
- **PostgreSQL:** atende aos relacionamentos entre usuários, solicitações, documentos e histórico, além de suportar UUID,
  enums e `bytea`.
- **Valores monetários em `decimal`:** evita depender de ponto flutuante para o valor solicitado.
- **Arquivos em `bytea`:** simplifica a associação entre arquivo, usuário e solicitação. O custo é o crescimento do banco
  e o maior consumo de memória durante upload e leitura.
- **Multer em memória:** permite persistir o `Buffer` diretamente, com limite de 5 MB por arquivo e restrições de
  quantidade por endpoint.
- **Cookie como mecanismo principal de autenticação:** o Bearer token é mantido para compatibilidade com clientes de API.
- **Migrations na inicialização:** simplifica o desenvolvimento local, mas precisa ser controlado em produção.
- **Histórico como entidade separada:** cada mudança gera um registro com status anterior, novo status, responsável e
  observação, formando a base da rastreabilidade exigida pelo desafio.

## Melhorias futuras

- Implementar um fluxo para recuperação de senha com código temporário e envio de e-mail por um serviço dedicado.
- Migrar imagens para armazenamento de objetos e persistir apenas metadados/URLs no banco.
- Adicionar logs estruturados, métricas, rastreamento e mecanismos de refresh/revogação de tokens.
