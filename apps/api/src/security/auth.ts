import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AuthVerifier, VerifiedUser } from '../types.js';

export class AuthError extends Error {
  constructor(
    public readonly status: 401 | 403 | 503,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function getRemoteJwks(jwksUri: string): ReturnType<typeof createRemoteJWKSet> {
  let cached = jwksCache.get(jwksUri);
  if (!cached) {
    cached = createRemoteJWKSet(new URL(jwksUri), {
      cacheMaxAge: 10 * 60 * 1000,
      cooldownDuration: 30 * 1000,
    });
    jwksCache.set(jwksUri, cached);
  }
  return cached;
}

/**
 * Verifies Solutioneers Auth Service asymmetric RS256 access tokens (typ: at+jwt).
 * Compatible with @solutioneers/auth-core without Node-only dependencies.
 */
export function createSolutioneersAuthVerifier(opts: {
  issuer?: string;
  audience?: string;
  jwksUri?: string;
}): AuthVerifier {
  return {
    async verifyBearer(authHeader: string | undefined): Promise<VerifiedUser> {
      if (!opts.issuer || !opts.audience) {
        throw new AuthError(503, 'auth_not_configured', 'Authentication service is not configured.');
      }
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AuthError(401, 'missing_token', 'Authorization Bearer token is required.');
      }
      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        throw new AuthError(401, 'missing_token', 'Authorization Bearer token is empty.');
      }

      const issuer = opts.issuer.replace(/\/+$/, '');
      const jwksUri = opts.jwksUri ?? `${issuer}/.well-known/jwks.json`;
      const jwks = getRemoteJwks(jwksUri);

      try {
        const { payload } = await jwtVerify(token, jwks, {
          issuer,
          audience: opts.audience,
          algorithms: ['RS256'],
          typ: 'at+jwt',
          clockTolerance: 5,
        });

        if (typeof payload.sub !== 'string' || !payload.sub) {
          throw new AuthError(401, 'invalid_claims', 'Token missing sub claim.');
        }
        if (payload.token_use !== 'access') {
          throw new AuthError(403, 'invalid_token_use', 'User access token is required.');
        }

        const roles = Array.isArray(payload.roles)
          ? payload.roles.filter((r): r is string => typeof r === 'string')
          : [];
        const isAdmin = payload.is_platform_admin === true || roles.includes('admin');

        return {
          sub: payload.sub,
          email: typeof payload.email === 'string' ? payload.email : undefined,
          isAdmin,
          roles,
        };
      } catch (err) {
        if (err instanceof AuthError) throw err;
        throw new AuthError(401, 'invalid_token', 'Invalid or expired access token.');
      }
    },
  };
}
