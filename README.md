# hono-music-api

Hono + Node.js + GraphQL Yoga の API プロジェクトです。

## セットアップ

```sh
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run dev
```

http://localhost:3000 で起動します。GraphQL は http://localhost:3000/graphql（GraphiQL）。

`.env` の `JWT_SECRET` を設定してください。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（ホットリロード） |
| `npm run build` | TypeScript をビルド |
| `npm run start` | ビルド済みサーバーを起動 |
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
