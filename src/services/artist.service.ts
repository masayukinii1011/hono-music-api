import {
  assertArtistDeletable,
  createArtist,
  renameArtist,
} from '../domain/index.js'
import type { ArtistId } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { rethrowForeignKeyViolation } from './postgres-errors.js'
import { requireFound } from './require-found.js'
import type { ArtistService } from './types.js'

export function createArtistService(db: Db, repos: Repositories): ArtistService {
  return {
    getById: (id) => repos.artists.findById(db, id),

    list: () => repos.artists.list(db),

    create: async (input) => {
      const artist = createArtist(input)
      await db.transaction(async (tx) => {
        await repos.artists.save(tx, artist)
      })
      return artist
    },

    update: async (id, input) => {
      const current = requireFound(await repos.artists.findById(db, id), 'Artist')
      const artist = renameArtist(current, input.name)
      await db.transaction(async (tx) => {
        await repos.artists.save(tx, artist)
      })
      return artist
    },

    delete: async (id) => {
      requireFound(await repos.artists.findById(db, id), 'Artist')
      const trackCount = await repos.artists.countTracks(db, id)
      const albumCount = await repos.artists.countAlbums(db, id)
      assertArtistDeletable({ trackCount, albumCount })
      try {
        await db.transaction(async (tx) => {
          await repos.artists.delete(tx, id)
        })
      } catch (error) {
        rethrowForeignKeyViolation(
          error,
          'ARTIST_REFERENCED',
          'remove the artist from tracks and albums before deleting',
        )
      }
    },
  }
}
