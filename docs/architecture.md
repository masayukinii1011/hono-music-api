# アプリ内部構造

Hono 上の GraphQL Yoga を入口にし、Resolver / Service / Repository の三層でユースケースを進める。ドメインは [domain.md](domain.md)、認可は [auth.md](auth.md)、テーブルは [database.md](database.md) と [src/db/schema.ts](../src/db/schema.ts) が正本。

## スタック

- GraphQL Yoga + SDL（schema-first）。契約の正本は [src/graphql/schema.graphql](../src/graphql/schema.graphql)
- JWT 認証（`Authorization: Bearer`）。Auth Mutation 4 本以外はログイン必須
- 永続化は Drizzle ORM（postgres.js）

エンドポイント:

- `GET /health/ready` — DB 到達性チェック
- `GET|POST /graphql` — GraphQL（GraphiQL は development のみ。production では OFF）

## 層と依存方向

図は [README](../README.md#アーキテクチャ構造図) を参照。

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

1. Client が `POST /graphql` に Bearer トークン付きで送る
2. GraphQL Yoga が JWT を検証し、Resolver に `session` を渡す
3. Resolver が Service を呼び出す
4. Service が `assertUserAccount` / `assertOwnsPlaylist` 等で認可し、結果または `FORBIDDEN` を返す

## GraphQL 契約

- Auth: `registerUserAccount`, `loginUserAccount`, `registerArtistAccount`, `loginArtistAccount`
- Query: `me`, `meArtist`, 各リソースの get / list
- Mutation: 権限表（[auth.md](auth.md)）に従う。`createPlaylist` は JWT の userId を所有者にする

## エラー

`UNAUTHENTICATED`, `FORBIDDEN`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN` および Domain エラーは `extensions.code` で返す。
