import {
  assertArtistAccount,
  assertAuthenticated,
  assertOwnsArtist,
} from '../auth/policies.js'
import {
  assertArtistDeletable,
  renameArtist,
} from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { rethrowForeignKeyViolation } from './postgres-errors.js'
import { requireFound } from './require-found.js'
import type { ArtistService } from './types.js'

export function createArtistService(db: Db, repos: Repositories): ArtistService {
  return {
    getById: async (session, id) => {
      assertAuthenticated(session)
      return repos.artists.findById(db, id)
    },

    list: async (session) => {
      assertAuthenticated(session)
      return repos.artists.list(db)
    },

    getMe: async (session) => {
      assertArtistAccount(session)
      return requireFound(await repos.artists.findById(db, session.artistId), 'Artist')
    },

    update: async (session, id, input) => {
      assertArtistAccount(session)
      assertOwnsArtist(session, id)
      const current = requireFound(await repos.artists.findById(db, id), 'Artist')
      const artist = renameArtist(current, input.name)
      await db.transaction(async (tx) => {
        await repos.artists.save(tx, artist)
      })
      return artist
    },

    delete: async (session, id) => {
      assertArtistAccount(session)
      assertOwnsArtist(session, id)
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
