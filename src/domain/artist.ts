import { DomainError } from './errors.js'
import type { ArtistId } from './ids.js'
import { createArtistId } from './ids.js'
import { nowOr, requireNonEmpty } from './text.js'

export type Artist = {
  readonly id: ArtistId
  readonly name: string
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type ArtistProps = {
  id: ArtistId
  name: string
  createdAt: Date
  updatedAt: Date
}

export function uniqueArtistIds(artistIds: readonly ArtistId[]): ArtistId[] {
  if (artistIds.length === 0) {
    throw new DomainError('NO_ARTISTS', 'at least one artist is required')
  }
  const seen = new Set<ArtistId>()
  for (const artistId of artistIds) {
    if (seen.has(artistId)) {
      throw new DomainError('DUPLICATE_ARTIST', 'artist ids must be unique')
    }
    seen.add(artistId)
  }
  return [...artistIds]
}

export function artistFrom(props: ArtistProps): Artist {
  return {
    id: props.id,
    name: requireNonEmpty(props.name, 'EMPTY_NAME', 'name must not be empty'),
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createArtist(input: { name: string }, now?: Date): Artist {
  const at = nowOr(now)
  return artistFrom({
    id: createArtistId(),
    name: input.name,
    createdAt: at,
    updatedAt: at,
  })
}

export function renameArtist(artist: Artist, name: string, now?: Date): Artist {
  return artistFrom({
    ...artist,
    name,
    updatedAt: nowOr(now),
  })
}
