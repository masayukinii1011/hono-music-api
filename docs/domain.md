# 音楽カタログ + プレイリストのドメイン

Hono や永続化には依存しない。認証主体（Account）の属性は [auth.md](auth.md) を参照。

## 前提

- Track / Album は複数 Artist を持てる。役割（primary / featured）は持たない
- User をドメインに含める。Playlist は User 所有
- Artist / Album / Track / Playlist はすべて独立して CRUD できる。Track は Album の子エンティティではない
- **UserAccount** と **ArtistAccount** は完全別登録。同一人物でもリンクしない

## ユビキタス言語

- **UserAccount**: 聞き手用ログイン主体。`User` と 1:1
- **ArtistAccount**: アーティスト用ログイン主体。`Artist` と 1:1
- **User**: Playlist の所有者。公開プロフィール（`displayName`）
- **Artist**: 楽曲・アルバムに関与する演奏者 / グループ。公開プロフィール（`name`）
- **Track**: 単一の録音。シングルとして Album なしでも存在できる
- **Album**: 順序付きの Track 一覧。コンピレーション可
- **Playlist**: ある User が所有する、順序付きの Track 一覧

認可ルールの正本は [auth.md](auth.md)。

## 集約境界

```mermaid
flowchart LR
  UserAccount -->|1:1| User
  ArtistAccount -->|1:1| Artist
  User -->|owns| Playlist
  Playlist -->|ordered TrackIds| Track
  Album -->|ordered TrackIds| Track
  Artist -->|many-to-many| Track
  Artist -->|many-to-many| Album
```

| 集約ルート | 集約内 | 外部参照 |
| --- | --- | --- |
| UserAccount | email（正規化済み） | User |
| ArtistAccount | email（正規化済み） | Artist |
| User | 表示名 | なし |
| Artist | 名前 | なし |
| Track | タイトル, 再生時間, artistIds（1 以上） | Artist |
| Album | タイトル, 発売日, artistIds（1 以上）, 順序付き trackIds | Artist, Track |
| Playlist | 名前, ownerUserId, 順序付き trackIds | User, Track |

Track は `albumId` を持たない。どの Album に入るかは Album 集約の Track 一覧が唯一の情報源。Playlist も同様。

## エンティティ（属性）

共通: `id`（UUID）、`createdAt`、`updatedAt`。

- **UserAccount**: `email`, `userId`（password は永続化層のみ）
- **ArtistAccount**: `email`, `artistId`（password は永続化層のみ）
- **User**: `displayName`
- **Artist**: `name`
- **Track**: `title`, `durationMs`（1 以上）, `artistIds`（重複なし、1 以上）
- **Album**: `title`, `releasedOn`（暦日 `YYYY-MM-DD`、任意）, `artistIds`, `tracks: { trackId, position }[]`
- **Playlist**: `name`, `ownerUserId`, `tracks: { trackId, position }[]`

## 不変条件

- Account の email は正規化（trim + lowercase）後に形式チェック
- Account の password は 8 文字以上（登録時。ハッシュはドメイン外）
- 名前・タイトルは、前後空白を除いたうえで空であってはならない
- Track / Album / Playlist の整合は従来どおり（[domain.md](domain.md) 旧版と同じ）

## 削除ルール（参照整合）

- **User / UserAccount 削除**: 所有 Playlist を CASCADE
- **Artist / ArtistAccount 削除**: 参照 Track / Album がある場合は拒否
- その他は従来どおり

## v1 でやらないこと

- UserAccount ↔ ArtistAccount のリンク、switch API
- 未ログイン公開 R なし（Auth Mutation 4 本を除き JWT 必須）
- Artist 役割、ISRC、ジャンル、音源ファイル、フォロー、いいね
- ソフトデリート、ドメインイベント
