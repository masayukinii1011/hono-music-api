import type { ArtistId } from '../ids.js'
import { nowOr } from '../text.js'
import { createArtistAccountId, type ArtistAccountId } from './ids.js'
import { requireEmail } from './validation.js'

export type ArtistAccount = {
  readonly id: ArtistAccountId
  readonly email: string
  readonly artistId: ArtistId
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type ArtistAccountProps = {
  id: ArtistAccountId
  email: string
  artistId: ArtistId
  createdAt: Date
  updatedAt: Date
}

export function artistAccountFrom(props: ArtistAccountProps): ArtistAccount {
  return {
    id: props.id,
    email: requireEmail(props.email),
    artistId: props.artistId,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createArtistAccount(
  input: { email: string; artistId: ArtistId },
  now?: Date,
): ArtistAccount {
  const at = nowOr(now)
  return artistAccountFrom({
    id: createArtistAccountId(),
    email: input.email,
    artistId: input.artistId,
    createdAt: at,
    updatedAt: at,
  })
}
