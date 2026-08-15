import { count, eq, inArray } from 'drizzle-orm'
import {
  trackFrom,
  type ArtistId,
  type Track,
  type TrackId,
} from '../domain/index.js'
import { albumTracks, playlistTracks, trackArtists, tracks } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { TrackRepository } from './types.js'

export const trackRepository: TrackRepository = {
  async findById(db, id) {
    const rows = await loadTracks(db, [id])
    return rows[0]
  },

  async findByIds(db, ids) {
    return loadTracks(db, ids)
  },

  async list(db) {
    const rows = await db.select({ id: tracks.id }).from(tracks).orderBy(tracks.title)
    return loadTracks(
      db,
      rows.map((row) => row.id as TrackId),
    )
  },

  async save(db, track) {
    await db
      .insert(tracks)
      .values({
        id: track.id,
        title: track.title,
        durationMs: track.durationMs,
        createdAt: track.createdAt,
        updatedAt: track.updatedAt,
      })
      .onConflictDoUpdate({
        target: tracks.id,
        set: {
          title: track.title,
          durationMs: track.durationMs,
          updatedAt: track.updatedAt,
        },
      })

    await db.delete(trackArtists).where(eq(trackArtists.trackId, track.id))
    if (track.artistIds.length > 0) {
      await db.insert(trackArtists).values(
        track.artistIds.map((artistId) => ({
          trackId: track.id,
          artistId,
        })),
      )
    }
  },

  async delete(db, id) {
    await db.delete(tracks).where(eq(tracks.id, id))
  },

  async countAlbums(db, id) {
    const [row] = await db
      .select({ value: count() })
      .from(albumTracks)
      .where(eq(albumTracks.trackId, id))
    return Number(row?.value ?? 0)
  },

  async countPlaylists(db, id) {
    const [row] = await db
      .select({ value: count() })
      .from(playlistTracks)
      .where(eq(playlistTracks.trackId, id))
    return Number(row?.value ?? 0)
  },
}

async function loadTracks(db: DbExecutor, ids: readonly TrackId[]): Promise<Track[]> {
  if (ids.length === 0) {
    return []
  }

  const trackRows = await db.select().from(tracks).where(inArray(tracks.id, ids))
  const artistRows = await db
    .select()
    .from(trackArtists)
    .where(inArray(trackArtists.trackId, ids))

  const artistsByTrack = new Map<TrackId, ArtistId[]>()
  for (const row of artistRows) {
    const trackId = row.trackId as TrackId
    const list = artistsByTrack.get(trackId) ?? []
    list.push(row.artistId as ArtistId)
    artistsByTrack.set(trackId, list)
  }

  const byId = new Map(
    trackRows.map((row) => [
      row.id,
      trackFrom({
        id: row.id as TrackId,
        title: row.title,
        durationMs: row.durationMs,
        artistIds: artistsByTrack.get(row.id as TrackId) ?? [],
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }),
    ]),
  )

  return ids.flatMap((id) => {
    const track = byId.get(id)
    return track ? [track] : []
  })
}
