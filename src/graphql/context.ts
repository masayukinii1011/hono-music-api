import type { Session } from '../auth/session.js'
import type { Services } from '../services/types.js'
import type { Loaders } from './loaders.js'

export type GraphQLContext = {
  session: Session | null
  services: Services
  loaders: Loaders
}
