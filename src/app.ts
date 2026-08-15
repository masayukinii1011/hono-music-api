import { Hono } from 'hono'
import { createSchema, createYoga } from 'graphql-yoga'
import { resolvers } from './controllers/resolvers.js'
import { createDb, type Db } from './db/client.js'
import type { GraphQLContext } from './graphql/context.js'
import { createLoaders } from './graphql/loaders.js'
import { typeDefs } from './graphql/type-defs.js'
import { createRepositories } from './repositories/index.js'
import { createServices } from './services/index.js'

export type App = {
  hono: Hono
  db: Db
}

function requireDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL is required')
  }
  return url
}

export function createApp(env: NodeJS.ProcessEnv = process.env): App {
  const db = createDb(requireDatabaseUrl(env))
  const repos = createRepositories()
  const services = createServices(db, repos)

  const yoga = createYoga<GraphQLContext>({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: '/graphql',
    context: (): GraphQLContext => ({
      services,
      loaders: createLoaders(db, repos),
    }),
  })

  const hono = new Hono()

  hono.get('/', (c) => {
    return c.json({ name: 'hono-music-api', status: 'ok' })
  })

  hono.all('/graphql', (c) => yoga.fetch(c.req.raw))

  return { hono, db }
}
