import { AppError } from './errors.js'

export function requireFound<T>(value: T | undefined, label: string): T {
  if (value === undefined) {
    throw new AppError('NOT_FOUND', `${label} not found`)
  }
  return value
}
