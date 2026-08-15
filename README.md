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

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（ホットリロード） |
| `npm run build` | TypeScript をビルド |
| `npm run start` | ビルド済みサーバーを起動 |
| `npm run db:generate` | Drizzle スキーマから SQL マイグレーションを生成 |
| `npm run db:migrate` | マイグレーションを DB に適用 |

## GraphQL の例

```graphql
mutation {
  createUser(displayName: "Alice") {
    id
    displayName
  }
}
```
