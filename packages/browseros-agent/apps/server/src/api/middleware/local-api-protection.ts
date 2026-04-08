/**
 * @license
 * Copyright 2025 BrowserOS
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { MiddlewareHandler } from 'hono'
import {
  hasTrustedLocalHostHeader,
  hasValidLocalServerAuth,
  isLoopbackRequest,
} from '../utils/security'

export function requireLocalServerAuth(
  localAuthToken: string,
): MiddlewareHandler {
  return async (c, next) => {
    if (!isLoopbackRequest(c) || !hasTrustedLocalHostHeader(c)) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    if (!hasValidLocalServerAuth(c, localAuthToken)) {
      return c.json(
        {
          error: {
            name: 'Unauthorized',
            message: 'Missing or invalid local server auth token',
            code: 'LOCAL_SERVER_AUTH_REQUIRED',
            statusCode: 401,
          },
        },
        401,
      )
    }

    return next()
  }
}
