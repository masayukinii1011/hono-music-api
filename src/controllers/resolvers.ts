import {
  asAlbumId,
  asArtistId,
  asPlaylistId,
  asTrackId,
  asUserId,
  type ArtistId,
  type TrackId,
  type UserId,
} from '../domain/index.js'
import type { GraphQLContext } from '../graphql/context.js'
import {
  toGraphQLAlbum,
  toGraphQLArtist,
  toGraphQLPlaylist,
  toGraphQLTrack,
  toGraphQLUser,
} from '../graphql/mappers.js'
import { toGraphQLError } from '../services/errors.js'

async function run<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (error) {
    throw toGraphQLError(error)
  }
}

export const resolvers = {
  Query: {
    health: () => 'ok',

    user: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        const user = await ctx.services.users.getById(asUserId(args.id))
        return user ? toGraphQLUser(user) : null
      }),

    users: (_: unknown, __: unknown, ctx: GraphQLContext) =>
      run(async () => {
        const users = await ctx.services.users.list()
        return users.map(toGraphQLUser)
      }),

    artist: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        const artist = await ctx.services.artists.getById(asArtistId(args.id))
        return artist ? toGraphQLArtist(artist) : null
      }),

    artists: (_: unknown, __: unknown, ctx: GraphQLContext) =>
      run(async () => {
        const artists = await ctx.services.artists.list()
        return artists.map(toGraphQLArtist)
      }),

    track: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        const track = await ctx.services.tracks.getById(asTrackId(args.id))
        return track ? toGraphQLTrack(track) : null
      }),

    tracks: (_: unknown, __: unknown, ctx: GraphQLContext) =>
      run(async () => {
        const tracks = await ctx.services.tracks.list()
        return tracks.map(toGraphQLTrack)
      }),

    album: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        const album = await ctx.services.albums.getById(asAlbumId(args.id))
        return album ? toGraphQLAlbum(album) : null
      }),

    albums: (_: unknown, __: unknown, ctx: GraphQLContext) =>
      run(async () => {
        const albums = await ctx.services.albums.list()
        return albums.map(toGraphQLAlbum)
      }),

    playlist: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        const playlist = await ctx.services.playlists.getById(asPlaylistId(args.id))
        return playlist ? toGraphQLPlaylist(playlist) : null
      }),

    playlists: (_: unknown, __: unknown, ctx: GraphQLContext) =>
      run(async () => {
        const playlists = await ctx.services.playlists.list()
        return playlists.map(toGraphQLPlaylist)
      }),
  },

  Mutation: {
    createUser: (_: unknown, args: { displayName: string }, ctx: GraphQLContext) =>
      run(async () => toGraphQLUser(await ctx.services.users.create(args))),

    updateUser: (_: unknown, args: { id: string; displayName: string }, ctx: GraphQLContext) =>
      run(async () =>
        toGraphQLUser(await ctx.services.users.update(asUserId(args.id), args)),
      ),

    deleteUser: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        await ctx.services.users.delete(asUserId(args.id))
        return true
      }),

    createArtist: (_: unknown, args: { name: string }, ctx: GraphQLContext) =>
      run(async () => toGraphQLArtist(await ctx.services.artists.create(args))),

    updateArtist: (_: unknown, args: { id: string; name: string }, ctx: GraphQLContext) =>
      run(async () =>
        toGraphQLArtist(await ctx.services.artists.update(asArtistId(args.id), args)),
      ),

    deleteArtist: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        await ctx.services.artists.delete(asArtistId(args.id))
        return true
      }),

    createTrack: (
      _: unknown,
      args: { title: string; durationMs: number; artistIds: string[] },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLTrack(
          await ctx.services.tracks.create({
            title: args.title,
            durationMs: args.durationMs,
            artistIds: args.artistIds.map(asArtistId),
          }),
        ),
      ),

    updateTrack: (
      _: unknown,
      args: { id: string; title?: string; durationMs?: number; artistIds?: string[] },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLTrack(
          await ctx.services.tracks.update(asTrackId(args.id), {
            title: args.title,
            durationMs: args.durationMs,
            artistIds: args.artistIds?.map(asArtistId),
          }),
        ),
      ),

    deleteTrack: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        await ctx.services.tracks.delete(asTrackId(args.id))
        return true
      }),

    createAlbum: (
      _: unknown,
      args: {
        title: string
        releasedOn?: string | null
        artistIds: string[]
        trackIds?: string[] | null
      },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.create({
            title: args.title,
            releasedOn: args.releasedOn ?? undefined,
            artistIds: args.artistIds.map(asArtistId),
            trackIds: args.trackIds?.map(asTrackId),
          }),
        ),
      ),

    updateAlbum: (
      _: unknown,
      args: {
        id: string
        title?: string
        releasedOn?: string | null
        artistIds?: string[]
      },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.update(asAlbumId(args.id), {
            title: args.title,
            releasedOn: args.releasedOn === null ? undefined : args.releasedOn,
            artistIds: args.artistIds?.map(asArtistId),
          }),
        ),
      ),

    deleteAlbum: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        await ctx.services.albums.delete(asAlbumId(args.id))
        return true
      }),

    addAlbumTrack: (
      _: unknown,
      args: { albumId: string; trackId: string },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.addTrack(asAlbumId(args.albumId), asTrackId(args.trackId)),
        ),
      ),

    removeAlbumTrack: (
      _: unknown,
      args: { albumId: string; trackId: string },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.removeTrack(
            asAlbumId(args.albumId),
            asTrackId(args.trackId),
          ),
        ),
      ),

    moveAlbumTrack: (
      _: unknown,
      args: { albumId: string; trackId: string; position: number },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.moveTrack(
            asAlbumId(args.albumId),
            asTrackId(args.trackId),
            args.position,
          ),
        ),
      ),

    replaceAlbumTracks: (
      _: unknown,
      args: { albumId: string; trackIds: string[] },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLAlbum(
          await ctx.services.albums.replaceTracks(
            asAlbumId(args.albumId),
            args.trackIds.map(asTrackId),
          ),
        ),
      ),

    createPlaylist: (
      _: unknown,
      args: { name: string; ownerUserId: string; trackIds?: string[] | null },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.create({
            name: args.name,
            ownerUserId: asUserId(args.ownerUserId),
            trackIds: args.trackIds?.map(asTrackId),
          }),
        ),
      ),

    updatePlaylist: (_: unknown, args: { id: string; name: string }, ctx: GraphQLContext) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.update(asPlaylistId(args.id), { name: args.name }),
        ),
      ),

    deletePlaylist: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      run(async () => {
        await ctx.services.playlists.delete(asPlaylistId(args.id))
        return true
      }),

    addPlaylistTrack: (
      _: unknown,
      args: { playlistId: string; trackId: string },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.addTrack(
            asPlaylistId(args.playlistId),
            asTrackId(args.trackId),
          ),
        ),
      ),

    removePlaylistTrack: (
      _: unknown,
      args: { playlistId: string; trackId: string },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.removeTrack(
            asPlaylistId(args.playlistId),
            asTrackId(args.trackId),
          ),
        ),
      ),

    movePlaylistTrack: (
      _: unknown,
      args: { playlistId: string; trackId: string; position: number },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.moveTrack(
            asPlaylistId(args.playlistId),
            asTrackId(args.trackId),
            args.position,
          ),
        ),
      ),

    replacePlaylistTracks: (
      _: unknown,
      args: { playlistId: string; trackIds: string[] },
      ctx: GraphQLContext,
    ) =>
      run(async () =>
        toGraphQLPlaylist(
          await ctx.services.playlists.replaceTracks(
            asPlaylistId(args.playlistId),
            args.trackIds.map(asTrackId),
          ),
        ),
      ),
  },

  Track: {
    artists: async (track: { artistIds: readonly string[] }, _: unknown, ctx: GraphQLContext) => {
      const artists = await Promise.all(
        track.artistIds.map((id) => ctx.loaders.artist.load(id as ArtistId)),
      )
      return artists.filter((artist) => artist !== undefined).map(toGraphQLArtist)
    },
  },

  Album: {
    artists: async (album: { artistIds: readonly string[] }, _: unknown, ctx: GraphQLContext) => {
      const artists = await Promise.all(
        album.artistIds.map((id) => ctx.loaders.artist.load(id as ArtistId)),
      )
      return artists.filter((artist) => artist !== undefined).map(toGraphQLArtist)
    },
    tracks: (album: { tracks: readonly { position: number; trackId: string }[] }) =>
      album.tracks.map((item) => ({
        position: item.position,
        trackId: item.trackId,
      })),
  },

  AlbumTrack: {
    track: async (
      parent: { trackId: string },
      _: unknown,
      ctx: GraphQLContext,
    ) => {
      const track = await ctx.loaders.track.load(parent.trackId as TrackId)
      if (!track) {
        throw toGraphQLError(new Error('Track not found'))
      }
      return toGraphQLTrack(track)
    },
  },

  Playlist: {
    owner: async (
      playlist: { ownerUserId: string },
      _: unknown,
      ctx: GraphQLContext,
    ) => {
      const user = await ctx.loaders.user.load(playlist.ownerUserId as UserId)
      if (!user) {
        throw toGraphQLError(new Error('User not found'))
      }
      return toGraphQLUser(user)
    },
    tracks: (playlist: { tracks: readonly { position: number; trackId: string }[] }) =>
      playlist.tracks.map((item) => ({
        position: item.position,
        trackId: item.trackId,
      })),
  },

  PlaylistTrack: {
    track: async (
      parent: { trackId: string },
      _: unknown,
      ctx: GraphQLContext,
    ) => {
      const track = await ctx.loaders.track.load(parent.trackId as TrackId)
      if (!track) {
        throw toGraphQLError(new Error('Track not found'))
      }
      return toGraphQLTrack(track)
    },
  },
}
