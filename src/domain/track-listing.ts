import { DomainError } from './errors.js'
import type { TrackId } from './ids.js'

export type TrackListingItem = {
  readonly trackId: TrackId
  readonly position: number
}

function assertUniqueTrackIds(trackIds: readonly TrackId[]): void {
  const seen = new Set<TrackId>()
  for (const trackId of trackIds) {
    if (seen.has(trackId)) {
      throw new DomainError('DUPLICATE_TRACK', 'track already exists in listing')
    }
    seen.add(trackId)
  }
}

export function listingFromTrackIds(trackIds: readonly TrackId[]): TrackListingItem[] {
  assertUniqueTrackIds(trackIds)
  return trackIds.map((trackId, index) => ({
    trackId,
    position: index + 1,
  }))
}

export function trackIdsOf(items: readonly TrackListingItem[]): TrackId[] {
  return items.map((item) => item.trackId)
}

export function addToListing(
  items: readonly TrackListingItem[],
  trackId: TrackId,
): TrackListingItem[] {
  return listingFromTrackIds([...trackIdsOf(items), trackId])
}

export function removeFromListing(
  items: readonly TrackListingItem[],
  trackId: TrackId,
): TrackListingItem[] {
  const trackIds = trackIdsOf(items)
  if (!trackIds.includes(trackId)) {
    throw new DomainError('TRACK_NOT_IN_LISTING', 'track is not in listing')
  }
  return listingFromTrackIds(trackIds.filter((id) => id !== trackId))
}

export function moveInListing(
  items: readonly TrackListingItem[],
  trackId: TrackId,
  toPosition: number,
): TrackListingItem[] {
  const trackIds = trackIdsOf(items)
  const fromIndex = trackIds.indexOf(trackId)
  if (fromIndex === -1) {
    throw new DomainError('TRACK_NOT_IN_LISTING', 'track is not in listing')
  }
  if (!Number.isInteger(toPosition) || toPosition < 1 || toPosition > trackIds.length) {
    throw new DomainError(
      'INVALID_POSITION',
      `position must be an integer between 1 and ${trackIds.length}`,
    )
  }
  const toIndex = toPosition - 1
  if (fromIndex === toIndex) {
    return listingFromTrackIds(trackIds)
  }
  const next = [...trackIds]
  next.splice(fromIndex, 1)
  next.splice(toIndex, 0, trackId)
  return listingFromTrackIds(next)
}
