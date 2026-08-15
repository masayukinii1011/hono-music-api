# ADR 0005: UserAccount と ArtistAccount を完全分離する

## 状態

Accepted

## コンテキスト

聞き手（プレイリスト）とアーティスト（楽曲投稿）で必要な権限が異なる。1 ログインで両方の操作を許すと認可が複雑になる。

## 決定

- **UserAccount**（聞き手）と **ArtistAccount**（アーティスト）を **完全別登録** とする
  - 別 email / 別 password
  - 同一人物でも **アカウント間リンクしない**
- UserAccount → `User` 1:1、ArtistAccount → `Artist` 1:1
- 認証情報（email / password hash）は Profile とは別テーブル（[ADR 0006](0006-account-credentials-separate-table.md)）
- アカウント切替 API は作らない。ログアウト → 再ログインで切り替える
- ArtistAccount に聞き手機能（Playlist CRUD）は付けない

## 理由

- 認可表を 2 列（User / Artist）で表現できる（[auth.md](../auth.md)）
- 「自分の Artist」は JWT の `artistId` とリソースの `artistIds` の一致で判定できる

## 結果

- 良い: 権限モデルが明快。Service の policy 関数が単純
- 悪い: 同一人物が両方の操作をする場合、2 アカウント管理が必要
- 見送り: 統合アカウント、ロール切替、OAuth プロバイダ連携
