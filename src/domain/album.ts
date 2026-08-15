import { DomainError } from './errors.js'
import { uniqueArtistIds } from './artist.js'
import type { AlbumId, ArtistId, TrackId } from './ids.js'
import { createAlbumId } from './ids.js'
import { nowOr, requireNonEmpty } from './text.js'
import {
  addToListing,
  listingFromTrackIds,
  moveInListing,
  removeFromListing,
  trackIdsOf,
  type TrackListingItem,
} from './track-listing.js'

const releaseDatePattern = /^\d{4}-\d{2}-\d{2}$/

export type Album = {
  readonly id: AlbumId
  readonly title: string
  readonly releasedOn: string | undefined
  readonly artistIds: readonly ArtistId[]
  readonly tracks: readonly TrackListingItem[]
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type AlbumProps = {
  id: AlbumId
  title: string
  releasedOn?: string
  artistIds: readonly ArtistId[]
  tracks: readonly TrackListingItem[]
  createdAt: Date
  updatedAt: Date
}

function requireReleaseDate(releasedOn: string | undefined): string | undefined {
  if (releasedOn === undefined) {
    return undefined
  }
  if (!releaseDatePattern.test(releasedOn)) {
    throw new DomainError('INVALID_RELEASE_DATE', 'releasedOn must be YYYY-MM-DD')
  }
  const [year, month, day] = releasedOn.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new DomainError('INVALID_RELEASE_DATE', 'releasedOn must be a valid calendar date')
  }
  return releasedOn
}

export function albumFrom(props: AlbumProps): Album {
  return {
    id: props.id,
    title: requireNonEmpty(props.title, 'EMPTY_TITLE', 'title must not be empty'),
    releasedOn: requireReleaseDate(props.releasedOn),
    artistIds: uniqueArtistIds(props.artistIds),
    tracks: listingFromTrackIds(trackIdsOf(props.tracks)),
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createAlbum(
  input: {
    title: string
    releasedOn?: string
    artistIds: readonly ArtistId[]
    trackIds?: readonly TrackId[]
  },
  now?: Date,
): Album {
  const at = nowOr(now)
  return albumFrom({
    id: createAlbumId(),
    title: input.title,
    releasedOn: input.releasedOn,
    artistIds: input.artistIds,
    tracks: listingFromTrackIds(input.trackIds ?? []),
    createdAt: at,
    updatedAt: at,
  })
}

export function updateAlbum(
  album: Album,
  patch: { title?: string; releasedOn?: string | undefined; artistIds?: readonly ArtistId[] },
  now?: Date,
): Album {
  return albumFrom({
    ...album,
    title: patch.title ?? album.title,
    releasedOn: 'releasedOn' in patch ? patch.releasedOn : album.releasedOn,
    artistIds: patch.artistIds ?? album.artistIds,
    updatedAt: nowOr(now),
  })
}

export function addAlbumTrack(album: Album, trackId: TrackId, now?: Date): Album {
  return albumFrom({
    ...album,
    tracks: addToListing(album.tracks, trackId),
    updatedAt: nowOr(now),
  })
}

export function removeAlbumTrack(album: Album, trackId: TrackId, now?: Date): Album {
  return albumFrom({
    ...album,
    tracks: removeFromListing(album.tracks, trackId),
    updatedAt: nowOr(now),
  })
}

export function moveAlbumTrack(
  album: Album,
  trackId: TrackId,
  toPosition: number,
  now?: Date,
): Album {
  return albumFrom({
    ...album,
    tracks: moveInListing(album.tracks, trackId, toPosition),
    updatedAt: nowOr(now),
  })
}

export function replaceAlbumTracks(
  album: Album,
  trackIds: readonly TrackId[],
  now?: Date,
): Album {
  return albumFrom({
    ...album,
    tracks: listingFromTrackIds(trackIds),
    updatedAt: nowOr(now),
  })
}
