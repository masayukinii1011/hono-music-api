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
import type { Db, DbExecutor } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { requireFound } from './require-found.js'
import type { AlbumService } from './types.js'

export function createAlbumService(db: Db, repos: Repositories): AlbumService {
  return {
    getById: (id) => repos.albums.findById(db, id),

    list: () => repos.albums.list(db),

    create: async (input) => {
      const album = createAlbum(input)
      await db.transaction(async (tx) => {
        await assertAlbumReferences(tx, repos, album.artistIds, album.tracks.map((t) => t.trackId))
        await repos.albums.save(tx, album)
      })
      return album
    },

    update: async (id, input) => {
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      const artistIds = input.artistIds ?? current.artistIds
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

    delete: async (id) => {
      requireFound(await repos.albums.findById(db, id), 'Album')
      await db.transaction(async (tx) => {
        await repos.albums.delete(tx, id)
      })
    },

    addTrack: async (id, trackId) => {
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      requireFound(await repos.tracks.findById(db, trackId), 'Track')
      const album = addAlbumTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    removeTrack: async (id, trackId) => {
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      const album = removeAlbumTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    moveTrack: async (id, trackId, position) => {
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
      const album = moveAlbumTrack(current, trackId, position)
      await db.transaction(async (tx) => {
        await repos.albums.save(tx, album)
      })
      return album
    },

    replaceTracks: async (id, trackIds) => {
      const current = requireFound(await repos.albums.findById(db, id), 'Album')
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
