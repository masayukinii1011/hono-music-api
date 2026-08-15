import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { verifySessionToken } from '../../src/auth/jwt.js'
import type { ArtistSession, Session, UserSession } from '../../src/auth/session.js'
import { createDb, type Db } from '../../src/db/client.js'
import * as schema from '../../src/db/schema.js'
import type { Artist, User } from '../../src/domain/index.js'
import { createRepositories } from '../../src/repositories/index.js'
import { createServices } from '../../src/services/index.js'
import type { Services } from '../../src/services/types.js'

export type AccountFixture<TSession extends Session> = {
  session: TSession
  token: string
}

export type UserFixture = AccountFixture<UserSession> & { user: User }
export type ArtistFixture = AccountFixture<ArtistSession> & { artist: Artist }

export type TestFixtures = {
  services: Services
  db: Db
  close: () => Promise<void>
  env: NodeJS.ProcessEnv
  userA: UserFixture
  userB: UserFixture
  artistA: ArtistFixture
  artistB: ArtistFixture
}

export async function migrateTestDatabase(url: string): Promise<void> {
  const client = postgres(url, { max: 1 })
  const db = drizzle({ client, schema })

  await migrate(db, { migrationsFolder: './drizzle' })
  await client.end({ timeout: 5 })
}

export async function createTestFixtures(): Promise<TestFixtures> {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL is required for tests')
  }

  const env: NodeJS.ProcessEnv = {
    DATABASE_URL: url,
    JWT_SECRET: process.env.JWT_SECRET ?? 'test-secret-minimum-32-characters-long',
    JWT_EXPIRES_IN: '1h',
    NODE_ENV: 'test',
  }

  await migrateTestDatabase(url)

  const { db, close } = createDb(url)
  const repos = createRepositories()
  const services = createServices(db, repos, env)

  const suffix = crypto.randomUUID().slice(0, 8)
  const password = 'password123'

  const userAAuth = await services.auth.registerUserAccount({
    email: `user-a-${suffix}@example.com`,
    password,
    displayName: 'User A',
  })
  const userBAuth = await services.auth.registerUserAccount({
    email: `user-b-${suffix}@example.com`,
    password,
    displayName: 'User B',
  })
  const artistAAuth = await services.auth.registerArtistAccount({
    email: `artist-a-${suffix}@example.com`,
    password,
    name: 'Artist A',
  })
  const artistBAuth = await services.auth.registerArtistAccount({
    email: `artist-b-${suffix}@example.com`,
    password,
    name: 'Artist B',
  })

  const userASession = await verifySessionToken(userAAuth.token, env.JWT_SECRET!)
  const userBSession = await verifySessionToken(userBAuth.token, env.JWT_SECRET!)
  const artistASession = await verifySessionToken(artistAAuth.token, env.JWT_SECRET!)
  const artistBSession = await verifySessionToken(artistBAuth.token, env.JWT_SECRET!)

  if (
    !userASession ||
    userASession.kind !== 'user' ||
    !userAAuth.user ||
    !userBSession ||
    userBSession.kind !== 'user' ||
    !userBAuth.user ||
    !artistASession ||
    artistASession.kind !== 'artist' ||
    !artistAAuth.artist ||
    !artistBSession ||
    artistBSession.kind !== 'artist' ||
    !artistBAuth.artist
  ) {
    throw new Error('failed to create test fixtures')
  }

  return {
    services,
    db,
    close,
    env,
    userA: {
      session: userASession,
      token: userAAuth.token,
      user: userAAuth.user,
    },
    userB: {
      session: userBSession,
      token: userBAuth.token,
      user: userBAuth.user,
    },
    artistA: {
      session: artistASession,
      token: artistAAuth.token,
      artist: artistAAuth.artist,
    },
    artistB: {
      session: artistBSession,
      token: artistBAuth.token,
      artist: artistBAuth.artist,
    },
  }
}

export function expectAppError(error: unknown, code: string): void {
  if (!(error instanceof Error) || !('code' in error) || error.code !== code) {
    throw new Error(`expected AppError with code ${code}, got ${String(error)}`)
  }
}
