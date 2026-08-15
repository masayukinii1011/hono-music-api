import { serve } from '@hono/node-server'
import { useValidationRule } from '@envelop/core'
import { sql } from 'drizzle-orm'
import { GraphQLError, NoSchemaIntrospectionCustomRule, type ValidationRule } from 'graphql'
import { createSchema, createYoga } from 'graphql-yoga'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { parseBearerToken, requireJwtSecret, verifySessionToken } from './auth/jwt.js'
import { resolvers } from './controllers/resolvers.js'
import { createDb } from './db/client.js'
import type { GraphQLContext } from './graphql/context.js'
import { createLoaders } from './graphql/loaders.js'
import { typeDefs } from './graphql/type-defs.js'
import { createRepositories } from './repositories/index.js'
import { createServices } from './services/index.js'

const MAX_GRAPHQL_DEPTH = 10

export type App = {
  hono: Hono
  close: () => Promise<void>
}

function requireDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL is required')
  }
  return url
}

function parsePort(env: NodeJS.ProcessEnv): number {
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('PORT must be a valid port number')
  }
  return port
}

function isProduction(env: NodeJS.ProcessEnv): boolean {
  return env.NODE_ENV === 'production'
}

function parseCorsOrigins(env: NodeJS.ProcessEnv): string[] | null {
  const raw = env.CORS_ORIGINS
  if (!raw?.trim()) {
    return null
  }

  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  if (origins.includes('*')) {
    throw new Error('CORS_ORIGINS must not include *')
  }

  return origins
}

function createDepthLimitRule(maxDepth = MAX_GRAPHQL_DEPTH): ValidationRule {
  return (context) => ({
    Field(_node, _key, _parent, path) {
      const depth = path.filter((segment) => typeof segment === 'string').length
      if (depth > maxDepth) {
        context.reportError(
          new GraphQLError(`Query exceeds maximum depth of ${maxDepth}`),
        )
      }
    },
  })
}

export function createApp(env: NodeJS.ProcessEnv = process.env): App {
  const { db, close } = createDb(requireDatabaseUrl(env))
  const repos = createRepositories()
  const services = createServices(db, repos, env)
  const jwtSecret = requireJwtSecret(env)
  const production = isProduction(env)

  const validationPlugins = [useValidationRule(createDepthLimitRule())]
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

export function startServer(env: NodeJS.ProcessEnv = process.env): App {
  const app = createApp(env)
  const port = parsePort(env)

  const server = serve(
    {
      fetch: app.hono.fetch,
      port,
    },
    (info) => {
      console.log(`Server is running on http://localhost:${info.port}`)
      console.log(`GraphQL endpoint: http://localhost:${info.port}/graphql`)
    },
  )

  async function shutdown(signal: string): Promise<void> {
    console.log(`${signal} received, shutting down...`)
    server.close()
    await app.close()
    process.exit(0)
  }

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM')
  })

  process.on('SIGINT', () => {
    void shutdown('SIGINT')
  })

  return app
}
