# ADR 0004: PostgreSQL + Drizzle + 生成マイグレーション

## 状態

Accepted

## コンテキスト

リレーション、CHECK、FK による削除ルール（CASCADE / RESTRICT）が必要。スキーマと TypeScript の型を二重管理したくない。

当初は手書き DDL（`db/schema.sql`）を正本としていたが、ORM 用の第二スキーマが発生する。

## 決定

- データベースは **PostgreSQL**
- スキーマの正本は [src/db/schema.ts](../../src/db/schema.ts)（Drizzle `pgTable`）
- SQL は **手書きしない**。`npm run db:generate` → [drizzle/](../../drizzle/)、適用は `npm run db:migrate`
- 実行時アクセスは **Drizzle ORM**（ドライバ: postgres.js）
- 生成された SQL ファイルは編集しない

## 理由

- FK / CHECK を DB で担保しつつ、Repository から型安全にクエリできる
- マイグレーション履歴を drizzle-kit で管理できる
- 手書き DDL と Drizzle 定義のドriftを防ぐ

## 結果

- 良い: 1 つの TypeScript 定義から DDL と型が出る
- 悪い: drizzle-kit の生成物（`drizzle/meta/`）もコミット対象になる
- 見送り: Prisma、Kysely のみ、手書き SQL 正本の維持
