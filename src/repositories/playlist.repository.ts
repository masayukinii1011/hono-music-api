import { eq, inArray } from 'drizzle-orm'
import {
  playlistFrom,
  type Playlist,
  type PlaylistId,
  type TrackId,
  type UserId,
} from '../domain/index.js'
import { playlistTracks, playlists } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { PlaylistRepository } from './types.js'

export const playlistRepository: PlaylistRepository = {
  async findById(db, id) {
    const rows = await loadPlaylists(db, [id])
    return rows[0]
  },

  async findByIds(db, ids) {
    return loadPlaylists(db, ids)
  },

  async list(db) {
    const rows = await db.select({ id: playlists.id }).from(playlists).orderBy(playlists.name)
    return loadPlaylists(
      db,
      rows.map((row) => row.id as PlaylistId),
    )
  },

  async listByOwner(db, ownerUserId) {
    const rows = await db
      .select({ id: playlists.id })
      .from(playlists)
      .where(eq(playlists.ownerUserId, ownerUserId))
      .orderBy(playlists.name)
    return loadPlaylists(
      db,
      rows.map((row) => row.id as PlaylistId),
    )
  },

  async save(db, playlist) {
    await db
      .insert(playlists)
      .values({
        id: playlist.id,
        ownerUserId: playlist.ownerUserId,
        name: playlist.name,
        createdAt: playlist.createdAt,
        updatedAt: playlist.updatedAt,
      })
      .onConflictDoUpdate({
        target: playlists.id,
        set: {
          name: playlist.name,
          updatedAt: playlist.updatedAt,
        },
      })

    await db.delete(playlistTracks).where(eq(playlistTracks.playlistId, playlist.id))
    if (playlist.tracks.length > 0) {
      await db.insert(playlistTracks).values(
        playlist.tracks.map((item) => ({
          playlistId: playlist.id,
          trackId: item.trackId,
          position: item.position,
        })),
      )
    }
  },

  async delete(db, id) {
    await db.delete(playlists).where(eq(playlists.id, id))
  },
}

async function loadPlaylists(
  db: DbExecutor,
  ids: readonly PlaylistId[],
): Promise<Playlist[]> {
  if (ids.length === 0) {
    return []
  }

  const playlistRows = await db.select().from(playlists).where(inArray(playlists.id, ids))
  const trackRows = await db
    .select()
    .from(playlistTracks)
    .where(inArray(playlistTracks.playlistId, ids))
    .orderBy(playlistTracks.position)

  const tracksByPlaylist = new Map<PlaylistId, { trackId: TrackId; position: number }[]>()
  for (const row of trackRows) {
    const playlistId = row.playlistId as PlaylistId
    const list = tracksByPlaylist.get(playlistId) ?? []
    list.push({ trackId: row.trackId as TrackId, position: row.position })
    tracksByPlaylist.set(playlistId, list)
  }

  const byId = new Map(
    playlistRows.map((row) => [
      row.id,
      playlistFrom({
        id: row.id as PlaylistId,
        name: row.name,
        ownerUserId: row.ownerUserId as UserId,
        tracks: tracksByPlaylist.get(row.id as PlaylistId) ?? [],
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }),
    ]),
  )

  return ids.flatMap((id) => {
    const playlist = byId.get(id)
    return playlist ? [playlist] : []
  })
}
