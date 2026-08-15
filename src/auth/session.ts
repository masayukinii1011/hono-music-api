import type { ArtistAccountId, ArtistId, UserAccountId, UserId } from '../domain/index.js'

export type UserSession = {
  readonly kind: 'user'
  readonly accountId: UserAccountId
  readonly userId: UserId
}

export type ArtistSession = {
  readonly kind: 'artist'
  readonly accountId: ArtistAccountId
  readonly artistId: ArtistId
}

export type Session = UserSession | ArtistSession

export function isUserSession(session: Session): session is UserSession {
  return session.kind === 'user'
}

export function isArtistSession(session: Session): session is ArtistSession {
  return session.kind === 'artist'
}
