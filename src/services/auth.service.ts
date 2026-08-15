import { signSession } from '../auth/jwt.js'
import { hashPassword, verifyPassword } from '../auth/password.js'
import {
  createArtist,
  createArtistAccount,
  createUser,
  createUserAccount,
  requireEmail,
  requirePassword,
} from '../domain/index.js'
import type { Artist, User } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { AppError } from './errors.js'
import type { AuthService } from './types.js'

type JwtConfig = {
  secret: string
  expiresIn: string
}

export type AuthPayload = {
  token: string
  accountKind: 'user' | 'artist'
  user?: User
  artist?: Artist
}

export function createAuthService(
  db: Db,
  repos: Repositories,
  jwtConfig: JwtConfig,
): AuthService {
  return {
    registerUserAccount: async (input) => {
      const email = requireEmail(input.email)
      requirePassword(input.password)

      const existing = await repos.userAccounts.findByEmail(db, email)
      if (existing) {
        throw new AppError('EMAIL_TAKEN', 'email is already registered')
      }

      const user = createUser({ displayName: input.displayName })
      const account = createUserAccount({ email, userId: user.id })
      const passwordHash = await hashPassword(input.password)

      await db.transaction(async (tx) => {
        await repos.users.save(tx, user)
        await repos.userAccounts.save(tx, account, passwordHash)
      })

      const token = await signSession(
        { kind: 'user', accountId: account.id, userId: user.id },
        jwtConfig.secret,
        jwtConfig.expiresIn,
      )

      return { token, accountKind: 'user', user }
    },

    loginUserAccount: async (input) => {
      const email = requireEmail(input.email)
      const record = await repos.userAccounts.findByEmail(db, email)
      if (!record || !(await verifyPassword(input.password, record.passwordHash))) {
        throw new AppError('INVALID_CREDENTIALS', 'invalid email or password')
      }

      const user = await repos.users.findById(db, record.account.userId)
      if (!user) {
        throw new AppError('INVALID_CREDENTIALS', 'invalid email or password')
      }

      const token = await signSession(
        { kind: 'user', accountId: record.account.id, userId: user.id },
        jwtConfig.secret,
        jwtConfig.expiresIn,
      )

      return { token, accountKind: 'user', user }
    },

    registerArtistAccount: async (input) => {
      const email = requireEmail(input.email)
      requirePassword(input.password)

      const existing = await repos.artistAccounts.findByEmail(db, email)
      if (existing) {
        throw new AppError('EMAIL_TAKEN', 'email is already registered')
      }

      const artist = createArtist({ name: input.name })
      const account = createArtistAccount({ email, artistId: artist.id })
      const passwordHash = await hashPassword(input.password)

      await db.transaction(async (tx) => {
        await repos.artists.save(tx, artist)
        await repos.artistAccounts.save(tx, account, passwordHash)
      })

      const token = await signSession(
        { kind: 'artist', accountId: account.id, artistId: artist.id },
        jwtConfig.secret,
        jwtConfig.expiresIn,
      )

      return { token, accountKind: 'artist', artist }
    },

    loginArtistAccount: async (input) => {
      const email = requireEmail(input.email)
      const record = await repos.artistAccounts.findByEmail(db, email)
      if (!record || !(await verifyPassword(input.password, record.passwordHash))) {
        throw new AppError('INVALID_CREDENTIALS', 'invalid email or password')
      }

      const artist = await repos.artists.findById(db, record.account.artistId)
      if (!artist) {
        throw new AppError('INVALID_CREDENTIALS', 'invalid email or password')
      }

      const token = await signSession(
        { kind: 'artist', accountId: record.account.id, artistId: artist.id },
        jwtConfig.secret,
        jwtConfig.expiresIn,
      )

      return { token, accountKind: 'artist', artist }
    },
  }
}
