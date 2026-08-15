import {
  addPlaylistTrack,
  assertTracksExist,
  assertUserExists,
  createPlaylist,
  movePlaylistTrack,
  removePlaylistTrack,
  renamePlaylist,
  replacePlaylistTracks,
} from '../domain/index.js'
import type { PlaylistId, TrackId, UserId } from '../domain/index.js'
import type { Db, DbExecutor } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { requireFound } from './require-found.js'
import type { PlaylistService } from './types.js'

export function createPlaylistService(db: Db, repos: Repositories): PlaylistService {
  return {
    getById: (id) => repos.playlists.findById(db, id),

    list: () => repos.playlists.list(db),

    create: async (input) => {
      const playlist = createPlaylist(input)
      await db.transaction(async (tx) => {
        await assertPlaylistReferences(tx, repos, playlist.ownerUserId, playlist.tracks.map((t) => t.trackId))
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    update: async (id, input) => {
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      const playlist = renamePlaylist(current, input.name)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    delete: async (id) => {
      requireFound(await repos.playlists.findById(db, id), 'Playlist')
      await db.transaction(async (tx) => {
        await repos.playlists.delete(tx, id)
      })
    },

    addTrack: async (id, trackId) => {
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      requireFound(await repos.tracks.findById(db, trackId), 'Track')
      const playlist = addPlaylistTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    removeTrack: async (id, trackId) => {
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      const playlist = removePlaylistTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    moveTrack: async (id, trackId, position) => {
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      const playlist = movePlaylistTrack(current, trackId, position)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    replaceTracks: async (id, trackIds) => {
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      const playlist = replacePlaylistTracks(current, trackIds)
      await db.transaction(async (tx) => {
        await assertPlaylistReferences(tx, repos, playlist.ownerUserId, trackIds)
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },
  }
}

async function assertPlaylistReferences(
  db: DbExecutor,
  repos: Repositories,
  ownerUserId: UserId,
  trackIds: readonly TrackId[],
): Promise<void> {
  const owner = await repos.users.findById(db, ownerUserId)
  assertUserExists(ownerUserId, new Set(owner ? [owner.id] : []))
  const tracks = await repos.tracks.findByIds(db, trackIds)
  assertTracksExist(trackIds, new Set(tracks.map((track) => track.id)))
}
