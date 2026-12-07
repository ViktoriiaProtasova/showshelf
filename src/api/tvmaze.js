const API_URL = 'https://api.tvmaze.com'
const REQUEST_TIMEOUT_MS = 15000

async function requestJson(url, signal) {
  // Without a timeout, a stalled request would keep the page loading forever.
  // A timeout aborts only the combined signal, so the caller's own signal
  // stays un-aborted and the caller can tell a timeout from a cancellation.
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  })

  // fetch only rejects on network failures, so HTTP errors are checked here.
  if (!response.ok) {
    throw new Error(`TVmaze request failed with status ${response.status}`)
  }

  return response.json()
}

export function fetchShows(signal) {
  return requestJson(`${API_URL}/shows?page=0`, signal)
}

export async function searchShows(query, signal) {
  const params = new URLSearchParams({ q: query })
  const results = await requestJson(`${API_URL}/search/shows?${params}`, signal)

  // Each search result wraps the show: { score, show }.
  return results.map(({ show }) => show)
}
