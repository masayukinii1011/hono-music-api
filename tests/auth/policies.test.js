import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { assertArtistAccount, assertAuthenticated, assertCanEditArtistIds, assertOwnsArtist, assertOwnsPlaylist, assertOwnsUser, assertUserAccount, } from '../../src/auth/policies.js';
import { asArtistAccountId, asArtistId, asUserAccountId, asUserId, } from '../../src/domain/index.js';
import { AppError } from '../../src/services/errors.js';
import { expectAppError } from '../helpers/setup.js';
const userIdA = asUserId('11111111-1111-4111-8111-111111111111');
const userIdB = asUserId('22222222-2222-4222-8222-222222222222');
const artistIdA = asArtistId('33333333-3333-4333-8333-333333333333');
const artistIdB = asArtistId('44444444-4444-4444-8444-444444444444');
const userSession = {
    kind: 'user',
    accountId: asUserAccountId('55555555-5555-4555-8555-555555555555'),
    userId: userIdA,
};
const artistSession = {
    kind: 'artist',
    accountId: asArtistAccountId('66666666-6666-4666-8666-666666666666'),
    artistId: artistIdA,
};
describe('auth policies', () => {
    it('assertAuthenticated rejects null session', () => {
        assert.throws(() => assertAuthenticated(null), (error) => {
            expectAppError(error, 'UNAUTHENTICATED');
            return true;
        });
    });
    it('assertUserAccount rejects artist session', () => {
        assert.throws(() => assertUserAccount(artistSession), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertArtistAccount rejects user session', () => {
        assert.throws(() => assertArtistAccount(userSession), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertOwnsUser rejects another user', () => {
        assert.throws(() => assertOwnsUser(userSession, userIdB), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertOwnsPlaylist rejects another owner', () => {
        assert.throws(() => assertOwnsPlaylist(userSession, userIdB), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertOwnsArtist rejects another artist', () => {
        assert.throws(() => assertOwnsArtist(artistSession, artistIdB), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertCanEditArtistIds rejects artist not in list', () => {
        assert.throws(() => assertCanEditArtistIds(artistSession, [artistIdB]), (error) => {
            expectAppError(error, 'FORBIDDEN');
            return true;
        });
    });
    it('assertAuthenticated accepts valid session', () => {
        assert.doesNotThrow(() => assertAuthenticated(userSession));
    });
    it('AppError exposes code', () => {
        const error = new AppError('FORBIDDEN', 'denied');
        assert.equal(error.code, 'FORBIDDEN');
    });
});
