import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { verifySessionToken } from '../../src/auth/jwt.js'
import type { ArtistSession, UserSession } from '../../src/auth/session.js'
import { createDb, type Db } from '../../src/db/client.js'
import * as schema from '../../src/db/schema.js'
import type { Artist, User } from '../../src/domain/index.js'
import { createRepositories } from '../../src/repositories/index.js'
import { createServices } from '../../src/services/index.js'
import type { AuthPayload, Services } from '../../src/services/types.js'

export type TestFixtures = {
  services: Services
  db: Db
  close: () => Promise<void>
  env: NodeJS.ProcessEnv
  userA: { session: UserSession; token: string; user: User }
  userB: { session: UserSession; token: string; user: User }
  artistA: { session: ArtistSession; token: string; artist: Artist }
  artistB: { session: ArtistSession; token: string; artist: Artist }
}

async function requireUserSession(token: string, secret: string): Promise<UserSession> {
  const session = await verifySessionToken(token, secret)
  if (!session || session.kind !== 'user') {
    throw new Error('expected user session')
  }
  return session
}

async function requireArtistSession(token: string, secret: string): Promise<ArtistSession> {
  const session = await verifySessionToken(token, secret)
  if (!session || session.kind !== 'artist') {
    throw new Error('expected artist session')
  }
  return session
}

async function userFixture(
  auth: AuthPayload,
  secret: string,
): Promise<{ session: UserSession; token: string; user: User }> {
  if (!auth.user) {
    throw new Error('expected user in auth payload')
  }

  return {
    session: await requireUserSession(auth.token, secret),
    token: auth.token,
    user: auth.user,
  }
}

async function artistFixture(
  auth: AuthPayload,
  secret: string,
): Promise<{ session: ArtistSession; token: string; artist: Artist }> {
  if (!auth.artist) {
    throw new Error('expected artist in auth payload')
  }

  return {
    session: await requireArtistSession(auth.token, secret),
    token: auth.token,
    artist: auth.artist,
  }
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
  const secret = env.JWT_SECRET!
  const suffix = crypto.randomUUID().slice(0, 8)
  const password = 'password123'

  const [userA, userB, artistA, artistB] = await Promise.all([
    userFixture(
      await services.auth.registerUserAccount({
        email: `user-a-${suffix}@example.com`,
        password,
        displayName: 'User A',
      }),
      secret,
    ),
    userFixture(
      await services.auth.registerUserAccount({
        email: `user-b-${suffix}@example.com`,
        password,
        displayName: 'User B',
      }),
      secret,
    ),
    artistFixture(
      await services.auth.registerArtistAccount({
        email: `artist-a-${suffix}@example.com`,
        password,
        name: 'Artist A',
      }),
      secret,
    ),
    artistFixture(
      await services.auth.registerArtistAccount({
        email: `artist-b-${suffix}@example.com`,
        password,
        name: 'Artist B',
      }),
      secret,
    ),
  ])

  return { services, db, close, env, userA, userB, artistA, artistB }
}

export function expectAppError(error: unknown, code: string): void {
  if (!(error instanceof Error) || !('code' in error) || error.code !== code) {
    throw new Error(`expected AppError with code ${code}, got ${String(error)}`)
  }
}
