import { eq, inArray } from 'drizzle-orm'
import { userFrom, type User, type UserId } from '../domain/index.js'
import { users } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { UserRepository } from './types.js'

export const userRepository: UserRepository = {
  async findById(db, id) {
    const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1)
    if (!row) {
      return undefined
    }
    return toUser(row)
  },

  async findByIds(db, ids) {
    if (ids.length === 0) {
      return []
    }
    const rows = await db.select().from(users).where(inArray(users.id, ids))
    return rows.map(toUser)
  },

  async list(db) {
    const rows = await db.select().from(users).orderBy(users.createdAt)
    return rows.map(toUser)
  },

  async save(db, user) {
    await db
      .insert(users)
      .values({
        id: user.id,
        displayName: user.displayName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          displayName: user.displayName,
          updatedAt: user.updatedAt,
        },
      })
  },

  async delete(db, id) {
    await db.delete(users).where(eq(users.id, id))
  },
}

function toUser(row: typeof users.$inferSelect): User {
  return userFrom({
    id: row.id as UserId,
    displayName: row.displayName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  })
}
