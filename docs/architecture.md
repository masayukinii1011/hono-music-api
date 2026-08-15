# アプリ内部構造

Hono 上の GraphQL Yoga を入口にし、Resolver / Service / Repository の三層でユースケースを進める。ドメインは [domain.md](domain.md)、認可は [auth.md](auth.md)、テーブルは [database.md](database.md) と [src/db/schema.ts](../src/db/schema.ts) が正本。

## スタック

- GraphQL Yoga + SDL（schema-first）。契約の正本は [src/graphql/schema.graphql](../src/graphql/schema.graphql)
- JWT 認証（`Authorization: Bearer`）。`Query.health` と Auth Mutation 4 本以外はログイン必須
- 永続化は Drizzle ORM（postgres.js）

エンドポイント:

- `GET /` — ヘルスチェック JSON
- `GET|POST /graphql` — GraphQL（GraphiQL）

## 層と依存方向

```mermaid
flowchart TB
  Yoga[GraphQL Yoga]
  Auth[JWT verify]
  Resolver[Resolver]
  Service[Service]
  Policies[auth/policies]
  Domain[Domain]
  Repo[Repository]
  Yoga --> Auth
  Auth --> Resolver
  Resolver --> Service
  Service --> Policies
  Service --> Domain
  Service --> Repo
  Repo --> Domain
```

- **Resolver**: 引数の取り出し、`ctx.session` を Service に渡す
- **Service**: ユースケース + 認可（[auth/policies.ts](../src/auth/policies.ts)）
- **auth.service**: 登録 / ログイン、JWT 発行
- **Repository**: 集約の load / save。Account の password_hash もここ

## ディレクトリ

```
src/
  auth/                    # session, jwt, password, policies
  domain/account/          # UserAccount, ArtistAccount
  services/auth.service.ts
  repositories/*-account.repository.ts
```

## リクエストの流れ

```mermaid
sequenceDiagram
  participant Client
  participant Yoga
  participant JWT
  participant Resolver
  participant Service
  Client->>Yoga: POST /graphql + Bearer
  Yoga->>JWT: verify token
  JWT->>Resolver: session
  Resolver->>Service: method(session, ...)
  Service->>Service: assertUserAccount / assertOwnsPlaylist
  Service-->>Client: result or FORBIDDEN
```

## GraphQL 契約

- Auth: `registerUserAccount`, `loginUserAccount`, `registerArtistAccount`, `loginArtistAccount`
- Query: `health`, `me`, `meArtist`, 各リソースの get / list
- Mutation: 権限表（[auth.md](auth.md)）に従う。`createPlaylist` は JWT の userId を所有者にする

## エラー

`UNAUTHENTICATED`, `FORBIDDEN`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN` および Domain エラーは `extensions.code` で返す。
