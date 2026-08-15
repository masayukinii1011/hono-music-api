# ADR 0006: 認証情報を Profile テーブルから分離する

## 状態

Accepted

## コンテキスト

[ADR 0005](0005-dual-account-model.md) で UserAccount / ArtistAccount を導入した。email / password を `users` / `artists` に載せると、公開プロフィールと認証情報が混ざる。

## 決定

- 認証情報は **専用テーブル** に置く
  - `user_accounts` … email, password_hash, user_id（→ users）
  - `artist_accounts` … email, password_hash, artist_id（→ artists）
- `users` / `artists` は **公開プロフィール**（displayName / name）のみ
- Domain の Account エンティティに password は含めない。hash は Repository 層のみ
- FK: `*_accounts.*_id → users/artists ON DELETE CASCADE`（Profile 削除で Account も消える）

## 理由

- プロフィール API と認証データの露出面を分離できる
- Repository が hash 列を Domain に漏らさない設計と一致（[auth.md](../auth.md)）
- email の UNIQUE を Account テーブル側で張れる

## 結果

- 良い: 集約境界が明確。監査対象（認証列）が限定される
- 悪い: 登録時に Profile + Account の 2 テーブル書き込みが必要（同一 TX で実施）
- 見送り: email を Profile 側にも denormalize、Account だけ先に削除する API
