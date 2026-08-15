import { DomainError } from '../domain/errors.js'

type PostgresError = {
  code?: string
}

export function rethrowForeignKeyViolation(error: unknown, code: DomainError['code'], message: string): never {
  if (isPostgresError(error) && error.code === '23503') {
    throw new DomainError(code, message)
  }
  throw error
}

function isPostgresError(error: unknown): error is PostgresError {
  return typeof error === 'object' && error !== null && 'code' in error
}
