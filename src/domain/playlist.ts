import type { PlaylistId, TrackId, UserId } from './ids.js'
import { createPlaylistId } from './ids.js'
import { nowOr, requireNonEmpty } from './text.js'
import {
  addToListing,
  listingFromTrackIds,
  moveInListing,
  removeFromListing,
  trackIdsOf,
  type TrackListingItem,
} from './track-listing.js'

export type Playlist = {
  readonly id: PlaylistId
  readonly name: string
  readonly ownerUserId: UserId
  readonly tracks: readonly TrackListingItem[]
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type PlaylistProps = {
  id: PlaylistId
  name: string
  ownerUserId: UserId
  tracks: readonly TrackListingItem[]
  createdAt: Date
  updatedAt: Date
}

export function playlistFrom(props: PlaylistProps): Playlist {
  return {
    id: props.id,
    name: requireNonEmpty(props.name, 'EMPTY_NAME', 'name must not be empty'),
    ownerUserId: props.ownerUserId,
    tracks: listingFromTrackIds(trackIdsOf(props.tracks)),
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createPlaylist(
  input: { name: string; ownerUserId: UserId; trackIds?: readonly TrackId[] },
  now?: Date,
): Playlist {
  const at = nowOr(now)
  return playlistFrom({
    id: createPlaylistId(),
    name: input.name,
    ownerUserId: input.ownerUserId,
    tracks: listingFromTrackIds(input.trackIds ?? []),
    createdAt: at,
    updatedAt: at,
  })
}

export function renamePlaylist(playlist: Playlist, name: string, now?: Date): Playlist {
  return playlistFrom({
    ...playlist,
    name,
    updatedAt: nowOr(now),
  })
}

export function addPlaylistTrack(playlist: Playlist, trackId: TrackId, now?: Date): Playlist {
  return playlistFrom({
    ...playlist,
    tracks: addToListing(playlist.tracks, trackId),
    updatedAt: nowOr(now),
  })
}

export function removePlaylistTrack(playlist: Playlist, trackId: TrackId, now?: Date): Playlist {
  return playlistFrom({
    ...playlist,
    tracks: removeFromListing(playlist.tracks, trackId),
    updatedAt: nowOr(now),
  })
}

export function movePlaylistTrack(
  playlist: Playlist,
  trackId: TrackId,
  toPosition: number,
  now?: Date,
): Playlist {
  return playlistFrom({
    ...playlist,
    tracks: moveInListing(playlist.tracks, trackId, toPosition),
    updatedAt: nowOr(now),
  })
}

export function replacePlaylistTracks(
  playlist: Playlist,
  trackIds: readonly TrackId[],
  now?: Date,
): Playlist {
  return playlistFrom({
    ...playlist,
    tracks: listingFromTrackIds(trackIds),
    updatedAt: nowOr(now),
  })
}
