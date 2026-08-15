# hono-music-api

Hono + Node.js + GraphQL Yoga の API プロジェクトです。

## セットアップ

### ローカル開発

```sh
npm install
cp .env.example .env
docker compose up -d db
npm run db:migrate
npm run dev
```

http://localhost:3000 で起動します。GraphQL は http://localhost:3000/graphql（GraphiQL）。

`.env` の `JWT_SECRET` を設定してください。

### Docker Compose（app + db）

```sh
docker compose up --build
```

起動時に migrate が走り、`GET /health/ready` で DB 到達性を確認できます。詳細は [docs/runbook.md](docs/runbook.md)。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（ホットリロード） |
| `npm run build` | TypeScript をビルド |
| `npm run start` | ビルド済みサーバーを起動（環境変数は実行環境から注入） |
| `npm run start:local` | `.env` を読み込んで起動 |
| `npm test` | 認可テスト（PostgreSQL が必要） |
| `npm run db:generate` | Drizzle スキーマから SQL マイグレーションを生成 |
| `npm run db:migrate` | マイグレーションを DB に適用 |

## Account の種類

| Account | 用途 |
| --- | --- |
| **UserAccount** | 聞き手。プレイリスト CRUD + 曲庫の閲覧 |
| **ArtistAccount** | アーティスト。Artist / Album / Track CRUD + 閲覧 |

完全別登録です。切り替えはログアウト → もう一方で再ログイン。詳細は [docs/auth.md](docs/auth.md)。

## GraphQL の例

### 1. 聞き手登録

```graphql
mutation {
  registerUserAccount(
    email: "listener@example.com"
    password: "password123"
    displayName: "Alice"
  ) {
    token
    accountKind
    user { id displayName }
  }
}
```

### 2. 認証付きリクエスト

GraphiQL の HTTP Headers に設定:

```json
{
  "Authorization": "Bearer <token>"
}
```

```graphql
query {
  me { id displayName }
  playlists { id name }
}
```

### 3. アーティスト登録

```graphql
mutation {
  registerArtistAccount(
    email: "artist@example.com"
    password: "password123"
    name: "The Band"
  ) {
    token
    accountKind
    artist { id name }
  }
}
```

`Query.health` 以外はすべて JWT が必要です（Auth Mutation 4 本を除く）。

## 運用

- Runbook: [docs/runbook.md](docs/runbook.md)
- CI: `.github/workflows/ci.yml`（test + build + docker build）
- Deploy 雛形: `.github/workflows/deploy.yml`（GHCR push）
