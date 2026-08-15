# アプリ内部構造

Hono 上の GraphQL Yoga を入口にし、Resolver（Controller）/ Service / Repository の三層でユースケースを進める。ドメインは [domain.md](domain.md)、テーブルは [database.md](database.md) と [src/db/schema.ts](../src/db/schema.ts) が正本。SQL は `drizzle-kit generate` が [drizzle/](../drizzle/) に出す。

認証はまだやらない。`createPlaylist` は `ownerUserId` を引数で受け取る。

## スタック

- GraphQL Yoga + SDL（schema-first）。契約の正本は [src/graphql/schema.graphql](../src/graphql/schema.graphql)
- Controller = GraphQL Resolver。REST の Controller クラスは置かない
- 永続化は Drizzle ORM（ドライバは postgres.js）。Repository と合成根だけが import する

エンドポイント:

- `GET /` — 既存のヘルスチェック JSON
- `GET|POST /graphql` — GraphQL（開発時は GraphiQL）

## 層と依存方向

内側は [src/domain/](../src/domain/) のまま。外側は Domain を知ってよいが、Domain は外側を知らない。

```mermaid
flowchart TB
  Yoga[GraphQL Yoga]
  Resolver[Resolver_Controller]
  Service[Service]
  Domain[Domain]
  Repo[Repository]
  Drizzle[Drizzle]
  Yoga --> Resolver
  Resolver --> Service
  Service --> Domain
  Service --> Repo
  Repo --> Domain
  Repo --> Drizzle
```

- **Resolver**: 引数の取り出し、ID の `as*Id`、Service 呼び出し、戻り値の GraphQL 形への写経。SQL と不変条件は扱わない
- **Service**: ユースケース。`db.transaction` でトランザクションを開始し、実在チェック（[integrity.ts](../src/domain/integrity.ts)）、ドメイン関数、Repository の save / delete を同じトランザクションで行う。1 メソッド = 1 ユースケース
- **Repository**: 集約単位で load / save / delete / list。ルート行とジャンクションを同じトランザクションで読み書きし、`artistFrom` / `albumFrom` などで再構成する。集約をまたぐ JOIN で別集約を組み立てない

Resolver は [src/services/types.ts](../src/services/types.ts) だけに依存する。Drizzle クライアントは合成根 [src/app.ts](../src/app.ts) が組み立て、Repository は [DbExecutor](../src/db/client.ts) とスキーマを使う。

## ディレクトリ

```
src/
  index.ts                 # サーバー起動
  app.ts                   # 合成根。db / Yoga / Hono
  db/
    schema.ts              # Drizzle スキーマ（DDL の正本）
    client.ts              # Drizzle クライアント
  graphql/
    schema.graphql         # API 契約
    context.ts             # Yoga context（services, loaders）
    type-defs.ts           # SDL の読み込み
  controllers/
    resolvers.ts           # Resolver（Controller）
  services/
    types.ts               # Service インタフェース
    errors.ts              # DomainError → GraphQL extensions.code
  repositories/
    types.ts               # Repository インタフェース
  domain/                  # 既存。この層から変更しない
```

## リクエストの流れ

```mermaid
sequenceDiagram
  participant Client
  participant Yoga
  participant Resolver
  participant Service
  participant Domain
  participant Repo
  Client->>Yoga: POST /graphql
  Yoga->>Resolver: mutation createAlbum
  Resolver->>Service: createAlbum(input)
  Service->>Repo: db.transaction
  Service->>Repo: find artists/tracks
  Service->>Domain: assertArtistsExist createAlbum
  Service->>Repo: save album
  Service-->>Resolver: Album
  Resolver-->>Client: JSON
```

## GraphQL 契約

ネストはオブジェクトで返す（`artistIds` ではなく `artists`）。タイムスタンプと発売日は SDL 上 `String`（ISO-8601 / `YYYY-MM-DD`）。

- Query: `health` / `user` / `users` / `artist` / `artists` / `track` / `tracks` / `album` / `albums` / `playlist` / `playlists`
- Mutation: 各集約の create / update / delete
- Album / Playlist の一覧: `addTrack` / `removeTrack` / `moveTrack` / `replaceTracks`

v1 で実装済みの Resolver は `Query.health` のみ。他フィールドはインタフェースを埋めたあとに接続する。

## DataLoader

N+1 を避けるため、**リクエストスコープの DataLoader** を Yoga context の `loaders` に置く。フィールド Resolver が `Track.artists` / `Album.tracks` / `Playlist.owner` などをバッチする。Loader の中身は次の実装。

## エラー

- Service / Domain は `DomainError`（および集約が見つからないときの `AppError`）を投げる
- Resolver は握りつぶさず [toGraphQLError](../src/services/errors.ts) で `GraphQLError` にする
- クライアントには `extensions.code` として `EMPTY_NAME` や `TRACK_REFERENCED` などが載る

## トランザクションと削除

- Service が `db.transaction` し、同じ executor を Repository メソッドへ渡す
- 削除ルールは FK と `assertTrackDeletable` 等の二重
- Repository は PostgreSQL の `23503` を握りつぶさない。Service がドメインエラーに寄せる
