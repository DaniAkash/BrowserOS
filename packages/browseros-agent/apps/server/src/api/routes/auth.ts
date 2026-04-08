/**
 * @license
 * Copyright 2025 BrowserOS
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import {
  LOCAL_SERVER_AUTH_HEADER,
  LOCAL_SERVER_AUTH_SCHEME,
} from '@browseros/shared/constants/local-api-auth'
import { Hono } from 'hono'
import type { Env } from '../types'
import {
  hasTrustedLocalHostHeader,
  isLoopbackRequest,
  isTrustedBrowserOrigin,
} from '../utils/security'

interface AuthRoutesOptions {
  allowedBrowserOrigins: string[]
  localAuthToken: string
}

export function createAuthRoutes({
  allowedBrowserOrigins,
  localAuthToken,
}: AuthRoutesOptions) {
  return new Hono<Env>().get('/bootstrap', (c) => {
    if (!isLoopbackRequest(c) || !hasTrustedLocalHostHeader(c)) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    if (!isTrustedBrowserOrigin(c, allowedBrowserOrigins)) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    c.header('Cache-Control', 'no-store')

    return c.json({
      scheme: LOCAL_SERVER_AUTH_SCHEME,
      authHeader: LOCAL_SERVER_AUTH_HEADER,
      token: localAuthToken,
    })
  })
}
