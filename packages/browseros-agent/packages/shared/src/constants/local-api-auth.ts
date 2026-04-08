/**
 * @license
 * Copyright 2025 BrowserOS
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const LOCAL_SERVER_AUTH_SCHEME = 'browseros-local-v1'
export const LOCAL_SERVER_AUTH_HEADER = 'X-BrowserOS-Server-Auth'

export const PRIMARY_BROWSEROS_EXTENSION_ID = 'bflpfmnmnokmjhmgnolecpppdbdophmk'
export const LEGACY_BROWSEROS_EXTENSION_ID = 'djhdjhlnljbjgejbndockeedocneiaei'

export const DEFAULT_ALLOWED_BROWSER_ORIGINS = [
  `chrome-extension://${PRIMARY_BROWSEROS_EXTENSION_ID}`,
  `chrome-extension://${LEGACY_BROWSEROS_EXTENSION_ID}`,
] as const
