import { Hono } from 'hono'
import { sql } from 'drizzle-orm'
import { createSchema, createYoga } from 'graphql-yoga'
import { parseBearerToken, requireJwtSecret, verifySessionToken } from './auth/jwt.js'
import { requireDatabaseUrl } from './config/env.js'
import { resolvers } from './controllers/resolvers.js'
import { createDb } from './db/client.js'
import type { GraphQLContext } from './graphql/context.js'
import { createLoaders } from './graphql/loaders.js'
import { typeDefs } from './graphql/type-defs.js'
import { createRepositories } from './repositories/index.js'
import { createServices } from './services/index.js'

export type App = {
  hono: Hono
  close: () => Promise<void>
}

export function createApp(env: NodeJS.ProcessEnv = process.env): App {
  const { db, close } = createDb(requireDatabaseUrl(env))
  const repos = createRepositories()
  const services = createServices(db, repos, env)
  const jwtSecret = requireJwtSecret(env)

  const yoga = createYoga<GraphQLContext>({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: '/graphql',
    context: async ({ request }) => {
      const token = parseBearerToken(request.headers.get('authorization'))
      const session = token ? await verifySessionToken(token, jwtSecret) : null

      return {
        session,
        services,
        loaders: createLoaders(db, repos),
      }
    },
  })

  const hono = new Hono()

  hono.get('/', (c) => {
    return c.json({ name: 'hono-music-api', status: 'ok' })
  })

  hono.get('/health/live', (c) => {
    return c.json({ status: 'ok' })
  })

  hono.get('/health/ready', async (c) => {
    try {
      await db.execute(sql`SELECT 1`)
      return c.json({ status: 'ok' })
    } catch {
      return c.json({ status: 'unavailable' }, 503)
    }
  })

  hono.all('/graphql', (c) => yoga.fetch(c.req.raw))

  return { hono, close }
}
