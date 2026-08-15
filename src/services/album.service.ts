import {
  assertArtistAccount,
  assertAuthenticated,
  assertCanEditArtistIds,
} from '../auth/policies.js'
import {
  addAlbumTrack,
  assertArtistsExist,
  assertTracksExist,
  createAlbum,
  moveAlbumTrack,
  removeAlbumTrack,
  replaceAlbumTracks,
  updateAlbum,
} from '../domain/index.js'
import type { AlbumId, ArtistId, TrackId } from '../domain/index.js'
import type { Session } from '../auth/session.js'
import type { Db, DbExecutor } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { requireFound } from './require-found.js'
import type { AlbumService } from './types.js'

export function createAlbumService(db: Db, repos: Repositories): AlbumService {
  return {
    getById: async (session, id) => {
      assertAuthenticated(session)
      return repos.albums.findById(db, id)
    },

    list: async (session) => {
      assertAuthenticated(session)
      return repos.albums.list(db)
    },

    create: async (session, input) => {
      assertArtistAccount(session)
      assertCanEditArtistIds(session, input.artistIds)
      const album = createAlbum(input)
      await db.transaction(async (tx) => {
        await assertAlbumReferences(tx, repos, album.artistIds, album.tracks.map((t) => t.trackId))
        await repos.albums.save(tx, album)
      })
      return album
    },

    update: async (session, id, input) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      const artistIds = input.artistIds ?? current.artistIds
      assertCanEditArtistIds(session, artistIds)
      const album = updateAlbum(current, {
        title: input.title,
        releasedOn: input.releasedOn,
        artistIds,
      })
      await db.transaction(async (tx) => {
        await assertAlbumReferences(tx, repos, album.artistIds, album.tracks.map((t) => t.trackId))
        await repos.albums.save(tx, album)
      })
      return album
    },

    delete: async (session, id) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      await db.transaction(async (tx) => {
        await repos.albums.delete(tx, id)
      })
    },

    addTrack: async (session, id, trackId) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      requireFound(await repos.tracks.findById(db, trackId), 'Track')
      const album = addAlbumTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    removeTrack: async (session, id, trackId) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      const album = removeAlbumTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    moveTrack: async (session, id, trackId, position) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      const album = moveAlbumTrack(current, trackId, position)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    replaceTracks: async (session, id, trackIds) => {
      assertArtistAccount(session)
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      assertCanEditArtistIds(session, current.artistIds)
      const album = replaceAlbumTracks(current, trackIds)
      await db.transaction(async (tx) => {
        await assertAlbumReferences(tx, repos, album.artistIds, trackIds)
        await repos.albums.save(tx, album)
      })
      return album
    },
  }
}

async function assertAlbumReferences(
  db: DbExecutor,
  repos: Repositories,
  artistIds: readonly ArtistId[],
  trackIds: readonly TrackId[],
): Promise<void> {
  const artists = await repos.artists.findByIds(db, artistIds)
  assertArtistsExist(artistIds, new Set(artists.map((artist) => artist.id)))
  const tracks = await repos.tracks.findByIds(db, trackIds)
  assertTracksExist(trackIds, new Set(tracks.map((track) => track.id)))
}
