import type { Db } from '../db/client.js'
import type { Repositories } from '../repositories/types.js'
import { createAlbumService } from './album.service.js'
import { createArtistService } from './artist.service.js'
import { createPlaylistService } from './playlist.service.js'
import { createTrackService } from './track.service.js'
import type { Services } from './types.js'
import { createUserService } from './user.service.js'

export function createServices(db: Db, repos: Repositories): Services {
  return {
    users: createUserService(db, repos),
    artists: createArtistService(db, repos),
    tracks: createTrackService(db, repos),
    albums: createAlbumService(db, repos),
    playlists: createPlaylistService(db, repos),
  }
}
