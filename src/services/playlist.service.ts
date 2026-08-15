import {
  assertAuthenticated,
  assertOwnsPlaylist,
  assertUserAccount,
} from '../auth/policies.js'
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
    getById: async (session, id) => {
      assertAuthenticated(session)
      return repos.playlists.findById(db, id)
    },

    list: async (session) => {
      assertAuthenticated(session)
      return repos.playlists.list(db)
    },

    create: async (session, input) => {
      assertUserAccount(session)
      const playlist = createPlaylist({
        name: input.name,
        ownerUserId: session.userId,
        trackIds: input.trackIds,
      })
      await db.transaction(async (tx) => {
        await assertPlaylistReferences(
          tx,
          repos,
          playlist.ownerUserId,
          playlist.tracks.map((t) => t.trackId),
        )
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    update: async (session, id, input) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
      const playlist = renamePlaylist(current, input.name)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    delete: async (session, id) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
      await db.transaction(async (tx) => {
        await repos.playlists.delete(tx, id)
      })
    },

    addTrack: async (session, id, trackId) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
      requireFound(await repos.tracks.findById(db, trackId), 'Track')
      const playlist = addPlaylistTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    removeTrack: async (session, id, trackId) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
      const playlist = removePlaylistTrack(current, trackId)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    moveTrack: async (session, id, trackId, position) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
      const playlist = movePlaylistTrack(current, trackId, position)
      await db.transaction(async (tx) => {
        await repos.playlists.save(tx, playlist)
      })
      return playlist
    },

    replaceTracks: async (session, id, trackIds) => {
      assertUserAccount(session)
      const current = requireFound(await repos.playlists.findById(db, id), 'Playlist')
      assertOwnsPlaylist(session, current.ownerUserId)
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
