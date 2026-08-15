import type { Session } from '../auth/session.js'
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
  getById(session: Session | null, id: UserId): Promise<User | undefined>
  list(session: Session | null): Promise<User[]>
  getMe(session: Session | null): Promise<User>
  update(session: Session | null, id: UserId, input: { displayName: string }): Promise<User>
  delete(session: Session | null, id: UserId): Promise<void>
}

export type ArtistService = {
  getById(session: Session | null, id: ArtistId): Promise<Artist | undefined>
  list(session: Session | null): Promise<Artist[]>
  getMe(session: Session | null): Promise<Artist>
  update(session: Session | null, id: ArtistId, input: { name: string }): Promise<Artist>
  delete(session: Session | null, id: ArtistId): Promise<void>
}

export type TrackService = {
  getById(session: Session | null, id: TrackId): Promise<Track | undefined>
  list(session: Session | null): Promise<Track[]>
  create(
    session: Session | null,
    input: {
      title: string
      durationMs: number
      artistIds: readonly ArtistId[]
    },
  ): Promise<Track>
  update(
    session: Session | null,
    id: TrackId,
    input: {
      title?: string
      durationMs?: number
      artistIds?: readonly ArtistId[]
    },
  ): Promise<Track>
  delete(session: Session | null, id: TrackId): Promise<void>
}

export type AlbumService = {
  getById(session: Session | null, id: AlbumId): Promise<Album | undefined>
  list(session: Session | null): Promise<Album[]>
  create(
    session: Session | null,
    input: {
      title: string
      releasedOn?: string
      artistIds: readonly ArtistId[]
      trackIds?: readonly TrackId[]
    },
  ): Promise<Album>
  update(
    session: Session | null,
    id: AlbumId,
    input: {
      title?: string
      releasedOn?: string | undefined
      artistIds?: readonly ArtistId[]
    },
  ): Promise<Album>
  delete(session: Session | null, id: AlbumId): Promise<void>
  addTrack(session: Session | null, id: AlbumId, trackId: TrackId): Promise<Album>
  removeTrack(session: Session | null, id: AlbumId, trackId: TrackId): Promise<Album>
  moveTrack(
    session: Session | null,
    id: AlbumId,
    trackId: TrackId,
    position: number,
  ): Promise<Album>
  replaceTracks(session: Session | null, id: AlbumId, trackIds: readonly TrackId[]): Promise<Album>
}

export type PlaylistService = {
  getById(session: Session | null, id: PlaylistId): Promise<Playlist | undefined>
  list(session: Session | null): Promise<Playlist[]>
  create(
    session: Session | null,
    input: {
      name: string
      trackIds?: readonly TrackId[]
    },
  ): Promise<Playlist>
  update(session: Session | null, id: PlaylistId, input: { name: string }): Promise<Playlist>
  delete(session: Session | null, id: PlaylistId): Promise<void>
  addTrack(session: Session | null, id: PlaylistId, trackId: TrackId): Promise<Playlist>
  removeTrack(session: Session | null, id: PlaylistId, trackId: TrackId): Promise<Playlist>
  moveTrack(
    session: Session | null,
    id: PlaylistId,
    trackId: TrackId,
    position: number,
  ): Promise<Playlist>
  replaceTracks(
    session: Session | null,
    id: PlaylistId,
    trackIds: readonly TrackId[],
  ): Promise<Playlist>
}

export type Services = {
  auth: AuthService
  users: UserService
  artists: ArtistService
  tracks: TrackService
  albums: AlbumService
  playlists: PlaylistService
}
