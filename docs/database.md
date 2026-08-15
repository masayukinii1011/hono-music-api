# PostgreSQL スキーマ

[ドメイン](domain.md) の集約と削除ルールを、Drizzle のテーブル定義に写す。正本は [src/db/schema.ts](../src/db/schema.ts)。SQL は手書きせず `npm run db:generate` が [drizzle/](../drizzle/) に出す。生成 SQL は編集しない。

## テーブルと集約の対応

ルートは 5 テーブル。関連はジャンクションに切り出し、`tracks` に `album_id` は置かない。

```mermaid
erDiagram
  users ||--o| user_accounts : has
  artists ||--o| artist_accounts : has
  users ||--o{ playlists : owns
  artists ||--o{ album_artists : ""
  artists ||--o{ track_artists : ""
  albums ||--o{ album_artists : ""
  albums ||--o{ album_tracks : ""
  tracks ||--o{ track_artists : ""
  tracks ||--o{ album_tracks : ""
  tracks ||--o{ playlist_tracks : ""
  playlists ||--o{ playlist_tracks : ""
  user_accounts {
    uuid id PK
    text email UK
    text password_hash
    uuid user_id UK FK
    timestamptz created_at
    timestamptz updated_at
  }
  artist_accounts {
    uuid id PK
    text email UK
    text password_hash
    uuid artist_id UK FK
    timestamptz created_at
    timestamptz updated_at
  }
  users {
    uuid id PK
    text display_name
    timestamptz created_at
    timestamptz updated_at
  }
  artists {
    uuid id PK
    text name
    timestamptz created_at
    timestamptz updated_at
  }
  tracks {
    uuid id PK
    text title
    integer duration_ms
    timestamptz created_at
    timestamptz updated_at
  }
  albums {
    uuid id PK
    text title
    date released_on
    timestamptz created_at
    timestamptz updated_at
  }
  playlists {
    uuid id PK
    uuid owner_user_id FK
    text name
    timestamptz created_at
    timestamptz updated_at
  }
```

| 集約 | ルートテーブル | 集約内ジャンクション |
| --- | --- | --- |
| UserAccount | `user_accounts` | なし |
| ArtistAccount | `artist_accounts` | なし |
| User | `users` | なし |
| Artist | `artists` | なし |
| Track | `tracks` | `track_artists` |
| Album | `albums` | `album_artists`, `album_tracks` |
| Playlist | `playlists` | `playlist_tracks` |

ジャンクション:

- `track_artists (track_id, artist_id)` — Track の artistIds
- `album_artists (album_id, artist_id)` — Album の artistIds
- `album_tracks (album_id, track_id, position)` — Album の順序付き一覧
- `playlist_tracks (playlist_id, track_id, position)` — Playlist の順序付き一覧

`position` は `>= 1`。連続な 1..N はドメインが再採番する（DB では UNIQUE のみ）。

## 列

共通:

- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()` — アプリがドメインの UUID を入れる。DEFAULT は保険
- `created_at` / `updated_at timestamptz NOT NULL`

| テーブル | 列 | 型 | 制約 |
| --- | --- | --- | --- |
| `users` | `display_name` | `text` | `NOT NULL`, `CHECK (btrim(display_name) <> '')` |
| `user_accounts` | `email` | `text` | `NOT NULL`, `UNIQUE` |
| `user_accounts` | `password_hash` | `text` | `NOT NULL` |
| `user_accounts` | `user_id` | `uuid` | `NOT NULL`, `UNIQUE`, FK → `users` |
| `artists` | `name` | `text` | `NOT NULL`, `CHECK (btrim(name) <> '')` |
| `artist_accounts` | `email` | `text` | `NOT NULL`, `UNIQUE` |
| `artist_accounts` | `password_hash` | `text` | `NOT NULL` |
| `artist_accounts` | `artist_id` | `uuid` | `NOT NULL`, `UNIQUE`, FK → `artists` |
| `tracks` | `title` | `text` | `NOT NULL`, `CHECK (btrim(title) <> '')` |
| `tracks` | `duration_ms` | `integer` | `NOT NULL`, `CHECK (duration_ms >= 1)` |
| `albums` | `title` | `text` | `NOT NULL`, `CHECK (btrim(title) <> '')` |
| `albums` | `released_on` | `date` | NULL 可 |
| `playlists` | `name` | `text` | `NOT NULL`, `CHECK (btrim(name) <> '')` |
| `playlists` | `owner_user_id` | `uuid` | `NOT NULL`, FK → `users` |
| `album_tracks` / `playlist_tracks` | `position` | `integer` | `NOT NULL`, `CHECK (position >= 1)` |

名前の UNIQUE は付けない（同名 Artist を許す）。

ジャンクションの PK で Artist / Track の重複を禁止する。一覧は `UNIQUE (parent_id, position)` も置く。

## FK と削除ルール

| 操作 | DB の動き |
| --- | --- |
| User / UserAccount 削除 | `user_accounts.user_id ON DELETE CASCADE` → User 削除 → Playlist CASCADE |
| Artist / ArtistAccount 削除 | `artist_accounts.artist_id ON DELETE CASCADE` → Artist 削除。Track / Album 参照時は RESTRICT |
| Album 削除 | `album_artists.album_id` / `album_tracks.album_id` は `ON DELETE CASCADE`。Track 行は残る |
| Playlist 削除 | `playlist_tracks.playlist_id ON DELETE CASCADE`。Track / User は残る |
| Track 削除 | `album_tracks.track_id` / `playlist_tracks.track_id` は `ON DELETE RESTRICT`。`track_artists.track_id` は `ON DELETE CASCADE`（集約内） |
| Artist 削除 | `track_artists.artist_id` / `album_artists.artist_id` は `ON DELETE RESTRICT` |

## インデックス

PostgreSQL は FK 参照側を自動索引しないので、逆引き用に次を張る。

- `playlists (owner_user_id)`
- `track_artists (artist_id)`
- `album_artists (artist_id)`
- `album_tracks (track_id)`
- `playlist_tracks (track_id)`

複合 PK の先頭列（`track_id` in `track_artists` など）は PK 索引でカバーする。

## ドメインとの差分

DB では強制せず、ドメイン（および同一トランザクションでのルート + ジャンクション書き込み）に残すもの:

- Track / Album の Artist が 1 人以上 — ジャンクション挿入後にしか成立しない
- `position` が親の中で連続な 1..N — UNIQUE と `>= 1` のみ。再採番はドメイン

実在する Artist / Track / User への参照は FK が保証する。
