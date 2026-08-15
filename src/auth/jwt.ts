import { SignJWT, jwtVerify } from 'jose'
import {
  asArtistAccountId,
  asArtistId,
  asUserAccountId,
  asUserId,
} from '../domain/index.js'
import type { ArtistSession, Session, UserSession } from './session.js'

type JwtPayload = {
  kind: 'user' | 'artist'
  accountId: string
  userId?: string
  artistId?: string
}

function secretKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret)
}

export async function signSession(
  session: Session,
  secret: string,
  expiresIn: string,
): Promise<string> {
  const payload: JwtPayload =
    session.kind === 'user'
      ? {
          kind: 'user',
          accountId: session.accountId,
          userId: session.userId,
        }
      : {
          kind: 'artist',
          accountId: session.accountId,
          artistId: session.artistId,
        }

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey(secret))
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret))
    const data = payload as JwtPayload

    if (data.kind === 'user' && data.accountId && data.userId) {
      const session: UserSession = {
        kind: 'user',
        accountId: asUserAccountId(data.accountId),
        userId: asUserId(data.userId),
      }
      return session
    }

    if (data.kind === 'artist' && data.accountId && data.artistId) {
      const session: ArtistSession = {
        kind: 'artist',
        accountId: asArtistAccountId(data.accountId),
        artistId: asArtistId(data.artistId),
      }
      return session
    }

    return null
  } catch {
    return null
  }
}

export function parseBearerToken(authorizationHeader: string | null): string | null {
  if (!authorizationHeader) {
    return null
  }
  const [scheme, token] = authorizationHeader.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null
  }
  return token
}

export function requireJwtSecret(env: NodeJS.ProcessEnv): string {
  const secret = env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is required')
  }

  if (env.NODE_ENV === 'production') {
    if (secret === 'change-me-in-production') {
      throw new Error('JWT_SECRET must be changed in production')
    }
    if (secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production')
    }
  }

  return secret
}

export function jwtExpiresIn(env: NodeJS.ProcessEnv): string {
  return env.JWT_EXPIRES_IN ?? '7d'
}
