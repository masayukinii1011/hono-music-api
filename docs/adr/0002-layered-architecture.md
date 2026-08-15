# ADR 0002: Resolver / Service / Repository の三層構造

## 状態

Accepted

## コンテキスト

GraphQL の入口、ユースケース、永続化を 1 ファイルに書くと、認可・トランザクション・SQL が混ざりテストと変更が難しくなる。

## 決定

次の三層に分ける。Controller という名前の REST クラスは置かず、**GraphQL Resolver を Controller 相当**とする。

| 層 | 責務 |
| --- | --- |
| **Resolver** | 引数の取り出し、Session 渡し、Service 呼び出し、GraphQL 形への写経 |
| **Service** | 1 メソッド = 1 ユースケース。認可、トランザクション、ドメイン関数、Repository 呼び出し |
| **Repository** | 集約単位の load / save / delete / list。Drizzle による SQL |

依存方向: Resolver → Service → Domain / Repository → Drizzle。Domain は外側を知らない。

## 理由

- ユースケースと SQL の変更を分離できる
- 認可を Service に集約しやすい（[auth.md](../auth.md)）
- インタフェース（[services/types.ts](../../src/services/types.ts), [repositories/types.ts](../../src/repositories/types.ts)）で境界を固定できる

## 結果

- 良い: 層ごとに読みやすい。Repository を差し替えやすい
- 悪い: ファイル数が増える。単純 CRUD でも 3 層を通る
- 見送り: クリーンアーキテクチャの UseCase / Presenter など更なる分割
