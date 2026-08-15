import { DomainError } from './errors.js'
import { uniqueArtistIds } from './artist.js'
import type { ArtistId, TrackId } from './ids.js'
import { createTrackId } from './ids.js'
import { nowOr, requireNonEmpty } from './text.js'

export type Track = {
  readonly id: TrackId
  readonly title: string
  readonly durationMs: number
  readonly artistIds: readonly ArtistId[]
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type TrackProps = {
  id: TrackId
  title: string
  durationMs: number
  artistIds: readonly ArtistId[]
  createdAt: Date
  updatedAt: Date
}

function requireDurationMs(durationMs: number): number {
  if (!Number.isInteger(durationMs) || durationMs < 1) {
    throw new DomainError('INVALID_DURATION', 'durationMs must be an integer of 1 or more')
  }
  return durationMs
}

export function trackFrom(props: TrackProps): Track {
  return {
    id: props.id,
    title: requireNonEmpty(props.title, 'EMPTY_TITLE', 'title must not be empty'),
    durationMs: requireDurationMs(props.durationMs),
    artistIds: uniqueArtistIds(props.artistIds),
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createTrack(
  input: { title: string; durationMs: number; artistIds: readonly ArtistId[] },
  now?: Date,
): Track {
  const at = nowOr(now)
  return trackFrom({
    id: createTrackId(),
    title: input.title,
    durationMs: input.durationMs,
    artistIds: input.artistIds,
    createdAt: at,
    updatedAt: at,
  })
}

export function updateTrack(
  track: Track,
  patch: { title?: string; durationMs?: number; artistIds?: readonly ArtistId[] },
  now?: Date,
): Track {
  return trackFrom({
    ...track,
    title: patch.title ?? track.title,
    durationMs: patch.durationMs ?? track.durationMs,
    artistIds: patch.artistIds ?? track.artistIds,
    updatedAt: nowOr(now),
  })
}
