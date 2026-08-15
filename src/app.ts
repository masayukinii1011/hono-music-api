import { Hono } from 'hono'
import { createSchema, createYoga } from 'graphql-yoga'
import { resolvers } from './controllers/resolvers.js'
import type { GraphQLContext } from './graphql/context.js'
import { typeDefs } from './graphql/type-defs.js'
import { createSql, type Sql } from './repositories/postgres.js'

export type App = {
  hono: Hono
  sql: Sql | undefined
}

export function createApp(env: NodeJS.ProcessEnv = process.env): App {
  const sql = env.DATABASE_URL ? createSql(env.DATABASE_URL) : undefined

  const yoga = createYoga<GraphQLContext>({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: '/graphql',
    context: (): GraphQLContext => ({
      services: null,
      loaders: null,
    }),
  })

  const hono = new Hono()

  hono.get('/', (c) => {
    return c.json({ name: 'hono-music-api', status: 'ok' })
  })

  hono.all('/graphql', (c) => yoga.fetch(c.req.raw))

  return { hono, sql }
}
