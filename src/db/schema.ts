import { sql } from 'drizzle-orm'
import {
  check,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull(),
}

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    displayName: text('display_name').notNull(),
    ...timestamps,
  },
  (table) => [
    check('users_display_name_not_blank', sql`btrim(${table.displayName}) <> ''`),
  ],
)

export const userAccounts = pgTable(
  'user_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (table) => [
    unique('user_accounts_email_key').on(table.email),
    unique('user_accounts_user_id_key').on(table.userId),
  ],
)

export const artists = pgTable(
  'artists',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    ...timestamps,
  },
  (table) => [check('artists_name_not_blank', sql`btrim(${table.name}) <> ''`)],
)

export const artistAccounts = pgTable(
  'artist_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    artistId: uuid('artist_id')
      .notNull()
      .references(() => artists.id, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (table) => [
    unique('artist_accounts_email_key').on(table.email),
    unique('artist_accounts_artist_id_key').on(table.artistId),
  ],
)

export const tracks = pgTable(
  'tracks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    durationMs: integer('duration_ms').notNull(),
    ...timestamps,
  },
  (table) => [
    check('tracks_title_not_blank', sql`btrim(${table.title}) <> ''`),
    check('tracks_duration_ms_positive', sql`${table.durationMs} >= 1`),
  ],
)

export const albums = pgTable(
  'albums',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    releasedOn: date('released_on', { mode: 'string' }),
    ...timestamps,
  },
  (table) => [check('albums_title_not_blank', sql`btrim(${table.title}) <> ''`)],
)

export const playlists = pgTable(
  'playlists',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerUserId: uuid('owner_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    ...timestamps,
  },
  (table) => [
    check('playlists_name_not_blank', sql`btrim(${table.name}) <> ''`),
    index('playlists_owner_user_id_idx').on(table.ownerUserId),
  ],
)

export const trackArtists = pgTable(
  'track_artists',
  {
    trackId: uuid('track_id')
      .notNull()
      .references(() => tracks.id, { onDelete: 'cascade' }),
    artistId: uuid('artist_id')
      .notNull()
      .references(() => artists.id, { onDelete: 'restrict' }),
  },
  (table) => [
    primaryKey({ columns: [table.trackId, table.artistId] }),
    index('track_artists_artist_id_idx').on(table.artistId),
  ],
)

export const albumArtists = pgTable(
  'album_artists',
  {
    albumId: uuid('album_id')
      .notNull()
      .references(() => albums.id, { onDelete: 'cascade' }),
    artistId: uuid('artist_id')
      .notNull()
      .references(() => artists.id, { onDelete: 'restrict' }),
  },
  (table) => [
    primaryKey({ columns: [table.albumId, table.artistId] }),
    index('album_artists_artist_id_idx').on(table.artistId),
  ],
)

export const albumTracks = pgTable(
  'album_tracks',
  {
    albumId: uuid('album_id')
      .notNull()
      .references(() => albums.id, { onDelete: 'cascade' }),
    trackId: uuid('track_id')
      .notNull()
      .references(() => tracks.id, { onDelete: 'restrict' }),
    position: integer('position').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.albumId, table.trackId] }),
    check('album_tracks_position_positive', sql`${table.position} >= 1`),
    unique('album_tracks_album_id_position_key').on(table.albumId, table.position),
    index('album_tracks_track_id_idx').on(table.trackId),
  ],
)

export const playlistTracks = pgTable(
  'playlist_tracks',
  {
    playlistId: uuid('playlist_id')
      .notNull()
      .references(() => playlists.id, { onDelete: 'cascade' }),
    trackId: uuid('track_id')
      .notNull()
      .references(() => tracks.id, { onDelete: 'restrict' }),
    position: integer('position').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playlistId, table.trackId] }),
    check('playlist_tracks_position_positive', sql`${table.position} >= 1`),
    unique('playlist_tracks_playlist_id_position_key').on(table.playlistId, table.position),
    index('playlist_tracks_track_id_idx').on(table.trackId),
  ],
)
