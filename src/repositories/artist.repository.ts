import { count, eq, inArray } from 'drizzle-orm'
import { artistFrom, type Artist, type ArtistId } from '../domain/index.js'
import { albumArtists, artists, trackArtists } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { ArtistRepository } from './types.js'

export const artistRepository: ArtistRepository = {
  async findById(db, id) {
    const [row] = await db.select().from(artists).where(eq(artists.id, id)).limit(1)
    if (!row) {
      return undefined
    }
    return toArtist(row)
  },

  async findByIds(db, ids) {
    if (ids.length === 0) {
      return []
    }
    const rows = await db.select().from(artists).where(inArray(artists.id, ids))
    const byId = new Map(rows.map((row) => [row.id, toArtist(row)]))
    return ids.flatMap((id) => {
      const artist = byId.get(id)
      return artist ? [artist] : []
    })
  },

  async list(db) {
    const rows = await db.select().from(artists).orderBy(artists.name)
    return rows.map(toArtist)
  },

  async save(db, artist) {
    await db
      .insert(artists)
      .values({
        id: artist.id,
        name: artist.name,
        createdAt: artist.createdAt,
        updatedAt: artist.updatedAt,
      })
      .onConflictDoUpdate({
        target: artists.id,
        set: {
          name: artist.name,
          updatedAt: artist.updatedAt,
        },
      })
  },

  async delete(db, id) {
    await db.delete(artists).where(eq(artists.id, id))
  },

  async countTracks(db, id) {
    const [row] = await db
      .select({ value: count() })
      .from(trackArtists)
      .where(eq(trackArtists.artistId, id))
    return Number(row?.value ?? 0)
  },

  async countAlbums(db, id) {
    const [row] = await db
      .select({ value: count() })
      .from(albumArtists)
      .where(eq(albumArtists.artistId, id))
    return Number(row?.value ?? 0)
  },
}

function toArtist(row: typeof artists.$inferSelect): Artist {
  return artistFrom({
    id: row.id as ArtistId,
    name: row.name,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  })
}
