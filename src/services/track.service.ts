import {
  assertArtistsExist,
  assertTrackDeletable,
  createTrack,
  updateTrack,
} from '../domain/index.js'
import type { ArtistId, TrackId } from '../domain/index.js'
import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { rethrowForeignKeyViolation } from './postgres-errors.js'
import { requireFound } from './require-found.js'
import type { TrackService } from './types.js'

export function createTrackService(db: Db, repos: Repositories): TrackService {
  return {
    getById: (id) => repos.tracks.findById(db, id),

    list: () => repos.tracks.list(db),

    create: async (input) => {
      const track = createTrack(input)
      await db.transaction(async (tx) => {
        const artists = await repos.artists.findByIds(tx, input.artistIds)
        assertArtistsExist(input.artistIds, new Set(artists.map((artist) => artist.id)))
        await repos.tracks.save(tx, track)
      })
      return track
    },

    update: async (id, input) => {
      const current = requireFound(await repos.tracks.findById(db, id), 'Track')
      const artistIds = input.artistIds ?? current.artistIds
      const track = updateTrack(current, {
        title: input.title,
        durationMs: input.durationMs,
        artistIds,
      })
      await db.transaction(async (tx) => {
        const artists = await repos.artists.findByIds(tx, artistIds)
        assertArtistsExist(artistIds, new Set(artists.map((artist) => artist.id)))
        await repos.tracks.save(tx, track)
      })
      return track
    },

    delete: async (id) => {
      requireFound(await repos.tracks.findById(db, id), 'Track')
      const albumCount = await repos.tracks.countAlbums(db, id)
      const playlistCount = await repos.tracks.countPlaylists(db, id)
      assertTrackDeletable({ albumCount, playlistCount })
      try {
        await db.transaction(async (tx) => {
          await repos.tracks.delete(tx, id)
        })
      } catch (error) {
        rethrowForeignKeyViolation(
          error,
          'TRACK_REFERENCED',
          'remove the track from albums and playlists before deleting',
        )
      }
    },
  }
}
