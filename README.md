# hono-music-api

Hono + Node.js + GraphQL Yoga の音楽カタログ API です。Artist / Album / Track の曲庫を管理し、聞き手はプレイリストを作れます。GraphQL 単一エンドポイント（`/graphql`）で CRUD します。

## この API でできること

| 誰 | できること |
| --- | --- |
| **聞き手**（UserAccount） | 曲庫の閲覧、自分のプレイリスト CRUD |
| **アーティスト**（ArtistAccount） | 曲庫の閲覧、自分が関与する Artist / Album / Track の CRUD |

- 登録・ログインは GraphQL Mutation（JWT 発行）
- Auth Mutation 4 本以外はすべて JWT 必須（`Authorization: Bearer`）
- 権限の詳細は [docs/auth.md](docs/auth.md)

## 主要な概念

| 概念 | 説明 |
| --- | --- |
| **UserAccount** / **ArtistAccount** | ログイン主体。email + password。完全別登録（切り替えは再ログイン） |
| **User** | 聞き手の公開プロフィール。プレイリストの所有者 |
| **Artist** | 演奏者 / グループの公開プロフィール |
| **Track** | 1 曲の録音。複数 Artist に紐づく。Album に属さなくても存在できる |
| **Album** | 順序付き Track 一覧。複数 Artist に紐づく（コンピレーション可） |
| **Playlist** | User が所有する順序付き Track 一覧 |

Track は Album の子ではなく、Album / Playlist はそれぞれ Track を参照する独立した集約です。ドメイン詳細は [docs/domain.md](docs/domain.md)。

## ドメイン図

集約と参照関係。詳細は [docs/domain.md](docs/domain.md)。

```mermaid
flowchart LR
  UserAccount -->|1:1| User
  ArtistAccount -->|1:1| Artist
  User -->|owns| Playlist
  Playlist -->|ordered TrackIds| Track
  Album -->|ordered TrackIds| Track
  Artist -->|many-to-many| Track
  Artist -->|many-to-many| Album
```

## アーキテクチャ構造図

Hono 上の GraphQL Yoga を入口に、Resolver / Service / Repository の三層で処理する。詳細は [docs/architecture.md](docs/architecture.md)。

```mermaid
flowchart TB
  Client[Client]
  Hono[Hono]
  Yoga[GraphQL Yoga]
  Auth[JWT verify]
  Resolver[Resolver]
  Service[Service]
  Policies[auth/policies]
  Domain[Domain]
  Repo[Repository]
  PG[(PostgreSQL)]
  Client --> Hono
  Hono --> Yoga
  Yoga --> Auth
  Auth --> Resolver
  Resolver --> Service
  Service --> Policies
  Service --> Domain
  Service --> Repo
  Repo --> PG
  Repo --> Domain
```

## DB モデル図

Drizzle スキーマの ER 図。列・FK・インデックスは [docs/database.md](docs/database.md)。コード正本は [src/db/schema.ts](src/db/schema.ts)。

```mermaid
erDiagram
  users ||--o| user_accounts : has
  artists ||--o| artist_accounts : has
  users ||--o{ playlists : owns
  artists ||--o{ album_artists : ""
  artists ||--o{ track_artists : ""
  albums ||--o{ album_artists : ""
  albums ||--o{ album_tracks : ""
  tracks ||--o{ track_artists : ""
  tracks ||--o{ album_tracks : ""
  tracks ||--o{ playlist_tracks : ""
  playlists ||--o{ playlist_tracks : ""
  user_accounts {
    uuid id PK
    text email UK
    text password_hash
    uuid user_id UK FK
    timestamptz created_at
    timestamptz updated_at
  }
  artist_accounts {
    uuid id PK
    text email UK
    text password_hash
    uuid artist_id UK FK
    timestamptz created_at
    timestamptz updated_at
  }
  users {
    uuid id PK
    text display_name
    timestamptz created_at
    timestamptz updated_at
  }
  artists {
    uuid id PK
    text name
    timestamptz created_at
    timestamptz updated_at
  }
  tracks {
    uuid id PK
    text title
    integer duration_ms
    timestamptz created_at
    timestamptz updated_at
  }
  albums {
    uuid id PK
    text title
    date released_on
    timestamptz created_at
    timestamptz updated_at
  }
  playlists {
    uuid id PK
    uuid owner_user_id FK
    text name
    timestamptz created_at
    timestamptz updated_at
  }
```

## セットアップ

```sh
npm install
cp .env.example .env
docker compose up -d db
npm run db:migrate
npm run dev
```

http://localhost:3000/graphql（GraphiQL）。`.env` の `JWT_SECRET` を設定してください。

Docker Compose（app + db）や本番運用は [docs/runbook.md](docs/runbook.md) を参照。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（`.env` 付きホットリロード） |
| `npm run build` | TypeScript をビルド |
| `npm run start` | ビルド済みサーバー（環境変数は実行環境から注入） |
| `npm test` | 認可テスト（PostgreSQL が必要） |
| `npm run db:generate` | Drizzle スキーマから SQL マイグレーションを生成 |
| `npm run db:migrate` | マイグレーションを DB に適用 |

## ドキュメント

| ドキュメント | 内容 |
| --- | --- |
| [docs/runbook.md](docs/runbook.md) | Docker 起動、環境変数、ヘルス、バックアップ |
| [docs/auth.md](docs/auth.md) | Account、権限、JWT、エラーコード |
| [docs/domain.md](docs/domain.md) | ドメインモデル、集約、不変条件 |
| [docs/database.md](docs/database.md) | PostgreSQL スキーマ、FK、インデックス |
| [docs/architecture.md](docs/architecture.md) | 内部構造 |
| [docs/adr/README.md](docs/adr/README.md) | ADR（採用理由・設計判断の記録） |
| [src/graphql/schema.graphql](src/graphql/schema.graphql) | API 契約 |
| [src/db/schema.ts](src/db/schema.ts) | Drizzle テーブル定義（コード正本） |
