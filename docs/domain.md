# 音楽カタログ + プレイリストのドメイン

Hono や永続化には依存しない。認証（パスワード / JWT）も別関心事とする。

## 前提

- Track / Album は複数 Artist を持てる。役割（primary / featured）は持たない
- User をドメインに含める。Playlist は User 所有
- Artist / Album / Track / Playlist はすべて独立して CRUD できる。Track は Album の子エンティティではない

## ユビキタス言語

- **Artist**: 楽曲・アルバムに関与する演奏者 / グループ
- **Track**: 単一の録音。シングルとして Album なしでも存在できる
- **Album**: 順序付きの Track 一覧。コンピレーション可（Album の Artist と Track の Artist は一致しなくてよい）
- **Playlist**: ある User が所有する、順序付きの Track 一覧
- **User**: Playlist の所有者。ドメインには `id` と表示名だけ置く

## 集約境界

関連の所有は「一覧を持つ側」に寄せ、相互参照の二重書き込みを避ける。

```mermaid
flowchart LR
  User -->|owns| Playlist
  Playlist -->|ordered TrackIds| Track
  Album -->|ordered TrackIds| Track
  Artist -->|many-to-many| Track
  Artist -->|many-to-many| Album
```

| 集約ルート | 集約内 | 外部参照 |
| --- | --- | --- |
| User | 表示名 | なし |
| Artist | 名前 | なし |
| Track | タイトル, 再生時間, artistIds（1 以上） | Artist |
| Album | タイトル, 発売日, artistIds（1 以上）, 順序付き trackIds | Artist, Track |
| Playlist | 名前, ownerUserId, 順序付き trackIds | User, Track |

Track は `albumId` を持たない。どの Album に入るかは Album 集約の Track 一覧が唯一の情報源。Playlist も同様。

同一録音が複数 Album に載ること（ベスト盤・コンピレーション）を許す。

## エンティティ（属性）

共通: `id`（UUID）、`createdAt`、`updatedAt`。

- **User**: `displayName`
- **Artist**: `name`
- **Track**: `title`, `durationMs`（1 以上）, `artistIds`（重複なし、1 以上）
- **Album**: `title`, `releasedOn`（暦日 `YYYY-MM-DD`、任意）, `artistIds`（重複なし、1 以上）, `tracks: { trackId, position }[]`
- **Playlist**: `name`, `ownerUserId`, `tracks: { trackId, position }[]`

`position` は親の中で 1..N の連続整数。Album / Playlist 内の Track は重複禁止。空の一覧は許可する。

## 不変条件

- 名前・タイトルは、前後空白を除いたうえで空であってはならない
- Track の `durationMs` は 1 以上の有限整数
- Track / Album の `artistIds` は 1 件以上、重複なし、実在する Artist のみ
- Album / Playlist の `trackIds` は重複なし、実在する Track のみ
- Playlist の `ownerUserId` は実在する User
- 順序の更新はリスト全体の置換、または対象 `trackId` の移動のいずれかで、常に 1..N を再採番する

実在性（参照先が存在するか）は、集約の構造チェックとは別に整合関数で検証する。永続化層が既知 ID 集合を渡す。

## 削除ルール（参照整合）

- **Album 削除**: Track は残す。一覧リンクだけ消える
- **Playlist 削除**: Track / User は残す
- **Track 削除**: 参照している Album / Playlist がある場合は拒否（先に一覧から外す）
- **Artist 削除**: 参照している Track / Album がある場合は拒否
- **User 削除**: 所有 Playlist をカスケード削除

## v1 でやらないこと

- Artist 役割、ISRC、ジャンル、音源ファイル、フォロー、いいね
- 認証・認可の実装（ドメイン上は `ownerUserId` のみ。更新は所有者のみ、は後続）
- ソフトデリート、ドメインイベント
