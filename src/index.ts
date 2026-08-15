import { serve } from '@hono/node-server'
import { createApp } from './app.js'
import { parsePort } from './config/env.js'

const app = createApp()
const port = parsePort(process.env)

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
