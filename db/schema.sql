-- Music catalog + playlist schema.
-- IDs are supplied by the domain; gen_random_uuid() is a fallback.

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT users_display_name_not_blank CHECK (btrim(display_name) <> '')
);

CREATE TABLE artists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT artists_name_not_blank CHECK (btrim(name) <> '')
);

CREATE TABLE tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  duration_ms integer NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT tracks_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT tracks_duration_ms_positive CHECK (duration_ms >= 1)
);

CREATE TABLE albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  released_on date,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT albums_title_not_blank CHECK (btrim(title) <> '')
);

CREATE TABLE playlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT playlists_name_not_blank CHECK (btrim(name) <> '')
);

CREATE TABLE track_artists (
  track_id uuid NOT NULL REFERENCES tracks (id) ON DELETE CASCADE,
  artist_id uuid NOT NULL REFERENCES artists (id) ON DELETE RESTRICT,
  PRIMARY KEY (track_id, artist_id)
);

CREATE TABLE album_artists (
  album_id uuid NOT NULL REFERENCES albums (id) ON DELETE CASCADE,
  artist_id uuid NOT NULL REFERENCES artists (id) ON DELETE RESTRICT,
  PRIMARY KEY (album_id, artist_id)
);

CREATE TABLE album_tracks (
  album_id uuid NOT NULL REFERENCES albums (id) ON DELETE CASCADE,
  track_id uuid NOT NULL REFERENCES tracks (id) ON DELETE RESTRICT,
  position integer NOT NULL,
  PRIMARY KEY (album_id, track_id),
  CONSTRAINT album_tracks_position_positive CHECK (position >= 1),
  CONSTRAINT album_tracks_album_id_position_key UNIQUE (album_id, position)
);

CREATE TABLE playlist_tracks (
  playlist_id uuid NOT NULL REFERENCES playlists (id) ON DELETE CASCADE,
  track_id uuid NOT NULL REFERENCES tracks (id) ON DELETE RESTRICT,
  position integer NOT NULL,
  PRIMARY KEY (playlist_id, track_id),
  CONSTRAINT playlist_tracks_position_positive CHECK (position >= 1),
  CONSTRAINT playlist_tracks_playlist_id_position_key UNIQUE (playlist_id, position)
);

CREATE INDEX playlists_owner_user_id_idx ON playlists (owner_user_id);
CREATE INDEX track_artists_artist_id_idx ON track_artists (artist_id);
CREATE INDEX album_artists_artist_id_idx ON album_artists (artist_id);
CREATE INDEX album_tracks_track_id_idx ON album_tracks (track_id);
CREATE INDEX playlist_tracks_track_id_idx ON playlist_tracks (track_id);
