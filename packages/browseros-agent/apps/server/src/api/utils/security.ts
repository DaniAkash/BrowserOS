/**
 * @license
 * Copyright 2025 BrowserOS
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { timingSafeEqual } from 'node:crypto'
import type { Context } from 'hono'
import type { Env } from '../types'

const LOCALHOST_ADDRESSES = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

/**
 * Check if request originates from localhost.
 *
 * IMPORTANT: This checks the actual TCP connection IP (req.socket.remoteAddress equivalent)
 * which CANNOT be spoofed, unlike HTTP headers like Host or X-Forwarded-For.
 *
 * In Bun.serve, we use server.requestIP() to get the real client IP.
 *
 * @param c - Hono context with Bun server binding
 * @returns true if request is from localhost, false otherwise
 */
export function isLoopbackRequest(c: Context<Env>): boolean {
  const server = c.env.server
  const request = c.req.raw

  const socketAddr = server.requestIP(request)
  return !!socketAddr && LOCALHOST_ADDRESSES.has(socketAddr.address)
}

export function hasTrustedLocalHostHeader(c: Context<Env>): boolean {
  const host = c.req.header('host')
  if (!host) return false
  const hostname = host.split(':')[0]
  return hostname === '127.0.0.1' || hostname === 'localhost'
}

export function getRequestOrigin(c: Context<Env>): string | null {
  return c.req.header('origin')?.trim() || null
}

export function hasTrustedReferer(
  c: Context<Env>,
  allowedOrigins: string[],
): boolean {
  const referer = c.req.header('referer')
  if (!referer) return true

  try {
    return allowedOrigins.includes(new URL(referer).origin)
  } catch {
    return false
  }
}

export function isTrustedBrowserOrigin(
  c: Context<Env>,
  allowedOrigins: string[],
): boolean {
  const origin = getRequestOrigin(c)
  if (!origin) return false

  if (allowedOrigins.includes(origin)) {
    return hasTrustedReferer(c, allowedOrigins)
  }

  if (isDevelopmentExtensionOrigin(origin)) {
    return hasDevelopmentExtensionReferer(c)
  }

  return false
}

export function hasValidLocalServerAuth(
  c: Context<Env>,
  localAuthToken: string,
): boolean {
  const providedToken = c.req.header('X-BrowserOS-Server-Auth')
  if (!providedToken) return false

  const expected = Buffer.from(localAuthToken)
  const actual = Buffer.from(providedToken)
  if (expected.length !== actual.length) return false

  return timingSafeEqual(expected, actual)
}

function isDevelopmentExtensionOrigin(origin: string): boolean {
  if (process.env.NODE_ENV === 'production') {
    return false
  }

  return /^chrome-extension:\/\/[a-p]{32}$/i.test(origin)
}

function hasDevelopmentExtensionReferer(c: Context<Env>): boolean {
  const referer = c.req.header('referer')
  if (!referer) return true

  try {
    return isDevelopmentExtensionOrigin(new URL(referer).origin)
  } catch {
    return false
  }
}
