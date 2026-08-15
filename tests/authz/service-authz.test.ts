import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createApp, type App } from '../../src/app.js'
import { createTestFixtures, expectAppError, type TestFixtures } from '../helpers/setup.js'

describe('authorization', () => {
  let fixtures: TestFixtures

  before(async () => {
    fixtures = await createTestFixtures()
  })

  after(async () => {
    await fixtures.close()
  })

  it('rejects unauthenticated list queries', async () => {
    const cases: Array<[string, () => Promise<unknown>]> = [
      ['users', () => fixtures.services.users.list(null)],
      ['artists', () => fixtures.services.artists.list(null)],
      ['tracks', () => fixtures.services.tracks.list(null)],
      ['albums', () => fixtures.services.albums.list(null)],
      ['playlists', () => fixtures.services.playlists.list(null)],
    ]

    for (const [, run] of cases) {
      await assert.rejects(run, (error: unknown) => {
        expectAppError(error, 'UNAUTHENTICATED')
        return true
      })
    }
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

  describe('graphql path', () => {
    let app: App

    before(() => {
      app = createApp(fixtures.env)
    })

    after(async () => {
      await app.close()
    })

    it('returns FORBIDDEN when user B updates user A via GraphQL', async () => {
      const response = await app.hono.request('/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${fixtures.userB.token}`,
        },
        body: JSON.stringify({
          query: `
            mutation UpdateUser($id: ID!, $displayName: String!) {
              updateUser(id: $id, displayName: $displayName) {
                id
                displayName
              }
            }
          `,
          variables: {
            id: fixtures.userA.user.id,
            displayName: 'Hacked',
          },
        }),
      })

      assert.equal(response.status, 200)

      const body = (await response.json()) as {
        errors?: Array<{ extensions?: { code?: string } }>
      }

      assert.ok(body.errors?.length)
      assert.equal(body.errors?.[0]?.extensions?.code, 'FORBIDDEN')
    })
  })
})
