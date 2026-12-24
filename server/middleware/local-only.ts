// The app is meant to run on this machine only: refuse requests that do not come from our own pages.
// This blocks DNS-rebinding and cross-site requests that could otherwise read Garmin data through the proxy.
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api/')) return

  const hostname = (getRequestHeader(event, 'host') ?? '').replace(/:\d+$/, '')
  const fetchSite = getRequestHeader(event, 'sec-fetch-site')

  if (!LOCAL_HOSTS.has(hostname) || (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none')) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
})
