import { artistRepository } from './artist.repository.js'
import { albumRepository } from './album.repository.js'
import { playlistRepository } from './playlist.repository.js'
import { trackRepository } from './track.repository.js'
import type { Repositories } from './types.js'
import { userRepository } from './user.repository.js'

export function createRepositories(): Repositories {
  return {
    users: userRepository,
    artists: artistRepository,
    tracks: trackRepository,
    albums: albumRepository,
    playlists: playlistRepository,
  }
}
