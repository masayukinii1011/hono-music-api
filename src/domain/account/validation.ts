import { DomainError } from '../errors.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const minPasswordLength = 8

export function requireEmail(email: string): string {
  const normalized = email.trim().toLowerCase()
  if (!emailPattern.test(normalized)) {
    throw new DomainError('INVALID_EMAIL', 'email must be a valid address')
  }
  return normalized
}

export function requirePassword(password: string): string {
  if (password.length < minPasswordLength) {
    throw new DomainError(
      'WEAK_PASSWORD',
      `password must be at least ${minPasswordLength} characters`,
    )
  }
  return password
}
