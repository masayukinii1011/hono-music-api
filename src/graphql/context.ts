import type { Services } from '../services/types.js'
import type { Loaders } from './loaders.js'

export type GraphQLContext = {
  services: Services
  loaders: Loaders
}
