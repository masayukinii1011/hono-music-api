import DataLoader from 'dataloader'
import type { Artist, ArtistId, Track, TrackId, User, UserId } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'

export type Loaders = {
  artist: DataLoader<ArtistId, Artist | undefined>
  track: DataLoader<TrackId, Track | undefined>
  user: DataLoader<UserId, User | undefined>
}

export function createLoaders(db: Db, repos: Repositories): Loaders {
  return {
    artist: new DataLoader(async (ids) => {
      const artists = await repos.artists.findByIds(db, ids)
      const byId = new Map(artists.map((artist) => [artist.id, artist]))
      return ids.map((id) => byId.get(id))
    }),
    track: new DataLoader(async (ids) => {
      const tracks = await repos.tracks.findByIds(db, ids)
      const byId = new Map(tracks.map((track) => [track.id, track]))
      return ids.map((id) => byId.get(id))
    }),
    user: new DataLoader(async (ids) => {
      const users = await repos.users.findByIds(db, ids)
      const byId = new Map(users.map((user) => [user.id, user]))
      return ids.map((id) => byId.get(id))
    }),
  }
}
