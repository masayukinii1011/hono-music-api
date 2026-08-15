import { serve } from '@hono/node-server'
import { createApp } from './app.js'

const { hono } = createApp()

serve({
  fetch: hono.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
  console.log(`GraphQL endpoint: http://localhost:${info.port}/graphql`)
})
