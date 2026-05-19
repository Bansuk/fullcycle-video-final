# Codeflix

Backend de catálogo de vídeos construído com **Domain-Driven Design (DDD)**, **TypeScript** e **Node.js**. Expõe uma API REST protegida por JWT e publica eventos de domínio no **RabbitMQ**. O pipeline de **CI/CD** no GitHub Actions executa os testes e publica a imagem Docker no GitHub Packages.

## Funcionalidades

- CRUD completo para **Category**, **CastMember**, **Genre** e **Video**
- Listagem de vídeos com filtros simultâneos por Categoria, Gênero e Cast Member
- Exclusão de vídeos (hard delete)
- Autenticação via **JWT** em todos os endpoints
- Publicação de eventos de domínio no **RabbitMQ** (`genre.*` e `video.*`)
- Pipeline CI/CD com GitHub Actions + GitHub Packages (ghcr.io)

## Arquitetura

O projeto segue uma estrutura em camadas DDD:

```
src/
├── category/
│   ├── domain/          # Aggregate root, validator, repository interface
│   ├── application/     # Output DTO + use cases (Create, Update, Delete, Get, Search)
│   └── infra/db/in-memory/
├── cast-member/
│   ├── domain/
│   ├── application/
│   └── infra/db/in-memory/
├── genre/
│   ├── domain/          # Genre entity, GenreFilter, IGenreRepository
│   ├── application/     # GenreOutput + use cases
│   └── infra/db/in-memory/
├── video/
│   ├── domain/          # Video entity, Rating enum, VideoFilter, IVideoRepository
│   ├── application/     # VideoOutput + use cases
│   └── infra/db/in-memory/
├── shared/
│   ├── domain/
│   │   ├── entity.ts                    # Classe base com UUID e props imutáveis
│   │   ├── value-object.ts
│   │   ├── events/domain-event.interface.ts  # IDomainEvent, IEventPublisher
│   │   ├── errors/validation.error.ts
│   │   ├── validators/
│   │   └── repository/                  # IRepository, SearchParams, InMemoryRepository
│   └── infra/messaging/
│       └── rabbitmq-producer.ts         # Implementação de IEventPublisher via amqplib
├── http/
│   ├── app.ts                           # Express application factory
│   ├── middlewares/auth.middleware.ts   # Verificação do Bearer token JWT
│   └── controllers/                     # Routers por recurso (category, cast-member, genre, video)
└── index.ts                             # Bootstrap: conecta RabbitMQ e inicia o servidor
```

## API REST

### Autenticação

| Método | Rota        | Descrição          | Auth |
| ------ | ----------- | ------------------ | ---- |
| POST   | /auth/login | Obtém um token JWT | Não  |

**Body:**

```json
{ "email": "admin@fullcycle.com", "password": "admin123" }
```

**Response:**

```json
{ "token": "<jwt>" }
```

Use o token como `Authorization: Bearer <token>` em todas as demais requisições.

---

### Categories

| Método | Rota            | Descrição                               |
| ------ | --------------- | --------------------------------------- |
| GET    | /categories     | Lista com filtro, ordenação e paginação |
| POST   | /categories     | Cria uma nova categoria                 |
| GET    | /categories/:id | Busca por ID                            |
| PUT    | /categories/:id | Atualiza                                |
| DELETE | /categories/:id | Remove                                  |

**Query params (GET /):** `filter`, `page`, `per_page`, `sort`, `sort_dir`

---

### Cast Members

| Método | Rota              | Descrição                                         |
| ------ | ----------------- | ------------------------------------------------- |
| GET    | /cast-members     | Lista com filtros por `name` e/ou `type` (1 ou 2) |
| POST   | /cast-members     | Cria um novo membro de elenco                     |
| GET    | /cast-members/:id | Busca por ID                                      |
| PUT    | /cast-members/:id | Atualiza                                          |
| DELETE | /cast-members/:id | Remove                                            |

**Query params (GET /):** `name`, `type`, `page`, `per_page`, `sort`, `sort_dir`

---

### Genres

| Método | Rota        | Descrição                                                  |
| ------ | ----------- | ---------------------------------------------------------- |
| GET    | /genres     | Lista com filtros por `name`, `is_active`, `categories_id` |
| POST   | /genres     | Cria um novo gênero                                        |
| GET    | /genres/:id | Busca por ID                                               |
| PUT    | /genres/:id | Atualiza                                                   |
| DELETE | /genres/:id | Remove                                                     |

**Query params (GET /):** `name`, `is_active`, `categories_id` (pode repetir para múltiplos IDs), `page`, `per_page`, `sort`, `sort_dir`

Eventos publicados no RabbitMQ: `genre.created`, `genre.updated`, `genre.deleted`

---

### Videos

| Método | Rota        | Descrição                                                            |
| ------ | ----------- | -------------------------------------------------------------------- |
| GET    | /videos     | Lista com filtros simultâneos por título, categoria, gênero e elenco |
| POST   | /videos     | Cria um novo vídeo                                                   |
| GET    | /videos/:id | Busca por ID                                                         |
| PUT    | /videos/:id | Atualiza                                                             |
| DELETE | /videos/:id | Remove (hard delete)                                                 |

**Query params (GET /):** `title`, `categories_id`, `genres_id`, `cast_members_id` (todos aceitam múltiplos valores), `page`, `per_page`, `sort`, `sort_dir`

Os filtros são aplicados com **lógica AND** entre campos. Dentro de cada campo (ex.: múltiplos `genres_id`), basta um match (lógica OR).

Eventos publicados no RabbitMQ: `video.created`, `video.updated`, `video.deleted`

**Ratings disponíveis:** `L`, `10`, `12`, `14`, `16`, `18`

---

## Entidades

### Genre

| Campo         | Tipo          | Descrição                        |
| ------------- | ------------- | -------------------------------- |
| id            | UUID          | Gerado automaticamente           |
| name          | string        | Obrigatório, máx. 255 caracteres |
| is_active     | boolean       | Padrão: `true`                   |
| categories_id | Set\<string\> | IDs das categorias associadas    |
| created_at    | Date          |                                  |

### Video

| Campo           | Tipo          | Descrição                         |
| --------------- | ------------- | --------------------------------- |
| id              | UUID          | Gerado automaticamente            |
| title           | string        | Obrigatório, máx. 255 caracteres  |
| description     | string\|null  |                                   |
| year_launched   | number\|null  | Entre 1888 e ano atual + 5        |
| duration        | number\|null  | Em minutos, mínimo 0              |
| rating          | Rating\|null  | `L`, `10`, `12`, `14`, `16`, `18` |
| is_opened       | boolean       | Padrão: `false`                   |
| is_published    | boolean       | Padrão: `false`                   |
| categories_id   | Set\<string\> |                                   |
| genres_id       | Set\<string\> |                                   |
| cast_members_id | Set\<string\> |                                   |
| created_at      | Date          |                                   |

## Variáveis de Ambiente

Copie `.env.example` para `.env` e ajuste conforme necessário:

| Variável       | Padrão                              | Descrição                   |
| -------------- | ----------------------------------- | --------------------------- |
| PORT           | `3000`                              | Porta do servidor HTTP      |
| JWT_SECRET     | `fullcycle-video-secret`            | Chave de assinatura JWT     |
| ADMIN_EMAIL    | `admin@fullcycle.com`               | E-mail do usuário admin     |
| ADMIN_PASSWORD | `admin123`                          | Senha do usuário admin      |
| RABBITMQ_URL   | `amqp://guest:guest@localhost:5672` | URL de conexão com RabbitMQ |

Se o RabbitMQ não estiver disponível na inicialização, o servidor sobe normalmente sem publicar eventos.

## Como Executar

### Docker (recomendado — sobe app + RabbitMQ)

```bash
docker compose up
```

O serviço `rabbitmq` expõe o painel de gerenciamento em `http://localhost:15672` (guest/guest).

### Local

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Scripts Disponíveis

| Script               | Descrição                                           |
| -------------------- | --------------------------------------------------- |
| `npm test`           | Executa todos os testes com cobertura de código     |
| `npm run test:watch` | Executa os testes em modo watch                     |
| `npm run tsc:check`  | Verifica tipagem TypeScript sem gerar build         |
| `npm run build`      | Compila o TypeScript para `dist/`                   |
| `npm run start:dev`  | Inicia o servidor de desenvolvimento com hot-reload |
| `npm start`          | Inicia o servidor a partir do build compilado       |

## Testes

```bash
npm test
```

- **28 suites**, **286 testes** — todos passando
- **Cobertura global:** ~97% (threshold mínimo: 80%)
- A cobertura é coletada para as camadas `domain`, `application` e `infra/db`; a camada HTTP e o produtor RabbitMQ são excluídos

## CI/CD

O pipeline em `.github/workflows/ci.yml` possui dois jobs:

| Job              | Trigger                      | O que faz                                                  |
| ---------------- | ---------------------------- | ---------------------------------------------------------- |
| `test`           | Push em qualquer branch      | Instala dependências e executa `npm test`                  |
| `build-and-push` | Push em `main` (após `test`) | Gera a imagem Docker e publica em `ghcr.io/<owner>/<repo>` |

A imagem é publicada com as tags `latest` e `sha-<commit>`.

### Configuração necessária no GitHub

Em **Settings → Actions → General → Workflow permissions**, selecione **"Read and write permissions"**. Nenhum secret adicional é necessário — o `GITHUB_TOKEN` é fornecido automaticamente.

## Docker

O `Dockerfile` utiliza multi-stage builds:

| Stage         | Finalidade                                          |
| ------------- | --------------------------------------------------- |
| `base`        | Node 20 Alpine com dependências instaladas          |
| `development` | Monta o código-fonte, executa via nodemon + ts-node |
| `build`       | Compila o TypeScript                                |
| `production`  | Imagem mínima apenas com o output compilado         |

## Tecnologias

| Tecnologia        | Uso                                             |
| ----------------- | ----------------------------------------------- |
| TypeScript 5      | Linguagem principal, modo strict, target ES2020 |
| Express 4         | Framework HTTP                                  |
| jsonwebtoken      | Geração e verificação de tokens JWT             |
| amqplib           | Integração com RabbitMQ (protocolo AMQP)        |
| class-validator   | Validação declarativa com decorators            |
| reflect-metadata  | Suporte a metadados para decorators             |
| Jest + ts-jest    | Testes unitários com cobertura de código        |
| nodemon + ts-node | Hot-reload em desenvolvimento                   |
| Docker            | Ambientes de desenvolvimento e produção         |
| GitHub Actions    | CI/CD automatizado                              |
| GitHub Packages   | Registro de imagens Docker (ghcr.io)            |
