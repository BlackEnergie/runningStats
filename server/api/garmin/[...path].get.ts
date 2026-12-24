// Read-only proxy: /api/garmin/<path>?<query> -> <garminApiBase>/<path>?<query>
export default defineEventHandler(async (event) => {
  const { garminApiBase } = useRuntimeConfig(event)
  const path = getRouterParam(event, 'path')
  if (!path || path.split('/').some((segment) => segment === '..' || segment === '')) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid path' })
  }

  const target = new URL(`${garminApiBase.replace(/\/$/, '')}/${path}`)
  for (const [key, value] of Object.entries(getQuery(event))) {
    for (const v of Array.isArray(value) ? value : [value]) target.searchParams.append(key, String(v))
  }

  const call = async () =>
    garminFetch(target, {
      headers: { Authorization: `Bearer ${await getGarminToken(event)}`, Accept: 'application/json' },
    })

  let res = await call()
  if (res.status === 401) {
    // Token may have been revoked or expired early: retry once with a fresh one.
    invalidateGarminToken()
    res = await call()
  }

  if (!res.ok) {
    throw createError({ statusCode: res.status === 401 ? 502 : res.status, statusMessage: `Garmin API error (${res.status})` })
  }
  return res.json()
})
