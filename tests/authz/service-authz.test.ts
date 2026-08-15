import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createTestFixtures, expectAppError, type TestFixtures } from '../helpers/setup.js'

describe('service authorization', () => {
  let fixtures: TestFixtures

  before(async () => {
    fixtures = await createTestFixtures()
  })

  after(async () => {
    await fixtures.close()
  })

  it('rejects unauthenticated list queries', async () => {
    await assert.rejects(
      () => fixtures.services.users.list(null),
      (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      },
    )
    await assert.rejects(
      () => fixtures.services.artists.list(null),
      (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      },
    )
    await assert.rejects(
      () => fixtures.services.tracks.list(null),
      (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      },
    )
    await assert.rejects(
      () => fixtures.services.albums.list(null),
      (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      },
    )
    await assert.rejects(
      () => fixtures.services.playlists.list(null),
      (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      },
    )
  })

  it('rejects user B updating user A profile', async () => {
    await assert.rejects(
      () =>
        fixtures.services.users.update(fixtures.userB.session, fixtures.userA.user.id, {
          displayName: 'Hacked',
        }),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })

  it('rejects artist account creating playlists', async () => {
    await assert.rejects(
      () =>
        fixtures.services.playlists.create(fixtures.artistA.session, {
          name: 'Artist playlist',
        }),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })

  it('rejects user B updating user A playlist', async () => {
    const playlist = await fixtures.services.playlists.create(fixtures.userA.session, {
      name: 'User A playlist',
    })

    await assert.rejects(
      () =>
        fixtures.services.playlists.update(fixtures.userB.session, playlist.id, {
          name: 'Stolen',
        }),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })

  it('rejects artist A creating track for artist B only', async () => {
    await assert.rejects(
      () =>
        fixtures.services.tracks.create(fixtures.artistA.session, {
          title: 'Forbidden track',
          durationMs: 180_000,
          artistIds: [fixtures.artistB.artist.id],
        }),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })

  it('rejects user account deleting albums', async () => {
    const track = await fixtures.services.tracks.create(fixtures.artistA.session, {
      title: 'Track',
      durationMs: 180_000,
      artistIds: [fixtures.artistA.artist.id],
    })
    const album = await fixtures.services.albums.create(fixtures.artistA.session, {
      title: 'Album',
      artistIds: [fixtures.artistA.artist.id],
      trackIds: [track.id],
    })

    await assert.rejects(
      () => fixtures.services.albums.delete(fixtures.userA.session, album.id),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })

  it('rejects artist B updating artist A profile', async () => {
    await assert.rejects(
      () =>
        fixtures.services.artists.update(fixtures.artistB.session, fixtures.artistA.artist.id, {
          name: 'Hijacked',
        }),
      (error: unknown) => {
        expectAppError(error, 'FORBIDDEN')
        return true
      },
    )
  })
})
