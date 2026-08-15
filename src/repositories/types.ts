import type { Album, Artist, ArtistAccount, Playlist, Track, User, UserAccount } from '../domain/index.js'
import type {
  AlbumId,
  ArtistAccountId,
  ArtistId,
  PlaylistId,
  TrackId,
  UserAccountId,
  UserId,
} from '../domain/index.js'
import type { DbExecutor } from '../db/client.js'

export type AccountRecord<TAccount> = {
  account: TAccount
  passwordHash: string
}

export type UserAccountRepository = {
  findByEmail(db: DbExecutor, email: string): Promise<AccountRecord<UserAccount> | undefined>
  findByUserId(db: DbExecutor, userId: UserId): Promise<AccountRecord<UserAccount> | undefined>
  save(db: DbExecutor, account: UserAccount, passwordHash: string): Promise<void>
}

export type ArtistAccountRepository = {
  findByEmail(db: DbExecutor, email: string): Promise<AccountRecord<ArtistAccount> | undefined>
  findByArtistId(db: DbExecutor, artistId: ArtistId): Promise<AccountRecord<ArtistAccount> | undefined>
  save(db: DbExecutor, account: ArtistAccount, passwordHash: string): Promise<void>
}

export type UserRepository = {
  findById(db: DbExecutor, id: UserId): Promise<User | undefined>
  findByIds(db: DbExecutor, ids: readonly UserId[]): Promise<User[]>
  list(db: DbExecutor): Promise<User[]>
  save(db: DbExecutor, user: User): Promise<void>
  delete(db: DbExecutor, id: UserId): Promise<void>
}

export type ArtistRepository = {
  findById(db: DbExecutor, id: ArtistId): Promise<Artist | undefined>
  findByIds(db: DbExecutor, ids: readonly ArtistId[]): Promise<Artist[]>
  list(db: DbExecutor): Promise<Artist[]>
  save(db: DbExecutor, artist: Artist): Promise<void>
  delete(db: DbExecutor, id: ArtistId): Promise<void>
  countTracks(db: DbExecutor, id: ArtistId): Promise<number>
  countAlbums(db: DbExecutor, id: ArtistId): Promise<number>
}

export type TrackRepository = {
  findById(db: DbExecutor, id: TrackId): Promise<Track | undefined>
  findByIds(db: DbExecutor, ids: readonly TrackId[]): Promise<Track[]>
  list(db: DbExecutor): Promise<Track[]>
  save(db: DbExecutor, track: Track): Promise<void>
  delete(db: DbExecutor, id: TrackId): Promise<void>
  countAlbums(db: DbExecutor, id: TrackId): Promise<number>
  countPlaylists(db: DbExecutor, id: TrackId): Promise<number>
}

export type AlbumRepository = {
  findById(db: DbExecutor, id: AlbumId): Promise<Album | undefined>
  findByIds(db: DbExecutor, ids: readonly AlbumId[]): Promise<Album[]>
  list(db: DbExecutor): Promise<Album[]>
  save(db: DbExecutor, album: Album): Promise<void>
  delete(db: DbExecutor, id: AlbumId): Promise<void>
}

export type PlaylistRepository = {
  findById(db: DbExecutor, id: PlaylistId): Promise<Playlist | undefined>
  findByIds(db: DbExecutor, ids: readonly PlaylistId[]): Promise<Playlist[]>
  list(db: DbExecutor): Promise<Playlist[]>
  listByOwner(db: DbExecutor, ownerUserId: UserId): Promise<Playlist[]>
  save(db: DbExecutor, playlist: Playlist): Promise<void>
  delete(db: DbExecutor, id: PlaylistId): Promise<void>
}

export type Repositories = {
  userAccounts: UserAccountRepository
  artistAccounts: ArtistAccountRepository
  users: UserRepository
  artists: ArtistRepository
  tracks: TrackRepository
  albums: AlbumRepository
  playlists: PlaylistRepository
}
