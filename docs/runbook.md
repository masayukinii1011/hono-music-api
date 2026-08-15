# Runbook

クローズド β 向けの起動・障害対応・バックアップ手順です。

## 起動（Docker Compose）

```sh
docker compose up --build
```

- アプリ: http://localhost:3000
- GraphQL: http://localhost:3000/graphql（`NODE_ENV=production` では GraphiQL / introspection 無効）
- 起動時に `drizzle-kit migrate` が走り、スキーマを適用します

### ヘルスチェック

| エンドポイント | 意味 |
| --- | --- |
| `GET /health/live` | プロセス生存（常に 200） |
| `GET /health/ready` | DB 到達性（`SELECT 1` 成功で 200、失敗で 503） |

## ローカル開発（DB のみ Docker）

```sh
docker compose up -d db
cp .env.example .env
npm run db:migrate
npm run dev
```

## 環境変数

| 変数 | 必須 | 説明 |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL 接続 URL |
| `JWT_SECRET` | yes | HS256 署名鍵（production では 32 文字以上、デフォルト値禁止） |
| `JWT_EXPIRES_IN` | no | JWT 有効期限（デフォルト `7d`） |
| `PORT` | no | 待受ポート（デフォルト `3000`） |
| `NODE_ENV` | no | `production` で GraphiQL / introspection OFF |
| `CORS_ORIGINS` | no | カンマ区切り allowlist。未設定は same-origin のみ |
| `GRAPHQL_MAX_DEPTH` | no | GraphQL 深度上限（デフォルト `10`） |

## バックアップ

```sh
docker compose exec db pg_dump -U postgres hono_music_api > backup.sql
```

## リストア

```sh
# 空の DB に投入する例
docker compose exec -T db psql -U postgres -d hono_music_api < backup.sql
```

## ロールバック（アプリ）

1. 前バージョンの Docker イメージ tag を指定して `docker compose up`
2. DB volume は維持（migrate は idempotent）
3. `/health/ready` が 200 になることを確認

## 障害切り分け

| 症状 | 切り分け |
| --- | --- |
| `/health/live` OK、`/health/ready` 503 | DB 接続・Postgres 状態を確認 |
| 429 Too Many Requests | 認証 mutation の rate limit。1 分待って再試行 |
| 401 / GraphQL `UNAUTHENTICATED` | JWT 欠落・期限切れ |
| 403 / GraphQL `FORBIDDEN` | アカウント種別または所有者不一致 |

## JWT ローテーション

`JWT_SECRET` を変更すると既存トークンはすべて無効になります。メンテナンス窗口でローテーションし、クライアントに再ログインを促してください。

## CI / イメージ deploy（雛形）

1. GitHub Actions `deploy` workflow で GHCR に push
2. 対象環境でイメージ pull → `docker compose up -d`
3. deploy 前に `DATABASE_URL` 向け migrate を実行（entrypoint でも migrate されますが、大規模変更時は事前実行を推奨）
4. `/health/ready` を確認
