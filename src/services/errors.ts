import { GraphQLError } from 'graphql'
import { DomainError } from '../domain/errors.js'

export class AppError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}

export function toGraphQLError(error: unknown): GraphQLError {
  if (error instanceof GraphQLError) {
    return error
  }
  if (error instanceof DomainError || error instanceof AppError) {
    return new GraphQLError(error.message, {
      extensions: { code: error.code },
    })
  }
  return new GraphQLError('Internal error', {
    extensions: { code: 'INTERNAL' },
  })
}
