import type { UserId } from './ids.js'
import { createUserId } from './ids.js'
import { nowOr, requireNonEmpty } from './text.js'

export type User = {
  readonly id: UserId
  readonly displayName: string
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type UserProps = {
  id: UserId
  displayName: string
  createdAt: Date
  updatedAt: Date
}

export function userFrom(props: UserProps): User {
  return {
    id: props.id,
    displayName: requireNonEmpty(props.displayName, 'EMPTY_NAME', 'displayName must not be empty'),
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createUser(input: { displayName: string }, now?: Date): User {
  const at = nowOr(now)
  return userFrom({
    id: createUserId(),
    displayName: input.displayName,
    createdAt: at,
    updatedAt: at,
  })
}

export function renameUser(user: User, displayName: string, now?: Date): User {
  return userFrom({
    ...user,
    displayName,
    updatedAt: nowOr(now),
  })
}
