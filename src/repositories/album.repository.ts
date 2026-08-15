import { eq, inArray } from 'drizzle-orm'
import {
  albumFrom,
  type Album,
  type AlbumId,
  type ArtistId,
  type TrackId,
} from '../domain/index.js'
import { albumArtists, albumTracks, albums } from '../db/schema.js'
import type { DbExecutor } from '../db/client.js'
import type { AlbumRepository } from './types.js'

export const albumRepository: AlbumRepository = {
  async findById(db, id) {
    const rows = await loadAlbums(db, [id])
    return rows[0]
  },

  async findByIds(db, ids) {
    return loadAlbums(db, ids)
  },

  async list(db) {
    const rows = await db.select({ id: albums.id }).from(albums).orderBy(albums.title)
    return loadAlbums(
      db,
      rows.map((row) => row.id as AlbumId),
    )
  },

  async save(db, album) {
    await db
      .insert(albums)
      .values({
        id: album.id,
        title: album.title,
        releasedOn: album.releasedOn ?? null,
        createdAt: album.createdAt,
        updatedAt: album.updatedAt,
      })
      .onConflictDoUpdate({
        target: albums.id,
        set: {
          title: album.title,
          releasedOn: album.releasedOn ?? null,
          updatedAt: album.updatedAt,
        },
      })

    await db.delete(albumArtists).where(eq(albumArtists.albumId, album.id))
    if (album.artistIds.length > 0) {
      await db.insert(albumArtists).values(
        album.artistIds.map((artistId) => ({
          albumId: album.id,
          artistId,
        })),
      )
    }

    await db.delete(albumTracks).where(eq(albumTracks.albumId, album.id))
    if (album.tracks.length > 0) {
      await db.insert(albumTracks).values(
        album.tracks.map((item) => ({
          albumId: album.id,
          trackId: item.trackId,
          position: item.position,
        })),
      )
    }
  },

  async delete(db, id) {
    await db.delete(albums).where(eq(albums.id, id))
  },
}

async function loadAlbums(db: DbExecutor, ids: readonly AlbumId[]): Promise<Album[]> {
  if (ids.length === 0) {
    return []
  }

  const albumRows = await db.select().from(albums).where(inArray(albums.id, ids))
  const artistRows = await db
    .select()
    .from(albumArtists)
    .where(inArray(albumArtists.albumId, ids))
  const trackRows = await db
    .select()
    .from(albumTracks)
    .where(inArray(albumTracks.albumId, ids))
    .orderBy(albumTracks.position)

  const artistsByAlbum = new Map<AlbumId, ArtistId[]>()
  for (const row of artistRows) {
    const albumId = row.albumId as AlbumId
    const list = artistsByAlbum.get(albumId) ?? []
    list.push(row.artistId as ArtistId)
    artistsByAlbum.set(albumId, list)
  }

  const tracksByAlbum = new Map<AlbumId, { trackId: TrackId; position: number }[]>()
  for (const row of trackRows) {
    const albumId = row.albumId as AlbumId
    const list = tracksByAlbum.get(albumId) ?? []
    list.push({ trackId: row.trackId as TrackId, position: row.position })
    tracksByAlbum.set(albumId, list)
  }

  const byId = new Map(
    albumRows.map((row) => [
      row.id,
      albumFrom({
        id: row.id as AlbumId,
        title: row.title,
        releasedOn: row.releasedOn ?? undefined,
        artistIds: artistsByAlbum.get(row.id as AlbumId) ?? [],
        tracks: tracksByAlbum.get(row.id as AlbumId) ?? [],
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }),
    ]),
  )

  return ids.flatMap((id) => {
    const album = byId.get(id)
    return album ? [album] : []
  })
}
