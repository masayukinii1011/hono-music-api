import { DomainError } from '../errors.js'

declare const userAccountIdBrand: unique symbol
declare const artistAccountIdBrand: unique symbol

export type UserAccountId = string & { readonly [userAccountIdBrand]: typeof userAccountIdBrand }
export type ArtistAccountId = string & {
  readonly [artistAccountIdBrand]: typeof artistAccountIdBrand
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function assertUuid(value: string, label: string): void {
  if (!uuidPattern.test(value)) {
    throw new DomainError('INVALID_ID', `${label} must be a UUID`)
  }
}

export function createUserAccountId(): UserAccountId {
  return crypto.randomUUID() as UserAccountId
}

export function asUserAccountId(value: string): UserAccountId {
  assertUuid(value, 'UserAccountId')
  return value as UserAccountId
}

export function createArtistAccountId(): ArtistAccountId {
  return crypto.randomUUID() as ArtistAccountId
}

export function asArtistAccountId(value: string): ArtistAccountId {
  assertUuid(value, 'ArtistAccountId')
  return value as ArtistAccountId
}
