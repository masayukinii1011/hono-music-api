import type { Album, Artist, Playlist, Track, User } from '../domain/index.js'
import type { TrackId } from '../domain/index.js'

export type GraphQLUser = Omit<User, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type GraphQLArtist = Omit<Artist, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type GraphQLTrack = Omit<Track, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type GraphQLAlbum = Omit<Album, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type GraphQLPlaylist = Omit<Playlist, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type GraphQLAlbumTrack = {
  position: number
  trackId: TrackId
}

export type GraphQLPlaylistTrack = {
  position: number
  trackId: TrackId
}

export function toGraphQLUser(user: User): GraphQLUser {
  return {
    id: user.id,
    displayName: user.displayName,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }
}

export function toGraphQLArtist(artist: Artist): GraphQLArtist {
  return {
    id: artist.id,
    name: artist.name,
    createdAt: artist.createdAt.toISOString(),
    updatedAt: artist.updatedAt.toISOString(),
  }
}

export function toGraphQLTrack(track: Track): GraphQLTrack {
  return {
    id: track.id,
    title: track.title,
    durationMs: track.durationMs,
    artistIds: track.artistIds,
    createdAt: track.createdAt.toISOString(),
    updatedAt: track.updatedAt.toISOString(),
  }
}

export function toGraphQLAlbum(album: Album): GraphQLAlbum {
  return {
    id: album.id,
    title: album.title,
    releasedOn: album.releasedOn,
    artistIds: album.artistIds,
    tracks: album.tracks,
    createdAt: album.createdAt.toISOString(),
    updatedAt: album.updatedAt.toISOString(),
  }
}

export function toGraphQLPlaylist(playlist: Playlist): GraphQLPlaylist {
  return {
    id: playlist.id,
    name: playlist.name,
    ownerUserId: playlist.ownerUserId,
    tracks: playlist.tracks,
    createdAt: playlist.createdAt.toISOString(),
    updatedAt: playlist.updatedAt.toISOString(),
  }
}
