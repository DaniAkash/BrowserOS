import { getAgentServerUrl } from './helpers'

const LOCAL_SERVER_AUTH_SCHEME = 'browseros-local-v1'
const LOCAL_SERVER_AUTH_HEADER = 'X-BrowserOS-Server-Auth'

interface BootstrapResponse {
  scheme: string
  token: string
  authHeader?: string
}

let authTokenPromise: Promise<string> | null = null

function mergeHeaders(
  headers: HeadersInit | undefined,
  token: string,
): Headers {
  const merged = new Headers(headers)
  merged.set(LOCAL_SERVER_AUTH_HEADER, token)
  return merged
}

async function fetchBootstrapToken(): Promise<string> {
  const baseUrl = await getAgentServerUrl()
  const response = await fetch(`${baseUrl}/auth/bootstrap`, {
    method: 'GET',
    cache: 'no-store',
    credentials: 'omit',
  })

  if (!response.ok) {
    throw new Error(`Bootstrap failed: ${response.status}`)
  }

  const data = (await response.json()) as BootstrapResponse
  if (data.scheme !== LOCAL_SERVER_AUTH_SCHEME) {
    throw new Error(`Unsupported local auth scheme: ${data.scheme}`)
  }
  if (data.authHeader && data.authHeader !== LOCAL_SERVER_AUTH_HEADER) {
    throw new Error(`Unexpected auth header: ${data.authHeader}`)
  }
  if (!data.token) {
    throw new Error('Bootstrap response did not include a token')
  }

  return data.token
}

async function getServerAuthToken(): Promise<string> {
  if (!authTokenPromise) {
    authTokenPromise = fetchBootstrapToken().catch((error) => {
      authTokenPromise = null
      throw error
    })
  }

  return authTokenPromise
}

export function resetServerAuth(): void {
  authTokenPromise = null
}

export async function getServerAuthHeaders(): Promise<Headers> {
  return mergeHeaders(undefined, await getServerAuthToken())
}

export async function fetchAgentServer(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const execute = async (): Promise<Response> => {
    const token = await getServerAuthToken()
    return fetch(input, {
      ...init,
      headers: mergeHeaders(init?.headers, token),
    })
  }

  let response = await execute()
  if (response.status !== 401) {
    return response
  }

  resetServerAuth()
  response = await execute()
  return response
}

export const localServerFetch = ((
  input: RequestInfo | URL,
  init?: RequestInit,
) => fetchAgentServer(input, init)) as typeof fetch
