# 認証・認可

Account ドメインで認証し、Service 層で認可する。JWT は `Authorization: Bearer <token>` で送る。詳細な権限表と JWT 形式の正本は本ドキュメント。

## Account の種類

| Account | 用途 | 紐づくプロフィール |
| --- | --- | --- |
| **UserAccount** | 聞き手（プレイリスト） | `User` 1:1 |
| **ArtistAccount** | アーティスト（Artist / Album / Track） | `Artist` 1:1 |

- **完全別登録**（別 email / 別 password）。同一人物でもリンクしない
- 切り替え … ログアウト → もう一方で再ログイン（switch API なし）
- ArtistAccount には聞き手機能なし

## v1 の認証要件

- Query / Mutation はすべてログイン必須
- 例外: `Query.health` のみ
- 認証不要: `registerUserAccount`, `loginUserAccount`, `registerArtistAccount`, `loginArtistAccount`

## 権限表

| 操作 | UserAccount | ArtistAccount |
| --- | --- | --- |
| 自分 Playlist CRUD | ○ | × |
| 他人 Playlist R | ○ | ○ |
| Artist / Album / Track R | ○ | ○ |
| 自分 Artist / Album / Track CUD | × | ○ |
| 他人 Artist / Album / Track CUD | × | × |

**自分の分（ArtistAccount）** … 紐づく `artistId` が `artistIds` に含まれる Artist / Album / Track。Artist プロフィールの更新・削除は `artistId` 一致のみ。

## JWT payload

```json
{ "kind": "user", "accountId": "<uuid>", "userId": "<uuid>" }
```

```json
{ "kind": "artist", "accountId": "<uuid>", "artistId": "<uuid>" }
```

## 登録・ログイン

| Mutation | 処理 |
| --- | --- |
| `registerUserAccount(email, password, displayName)` | User + UserAccount 作成 → JWT |
| `loginUserAccount(email, password)` | 検証 → JWT |
| `registerArtistAccount(email, password, name)` | Artist + ArtistAccount 作成 → JWT |
| `loginArtistAccount(email, password)` | 検証 → JWT |

## エラーコード

| code | 意味 |
| --- | --- |
| `UNAUTHENTICATED` | 未ログイン、またはトークン無効 |
| `FORBIDDEN` | ログイン済みだが権限なし |
| `INVALID_CREDENTIALS` | email / password 不一致 |
| `EMAIL_TAKEN` | 同種 Account で email 重複 |
| `INVALID_EMAIL` | email 形式不正（Domain） |
| `WEAK_PASSWORD` | password 最小長未満（Domain） |

## 環境変数

| 変数 | 内容 |
| --- | --- |
| `JWT_SECRET` | 署名鍵（必須） |
| `JWT_EXPIRES_IN` | 有効期限（省略時 `7d`） |
