import type { H3Event } from 'h3'

const GARMIN_TOKEN_URL =
  'https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token'

interface CachedToken {
  value: string
  expiresAt: number
}

// Cached per isolate; a cold start simply fetches a new token.
let cachedToken: CachedToken | undefined

/** fetch wrapper turning network failures (DNS, offline...) into a clean 503. */
export async function garminFetch(input: string | URL, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init)
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause?.code
    throw createError({
      statusCode: 503,
      statusMessage: `Garmin unreachable${cause ? ` (${cause})` : ''}: check your internet connection and DNS`,
    })
  }
}

export function invalidateGarminToken() {
  cachedToken = undefined
}

/** Exchanges the personal API key for an access token (cached until shortly before expiry). */
export async function getGarminToken(event: H3Event): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value
  }

  const { garminApiKey } = useRuntimeConfig(event)
  if (!garminApiKey) {
    throw createError({ statusCode: 500, statusMessage: 'Garmin API key is not configured' })
  }

  const res = await garminFetch(GARMIN_TOKEN_URL, {
    method: 'POST',
    headers: { Authorization: `ApiKey ${garminApiKey}`, Accept: 'application/json' },
  })
  if (!res.ok) {
    throw createError({ statusCode: 502, statusMessage: `Garmin token request failed (${res.status})` })
  }

  // The response shape is not documented on the public page: accept the usual variants.
  const body = (await res.json()) as Record<string, unknown>
  const token = (body.access_token ?? body.accessToken ?? body.token) as string | undefined
  if (!token) {
    throw createError({ statusCode: 502, statusMessage: 'Garmin token response has no access token' })
  }

  const expiresInSeconds = Number(body.expires_in ?? body.expiresIn ?? 300)
  cachedToken = { value: token, expiresAt: Date.now() + Math.max(expiresInSeconds - 30, 0) * 1000 }
  return token
}
