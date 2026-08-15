import { DomainError, type DomainErrorCode } from './errors.js'

export function requireNonEmpty(
  value: string,
  code: DomainErrorCode,
  message: string,
): string {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    throw new DomainError(code, message)
  }
  return trimmed
}

export function nowOr(now: Date | undefined): Date {
  return now ?? new Date()
}
