import { DomainError } from './errors.js'

declare const userIdBrand: unique symbol
declare const artistIdBrand: unique symbol
declare const albumIdBrand: unique symbol
declare const trackIdBrand: unique symbol
declare const playlistIdBrand: unique symbol

export type UserId = string & { readonly [userIdBrand]: typeof userIdBrand }
export type ArtistId = string & { readonly [artistIdBrand]: typeof artistIdBrand }
export type AlbumId = string & { readonly [albumIdBrand]: typeof albumIdBrand }
export type TrackId = string & { readonly [trackIdBrand]: typeof trackIdBrand }
export type PlaylistId = string & { readonly [playlistIdBrand]: typeof playlistIdBrand }

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function assertUuid(value: string, label: string): void {
  if (!uuidPattern.test(value)) {
    throw new DomainError('INVALID_ID', `${label} must be a UUID`)
  }
}

export function createUserId(): UserId {
  return crypto.randomUUID() as UserId
}

export function asUserId(value: string): UserId {
  assertUuid(value, 'UserId')
  return value as UserId
}

export function createArtistId(): ArtistId {
  return crypto.randomUUID() as ArtistId
}

export function asArtistId(value: string): ArtistId {
  assertUuid(value, 'ArtistId')
  return value as ArtistId
}

export function createAlbumId(): AlbumId {
  return crypto.randomUUID() as AlbumId
}

export function asAlbumId(value: string): AlbumId {
  assertUuid(value, 'AlbumId')
  return value as AlbumId
}

export function createTrackId(): TrackId {
  return crypto.randomUUID() as TrackId
}

export function asTrackId(value: string): TrackId {
  assertUuid(value, 'TrackId')
  return value as TrackId
}

export function createPlaylistId(): PlaylistId {
  return crypto.randomUUID() as PlaylistId
}

export function asPlaylistId(value: string): PlaylistId {
  assertUuid(value, 'PlaylistId')
  return value as PlaylistId
}
