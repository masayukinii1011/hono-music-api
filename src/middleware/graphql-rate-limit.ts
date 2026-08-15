import type { Context } from 'hono'

const AUTH_OPERATIONS = new Set([
  'loginUserAccount',
  'loginArtistAccount',
  'registerUserAccount',
  'registerArtistAccount',
])

type RateLimitBucket = {
  timestamps: number[]
}

const buckets = new Map<string, RateLimitBucket>()

function getClientIp(c: Context): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    c.req.header('x-real-ip') ??
    'unknown'
  )
}

function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  const bucket = buckets.get(key) ?? { timestamps: [] }
  bucket.timestamps = bucket.timestamps.filter((timestamp) => now - timestamp < windowMs)

  if (bucket.timestamps.length >= max) {
    buckets.set(key, bucket)
    return true
  }

  bucket.timestamps.push(now)
  buckets.set(key, bucket)
  return false
}

function isAuthOperation(body: string): boolean {
  try {
    const parsed = JSON.parse(body) as { operationName?: string; query?: string }

    if (parsed.operationName && AUTH_OPERATIONS.has(parsed.operationName)) {
      return true
    }

    if (parsed.query) {
      for (const operation of AUTH_OPERATIONS) {
        if (parsed.query.includes(operation)) {
          return true
        }
      }
    }
  } catch {
    // ignore invalid JSON; Yoga will return a GraphQL error
  }

  return false
}

export function assertGraphqlRateLimit(c: Context, body: string): Response | null {
  const authOperation = isAuthOperation(body)
  const ip = getClientIp(c)
  const key = `${ip}:${authOperation ? 'auth' : 'default'}`
  const max = authOperation ? 10 : 120
  const windowMs = 60_000

  if (isRateLimited(key, max, windowMs)) {
    return c.json({ error: 'Too many requests' }, 429)
  }

  return null
}
