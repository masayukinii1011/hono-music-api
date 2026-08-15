import { createUser, renameUser } from '../domain/index.js'
import type { UserId } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { requireFound } from './require-found.js'
import type { UserService } from './types.js'

export function createUserService(db: Db, repos: Repositories): UserService {
  return {
    getById: (id) => repos.users.findById(db, id),

    list: () => repos.users.list(db),

    create: async (input) => {
      const user = createUser(input)
      await db.transaction(async (tx) => {
        await repos.users.save(tx, user)
      })
      return user
    },

    update: async (id, input) => {
      const current = requireFound(await repos.users.findById(db, id), 'User')
      const user = renameUser(current, input.displayName)
      await db.transaction(async (tx) => {
        await repos.users.save(tx, user)
      })
      return user
    },

    delete: async (id) => {
      requireFound(await repos.users.findById(db, id), 'User')
      await db.transaction(async (tx) => {
        await repos.users.delete(tx, id)
      })
    },
  }
}
