import type { Album, Artist, Playlist, Track, User } from '../domain/index.js'
import type {
  AlbumId,
  ArtistId,
  PlaylistId,
  TrackId,
  UserId,
} from '../domain/index.js'
import type { Sql } from './postgres.js'

export type UserRepository = {
  findById(sql: Sql, id: UserId): Promise<User | undefined>
  findByIds(sql: Sql, ids: readonly UserId[]): Promise<User[]>
  list(sql: Sql): Promise<User[]>
  save(sql: Sql, user: User): Promise<void>
  delete(sql: Sql, id: UserId): Promise<void>
}

export type ArtistRepository = {
  findById(sql: Sql, id: ArtistId): Promise<Artist | undefined>
  findByIds(sql: Sql, ids: readonly ArtistId[]): Promise<Artist[]>
  list(sql: Sql): Promise<Artist[]>
  save(sql: Sql, artist: Artist): Promise<void>
  delete(sql: Sql, id: ArtistId): Promise<void>
  countTracks(sql: Sql, id: ArtistId): Promise<number>
  countAlbums(sql: Sql, id: ArtistId): Promise<number>
}

export type TrackRepository = {
  findById(sql: Sql, id: TrackId): Promise<Track | undefined>
  findByIds(sql: Sql, ids: readonly TrackId[]): Promise<Track[]>
  list(sql: Sql): Promise<Track[]>
  save(sql: Sql, track: Track): Promise<void>
  delete(sql: Sql, id: TrackId): Promise<void>
  countAlbums(sql: Sql, id: TrackId): Promise<number>
  countPlaylists(sql: Sql, id: TrackId): Promise<number>
}

export type AlbumRepository = {
  findById(sql: Sql, id: AlbumId): Promise<Album | undefined>
  findByIds(sql: Sql, ids: readonly AlbumId[]): Promise<Album[]>
  list(sql: Sql): Promise<Album[]>
  save(sql: Sql, album: Album): Promise<void>
  delete(sql: Sql, id: AlbumId): Promise<void>
}

export type PlaylistRepository = {
  findById(sql: Sql, id: PlaylistId): Promise<Playlist | undefined>
  findByIds(sql: Sql, ids: readonly PlaylistId[]): Promise<Playlist[]>
  list(sql: Sql): Promise<Playlist[]>
  listByOwner(sql: Sql, ownerUserId: UserId): Promise<Playlist[]>
  save(sql: Sql, playlist: Playlist): Promise<void>
  delete(sql: Sql, id: PlaylistId): Promise<void>
}

export type Repositories = {
  users: UserRepository
  artists: ArtistRepository
  tracks: TrackRepository
  albums: AlbumRepository
  playlists: PlaylistRepository
}
