import { DomainError } from './errors.js'
import type { ArtistId, TrackId, UserId } from './ids.js'

export function assertArtistsExist(
  artistIds: readonly ArtistId[],
  known: ReadonlySet<ArtistId>,
): void {
  for (const artistId of artistIds) {
    if (!known.has(artistId)) {
      throw new DomainError('ARTIST_NOT_FOUND', `artist not found: ${artistId}`)
    }
  }
}

export function assertTracksExist(
  trackIds: readonly TrackId[],
  known: ReadonlySet<TrackId>,
): void {
  for (const trackId of trackIds) {
    if (!known.has(trackId)) {
      throw new DomainError('TRACK_NOT_FOUND', `track not found: ${trackId}`)
    }
  }
}

export function assertUserExists(
  userId: UserId,
  known: ReadonlySet<UserId>,
): void {
  if (!known.has(userId)) {
    throw new DomainError('USER_NOT_FOUND', `user not found: ${userId}`)
  }
}

export function assertTrackDeletable(refs: {
  albumCount: number
  playlistCount: number
}): void {
  if (refs.albumCount > 0 || refs.playlistCount > 0) {
    throw new DomainError(
      'TRACK_REFERENCED',
      'remove the track from albums and playlists before deleting',
    )
  }
}

export function assertArtistDeletable(refs: {
  trackCount: number
  albumCount: number
}): void {
  if (refs.trackCount > 0 || refs.albumCount > 0) {
    throw new DomainError(
      'ARTIST_REFERENCED',
      'remove the artist from tracks and albums before deleting',
    )
  }
}
