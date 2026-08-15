# Architecture Decision Records (ADR)

このディレクトリは、本プロジェクトで採用した（または見送った）アーキテクチャ上の判断を記録する。

状態は `Accepted`（採用）/ `Deprecated`（非推奨）/ `Superseded`（後続 ADR に置換）を使う。置換するときは旧 ADR に「Superseded by 00xx」と明記する。

| ADR | タイトル | 状態 |
| --- | --- | --- |
| [0001](0001-graphql-api.md) | GraphQL を API 層に採用する | Accepted |
| [0002](0002-layered-architecture.md) | Resolver / Service / Repository の三層構造 | Accepted |
| [0003](0003-catalog-domain-model.md) | 音楽カタログのドメインモデル | Accepted |
| [0004](0004-postgresql-drizzle-migrations.md) | PostgreSQL + Drizzle + 生成マイグレーション | Accepted |
| [0005](0005-dual-account-model.md) | UserAccount と ArtistAccount を完全分離する | Accepted |
| [0006](0006-account-credentials-separate-table.md) | 認証情報を Profile テーブルから分離する | Accepted |

関連ドキュメント:

- [architecture.md](../architecture.md) — 現行の内部構造
- [domain.md](../domain.md) — ドメイン詳細
- [database.md](../database.md) — スキーマ詳細
- [auth.md](../auth.md) — 認証・認可詳細
