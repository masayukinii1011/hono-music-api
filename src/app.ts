import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { useValidationRule } from '@envelop/core'
import { sql } from 'drizzle-orm'
import depthLimit from 'graphql-depth-limit'
import { NoSchemaIntrospectionCustomRule } from 'graphql'
import { createSchema, createYoga } from 'graphql-yoga'
import { parseBearerToken, requireJwtSecret, verifySessionToken } from './auth/jwt.js'
import {
  isProduction,
  parseCorsOrigins,
  parseGraphqlMaxDepth,
  requireDatabaseUrl,
} from './config/env.js'
import { resolvers } from './controllers/resolvers.js'
import { createDb } from './db/client.js'
import type { GraphQLContext } from './graphql/context.js'
import { createLoaders } from './graphql/loaders.js'
import { typeDefs } from './graphql/type-defs.js'
import { assertGraphqlRateLimit } from './middleware/graphql-rate-limit.js'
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
  const production = isProduction(env)

  const maxDepth = parseGraphqlMaxDepth(env)
  const validationPlugins = [useValidationRule(depthLimit(maxDepth))]
  if (production) {
    validationPlugins.push(useValidationRule(NoSchemaIntrospectionCustomRule))
  }

  const yoga = createYoga<GraphQLContext>({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: '/graphql',
    graphiql: !production,
    landingPage: !production,
    plugins: validationPlugins,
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

  hono.use('*', secureHeaders())

  const corsOrigins = parseCorsOrigins(env)
  if (corsOrigins) {
    hono.use(
      '*',
      cors({
        origin: corsOrigins,
        allowMethods: ['GET', 'POST', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization'],
      }),
    )
  }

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

  hono.post('/graphql', async (c) => {
    const body = await c.req.text()
    const rateLimited = assertGraphqlRateLimit(c, body)
    if (rateLimited) {
      return rateLimited
    }

    const request = new Request(c.req.url, {
      method: c.req.method,
      headers: c.req.raw.headers,
      body,
    })

    return yoga.fetch(request)
  })

  hono.get('/graphql', (c) => yoga.fetch(c.req.raw))

  return { hono, close }
}
