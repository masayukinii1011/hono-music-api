# ADR 0001: GraphQL を API 層に採用する

## 状態

Accepted

## コンテキスト

音楽カタログ API では Artist / Album / Track / Playlist など、関連を伴うリソースを CRUD する。クライアントは一覧取得時にネストしたデータ（例: Album 配下の Track と Artist）を欲することが多い。

REST でも実現可能だが、エンドポイント数とレスポンス形状の組み合わせが増えやすい。

## 決定

- 公開 API は **GraphQL** とする。契約の正本は [src/graphql/schema.graphql](../../src/graphql/schema.graphql)
- サーバーは **GraphQL Yoga** を Hono 上に載せ、`/graphql` で提供する
- スキーマは **SDL（schema-first）** で管理する

## 理由

- クライアントが必要なフィールドだけを指定できる
- 関連リソースを 1 リクエストで取得しやすい
- Hono との統合が Yoga の `fetch` API で単純

## 結果

- 良い: 契約が 1 ファイルに集約される。GraphiQL で開発しやすい
- 悪い: N+1 対策（DataLoader）が必要。キャッシュ戦略は HTTP より設計が必要
- 見送り: REST 併用、GraphQL コードファースト（Pothos 等）
