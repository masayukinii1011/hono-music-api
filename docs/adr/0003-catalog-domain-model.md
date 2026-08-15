# ADR 0003: 音楽カタログのドメインモデル

## 状態

Accepted

## コンテキスト

Artist / Album / Track / Playlist を独立して CRUD したい。Track を Album の子エンティティにすると、シングル曲やコンピレーション、同一曲の複数 Album 載せが扱いにくい。

## 決定

- **Track は Album の子にしない**。Track に `albumId` は持たせず、Album / Playlist 側の順序付き一覧が唯一の情報源
- **Track / Album は複数 Artist** を持てる。役割（primary / featured）は v1 では持たない
- **Playlist は User 所有**。`ownerUserId` で所有関係を表す
- 不変条件と削除ルールは [domain.md](../domain.md) と [src/domain/](../../src/domain/) に置く
- 永続化非依存: Domain は Hono / Drizzle / GraphQL を import しない

## 削除ルール（要約）

Account 導入後もカタログ側のルールは変わらない。Account の CASCADE は [ADR 0006](0006-account-credentials-separate-table.md) を参照。

| 操作 | 動き |
| --- | --- |
| Album / Playlist 削除 | Track は残す |
| Track / Artist 削除 | 参照がある場合は拒否 |
| User 削除 | 紐づく UserAccount を CASCADE → 所有 Playlist を CASCADE |
| Artist 削除 | 紐づく ArtistAccount を CASCADE。Track / Album 参照がある場合は拒否 |

## 理由

- Spotify 的な「曲は独立、プレイリストとアルバムは別の並び」に近い
- 集約境界が「一覧を持つ側」に寄り、二重書き込みを避けられる

## 結果

- 良い: コンピレーション・ベスト盤を自然に表現できる
- 悪い: Album から Track を辿るクエリはジャンクション経由が必須
- DB で強制しないもの: Artist 1 人以上、`position` の連続 1..N（ドメイン + 同一 TX で保証）
