import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../../src/app.js';
import { createTestFixtures } from '../helpers/setup.js';
describe('graphql authorization', () => {
    let fixtures;
    let app;
    before(async () => {
        fixtures = await createTestFixtures();
        app = createApp(fixtures.env);
    });
    after(async () => {
        await app.close();
        await fixtures.close();
    });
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
        });
        assert.equal(response.status, 200);
        const body = (await response.json());
        assert.ok(body.errors?.length);
        assert.equal(body.errors?.[0]?.extensions?.code, 'FORBIDDEN');
    });
});
