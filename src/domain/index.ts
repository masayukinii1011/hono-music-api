export { DomainError, domainErrorCodes, type DomainErrorCode } from './errors.js'
export {
  asAlbumId,
  asArtistId,
  asPlaylistId,
  asTrackId,
  asUserId,
  createAlbumId,
  createArtistId,
  createPlaylistId,
  createTrackId,
  createUserId,
  type AlbumId,
  type ArtistId,
  type PlaylistId,
  type TrackId,
  type UserId,
} from './ids.js'
export {
  artistFrom,
  createArtist,
  renameArtist,
  uniqueArtistIds,
  type Artist,
  type ArtistProps,
} from './artist.js'
export {
  addAlbumTrack,
  albumFrom,
  createAlbum,
  moveAlbumTrack,
  removeAlbumTrack,
  replaceAlbumTracks,
  updateAlbum,
  type Album,
  type AlbumProps,
} from './album.js'
export {
  createTrack,
  trackFrom,
  updateTrack,
  type Track,
  type TrackProps,
} from './track.js'
export {
  addPlaylistTrack,
  createPlaylist,
  movePlaylistTrack,
  playlistFrom,
  removePlaylistTrack,
  renamePlaylist,
  replacePlaylistTracks,
  type Playlist,
  type PlaylistProps,
} from './playlist.js'
export {
  createUser,
  renameUser,
  userFrom,
  type User,
  type UserProps,
} from './user.js'
export {
  assertArtistDeletable,
  assertArtistsExist,
  assertTrackDeletable,
  assertTracksExist,
  assertUserExists,
} from './integrity.js'
export {
  addToListing,
  listingFromTrackIds,
  moveInListing,
  removeFromListing,
  trackIdsOf,
  type TrackListingItem,
} from './track-listing.js'
export {
  asArtistAccountId,
  asUserAccountId,
  createArtistAccountId,
  createUserAccountId,
  type ArtistAccountId,
  type UserAccountId,
} from './account/ids.js'
export { requireEmail, requirePassword } from './account/validation.js'
export {
  artistAccountFrom,
  createArtistAccount,
  type ArtistAccount,
  type ArtistAccountProps,
} from './account/artist-account.js'
export {
  createUserAccount,
  userAccountFrom,
  type UserAccount,
  type UserAccountProps,
} from './account/user-account.js'
