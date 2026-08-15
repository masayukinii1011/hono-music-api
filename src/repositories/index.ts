import { artistAccountRepository } from './artist-account.repository.js'
import { artistRepository } from './artist.repository.js'
import { albumRepository } from './album.repository.js'
import { playlistRepository } from './playlist.repository.js'
import { trackRepository } from './track.repository.js'
import type { Repositories } from './types.js'
import { userAccountRepository } from './user-account.repository.js'
import { userRepository } from './user.repository.js'

export function createRepositories(): Repositories {
  return {
    userAccounts: userAccountRepository,
    artistAccounts: artistAccountRepository,
    users: userRepository,
    artists: artistRepository,
    tracks: trackRepository,
    albums: albumRepository,
    playlists: playlistRepository,
  }
}
