import { assertAuthenticated, assertOwnsUser, assertUserAccount } from '../auth/policies.js'
import type { Session } from '../auth/session.js'
import { renameUser } from '../domain/index.js'
import type { UserId } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { requireFound } from './require-found.js'
import type { UserService } from './types.js'

export function createUserService(db: Db, repos: Repositories): UserService {
  return {
    getById: async (session, id) => {
      assertAuthenticated(session)
      return repos.users.findById(db, id)
    },

    list: async (session) => {
      assertAuthenticated(session)
      return repos.users.list(db)
    },

    getMe: async (session) => {
      assertUserAccount(session)
      return requireFound(await repos.users.findById(db, session.userId), 'User')
    },

    update: async (session, id, input) => {
      assertUserAccount(session)
      assertOwnsUser(session, id)
      const current = requireFound(await repos.users.findById(db, id), 'User')
      const user = renameUser(current, input.displayName)
      await db.transaction(async (tx) => {
        await repos.users.save(tx, user)
      })
      return user
    },

    delete: async (session, id) => {
      assertUserAccount(session)
      assertOwnsUser(session, id)
      requireFound(await repos.users.findById(db, id), 'User')
      await db.transaction(async (tx) => {
        await repos.users.delete(tx, id)
      })
    },
  }
}
