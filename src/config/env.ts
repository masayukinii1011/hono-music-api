export function requireDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL is required')
  }
  return url
}

export function parsePort(env: NodeJS.ProcessEnv): number {
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('PORT must be a valid port number')
  }
  return port
}

export function isProduction(env: NodeJS.ProcessEnv): boolean {
  return env.NODE_ENV === 'production'
}

export function parseCorsOrigins(env: NodeJS.ProcessEnv): string[] | null {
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

export function parseGraphqlMaxDepth(env: NodeJS.ProcessEnv): number {
  const depth = Number(env.GRAPHQL_MAX_DEPTH ?? 10)
  if (!Number.isInteger(depth) || depth <= 0) {
    throw new Error('GRAPHQL_MAX_DEPTH must be a positive integer')
  }
  return depth
}
