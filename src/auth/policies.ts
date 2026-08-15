import type { ArtistId, UserId } from '../domain/index.js'
import { AppError } from '../services/errors.js'
import type { Session } from './session.js'
import { isArtistSession, isUserSession } from './session.js'

export function assertAuthenticated(session: Session | null): asserts session is Session {
  if (!session) {
    throw new AppError('UNAUTHENTICATED', 'authentication required')
  }
}

export function assertUserAccount(
  session: Session | null,
): asserts session is Session & { kind: 'user'; userId: UserId } {
  assertAuthenticated(session)
  if (!isUserSession(session)) {
    throw new AppError('FORBIDDEN', 'user account required')
  }
}

export function assertArtistAccount(
  session: Session | null,
): asserts session is Session & { kind: 'artist'; artistId: ArtistId } {
  assertAuthenticated(session)
  if (!isArtistSession(session)) {
    throw new AppError('FORBIDDEN', 'artist account required')
  }
}

export function assertOwnsUser(session: Session | null, userId: UserId): void {
  assertUserAccount(session)
  if (session.userId !== userId) {
    throw new AppError('FORBIDDEN', 'cannot access another user')
  }
}

export function assertOwnsPlaylist(session: Session | null, ownerUserId: UserId): void {
  assertUserAccount(session)
  if (session.userId !== ownerUserId) {
    throw new AppError('FORBIDDEN', 'cannot modify another user playlist')
  }
}

export function assertOwnsArtist(session: Session | null, artistId: ArtistId): void {
  assertArtistAccount(session)
  if (session.artistId !== artistId) {
    throw new AppError('FORBIDDEN', 'cannot modify another artist')
  }
}

export function assertCanEditArtistIds(session: Session | null, artistIds: readonly ArtistId[]): void {
  assertArtistAccount(session)
  if (!artistIds.includes(session.artistId)) {
    throw new AppError('FORBIDDEN', 'cannot modify content for another artist')
  }
}
