const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
const REQUEST_TIMEOUT_MS = 15000

export async function fetchShows(signal) {
  // Without a timeout, a stalled request would keep the page loading forever.
  const response = await fetch(SHOWS_URL, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  })

  // fetch only rejects on network failures, so HTTP errors are checked here.
  if (!response.ok) {
    throw new Error(`TVmaze request failed with status ${response.status}`)
  }

  return response.json()
}
