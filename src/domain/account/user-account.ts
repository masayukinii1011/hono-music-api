import type { UserId } from '../ids.js'
import { nowOr } from '../text.js'
import { createUserAccountId, type UserAccountId } from './ids.js'
import { requireEmail } from './validation.js'

export type UserAccount = {
  readonly id: UserAccountId
  readonly email: string
  readonly userId: UserId
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type UserAccountProps = {
  id: UserAccountId
  email: string
  userId: UserId
  createdAt: Date
  updatedAt: Date
}

export function userAccountFrom(props: UserAccountProps): UserAccount {
  return {
    id: props.id,
    email: requireEmail(props.email),
    userId: props.userId,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  }
}

export function createUserAccount(input: { email: string; userId: UserId }, now?: Date): UserAccount {
  const at = nowOr(now)
  return userAccountFrom({
    id: createUserAccountId(),
    email: input.email,
    userId: input.userId,
    createdAt: at,
    updatedAt: at,
  })
}
