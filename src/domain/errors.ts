export const domainErrorCodes = [
  'INVALID_ID',
  'INVALID_EMAIL',
  'WEAK_PASSWORD',
  'EMPTY_NAME',
  'EMPTY_TITLE',
  'INVALID_DURATION',
  'INVALID_RELEASE_DATE',
  'NO_ARTISTS',
  'DUPLICATE_ARTIST',
  'DUPLICATE_TRACK',
  'TRACK_NOT_IN_LISTING',
  'INVALID_POSITION',
  'ARTIST_NOT_FOUND',
  'TRACK_NOT_FOUND',
  'USER_NOT_FOUND',
  'TRACK_REFERENCED',
  'ARTIST_REFERENCED',
] as const

export type DomainErrorCode = (typeof domainErrorCodes)[number]

export class DomainError extends Error {
  readonly code: DomainErrorCode

  constructor(code: DomainErrorCode, message: string) {
    super(message)
    this.name = 'DomainError'
    this.code = code
  }
}
