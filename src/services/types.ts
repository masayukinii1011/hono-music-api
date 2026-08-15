import type { Album, Artist, Playlist, Track, User } from '../domain/index.js'
import type {
  AlbumId,
  ArtistId,
  PlaylistId,
  TrackId,
  UserId,
} from '../domain/index.js'

export type AuthPayload = {
  token: string
  accountKind: 'user' | 'artist'
  user?: User
  artist?: Artist
}

export type AuthService = {
  registerUserAccount(input: {
    email: string
    password: string
    displayName: string
  }): Promise<AuthPayload>
  loginUserAccount(input: { email: string; password: string }): Promise<AuthPayload>
  registerArtistAccount(input: {
    email: string
    password: string
    name: string
  }): Promise<AuthPayload>
  loginArtistAccount(input: { email: string; password: string }): Promise<AuthPayload>
}

export type UserService = {
  getById(id: UserId): Promise<User | undefined>
  list(): Promise<User[]>
  create(input: { displayName: string }): Promise<User>
  update(id: UserId, input: { displayName: string }): Promise<User>
  delete(id: UserId): Promise<void>
}

export type ArtistService = {
  getById(id: ArtistId): Promise<Artist | undefined>
  list(): Promise<Artist[]>
  create(input: { name: string }): Promise<Artist>
  update(id: ArtistId, input: { name: string }): Promise<Artist>
  delete(id: ArtistId): Promise<void>
}

export type TrackService = {
  getById(id: TrackId): Promise<Track | undefined>
  list(): Promise<Track[]>
  create(input: {
    title: string
    durationMs: number
    artistIds: readonly ArtistId[]
  }): Promise<Track>
  update(
    id: TrackId,
    input: {
      title?: string
      durationMs?: number
      artistIds?: readonly ArtistId[]
    },
  ): Promise<Track>
  delete(id: TrackId): Promise<void>
}

export type AlbumService = {
  getById(id: AlbumId): Promise<Album | undefined>
  list(): Promise<Album[]>
  create(input: {
    title: string
    releasedOn?: string
    artistIds: readonly ArtistId[]
    trackIds?: readonly TrackId[]
  }): Promise<Album>
  update(
    id: AlbumId,
    input: {
      title?: string
      releasedOn?: string | undefined
      artistIds?: readonly ArtistId[]
    },
  ): Promise<Album>
  delete(id: AlbumId): Promise<void>
  addTrack(id: AlbumId, trackId: TrackId): Promise<Album>
  removeTrack(id: AlbumId, trackId: TrackId): Promise<Album>
  moveTrack(id: AlbumId, trackId: TrackId, position: number): Promise<Album>
  replaceTracks(id: AlbumId, trackIds: readonly TrackId[]): Promise<Album>
}

export type PlaylistService = {
  getById(id: PlaylistId): Promise<Playlist | undefined>
  list(): Promise<Playlist[]>
  create(input: {
    name: string
    ownerUserId: UserId
    trackIds?: readonly TrackId[]
  }): Promise<Playlist>
  update(id: PlaylistId, input: { name: string }): Promise<Playlist>
  delete(id: PlaylistId): Promise<void>
  addTrack(id: PlaylistId, trackId: TrackId): Promise<Playlist>
  removeTrack(id: PlaylistId, trackId: TrackId): Promise<Playlist>
  moveTrack(id: PlaylistId, trackId: TrackId, position: number): Promise<Playlist>
  replaceTracks(id: PlaylistId, trackIds: readonly TrackId[]): Promise<Playlist>
}

export type Services = {
  auth: AuthService
  users: UserService
  artists: ArtistService
  tracks: TrackService
  albums: AlbumService
  playlists: PlaylistService
}
