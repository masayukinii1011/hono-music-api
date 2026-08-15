import { eq } from 'drizzle-orm'
import {
  userAccountFrom,
  type UserAccount,
  type UserAccountId,
  type UserId,
} from '../domain/index.js'
import { userAccounts } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { UserAccountRepository } from './types.js'

export const userAccountRepository: UserAccountRepository = {
  async findByEmail(db, email) {
    const [row] = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.email, email))
      .limit(1)
    if (!row) {
      return undefined
    }
    return {
      account: toUserAccount(row),
      passwordHash: row.passwordHash,
    }
  },

  async findByUserId(db, userId) {
    const [row] = await db
      .select()
      .from(userAccounts)
      .where(eq(userAccounts.userId, userId))
      .limit(1)
    if (!row) {
      return undefined
    }
    return {
      account: toUserAccount(row),
      passwordHash: row.passwordHash,
    }
  },

  async save(db, account, passwordHash) {
    await db.insert(userAccounts).values({
      id: account.id,
      email: account.email,
      passwordHash,
      userId: account.userId,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    })
  },
}

function toUserAccount(row: typeof userAccounts.$inferSelect): UserAccount {
  return userAccountFrom({
    id: row.id as UserAccountId,
    email: row.email,
    userId: row.userId as UserId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  })
}
