import type { Services } from '../services/types.js'

export type Loaders = {
  // リクエストスコープの DataLoader は次の実装で追加する
}

export type GraphQLContext = {
  services: Services | null
  loaders: Loaders | null
}
