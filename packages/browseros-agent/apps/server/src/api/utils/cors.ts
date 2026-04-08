/**
 * @license
 * Copyright 2025 BrowserOS
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { cors } from 'hono/cors'

type CorsOptions = Parameters<typeof cors>[0]

/**
 * Default CORS configuration for the HTTP server.
 * Only BrowserOS-owned origins should be allowed to access the local API.
 */
export function createCorsConfig(allowedOrigins: string[]): CorsOptions {
  return {
    origin: (origin: string | undefined) => {
      if (!origin) return null
      return allowedOrigins.includes(origin) ? origin : null
    },
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'X-BrowserOS-Server-Auth',
    ],
    credentials: false,
  }
}
