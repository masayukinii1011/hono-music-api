import { eq } from 'drizzle-orm'
import {
  artistAccountFrom,
  type ArtistAccount,
  type ArtistAccountId,
  type ArtistId,
} from '../domain/index.js'
import { artistAccounts } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { ArtistAccountRepository } from './types.js'

export const artistAccountRepository: ArtistAccountRepository = {
  async findByEmail(db, email) {
    const [row] = await db
      .select()
      .from(artistAccounts)
      .where(eq(artistAccounts.email, email))
      .limit(1)
    if (!row) {
      return undefined
    }
    return {
      account: toArtistAccount(row),
      passwordHash: row.passwordHash,
    }
  },

  async findByArtistId(db, artistId) {
    const [row] = await db
      .select()
      .from(artistAccounts)
      .where(eq(artistAccounts.artistId, artistId))
      .limit(1)
    if (!row) {
      return undefined
    }
    return {
      account: toArtistAccount(row),
      passwordHash: row.passwordHash,
    }
  },

  async save(db, account, passwordHash) {
    await db.insert(artistAccounts).values({
      id: account.id,
      email: account.email,
      passwordHash,
      artistId: account.artistId,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    })
  },
}

function toArtistAccount(row: typeof artistAccounts.$inferSelect): ArtistAccount {
  return artistAccountFrom({
    id: row.id as ArtistAccountId,
    email: row.email,
    artistId: row.artistId as ArtistId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  })
}
