import { useEffect, useRef, useState } from 'react'
import { fetchShows, searchShows } from './api/tvmaze.js'
import SearchField from './components/SearchField.jsx'
import ShowDetails from './components/ShowDetails.jsx'
import ShowGrid from './components/ShowGrid.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import useTheme from './hooks/useTheme.js'

const SEARCH_DELAY_MS = 400

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [searchText, setSearchText] = useState('')
  // Kept in memory so that clearing the search shows the catalog at once.
  const [catalog, setCatalog] = useState(null)
  // Last finished request: { query, status: 'success' | 'error', shows }.
  const [outcome, setOutcome] = useState(null)
  const [attempt, setAttempt] = useState(0)
  // The show in the details dialog, or null when the dialog is closed.
  const [selectedShow, setSelectedShow] = useState(null)
  const mainRef = useRef(null)
  const openerRef = useRef(null)

  // An empty query means the regular catalog.
  const query = searchText.trim()

  let status = 'loading'
  let shows = []
  if (query === '' && catalog) {
    status = 'success'
    shows = catalog
  } else if (outcome?.query === query) {
    // An outcome of any other query is stale and must not be shown.
    status = outcome.status
    shows = outcome.shows
  }

  const nothingFound =
    query !== '' && status === 'success' && shows.length === 0

  // The text differs between the catalog and a search, so that screen readers
  // announce the switch even when there is no loading state in between.
  const loadedMessage = query
    ? `${shows.length} ${shows.length === 1 ? 'show' : 'shows'} found for "${query}"`
    : 'Shows loaded'

  // Changing `attempt` re-runs the request.
  useEffect(() => {
    if (query === '' && catalog) return

    const controller = new AbortController()
    let timer

    async function loadShows() {
      try {
        const data = query
          ? await searchShows(query, controller.signal)
          : await fetchShows(controller.signal)
        if (controller.signal.aborted) return
        if (query) {
          setOutcome({ query, status: 'success', shows: data })
        } else {
          setCatalog(data)
        }
      } catch (error) {
        // Only the cleanup below aborts this controller, and that is not a
        // failure. A timeout leaves it un-aborted and is shown as an error.
        if (controller.signal.aborted) return
        console.error(error)
        setOutcome({ query, status: 'error', shows: [] })
      }
    }

    if (query) {
      // Wait for a pause in typing before sending the search request.
      timer = setTimeout(loadShows, SEARCH_DELAY_MS)
    } else {
      loadShows()
    }

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, attempt, catalog])

  function handleSearchChange(text) {
    setSearchText(text)
    // Spaces around the query do not change it, so its results stay valid.
    if (text.trim() !== query) setOutcome(null)
  }

  function handleRetry() {
    // The retry button is about to unmount, so keep focus on a stable element.
    mainRef.current.focus()
    setOutcome(null)
    setAttempt((current) => current + 1)
  }

  function handleOpenDetails(show, opener) {
    openerRef.current = opener
    setSelectedShow(show)
  }

  function handleCloseDetails() {
    setSelectedShow(null)
    // Safari does not focus a clicked button, so the browser cannot be relied
    // on to return focus to the card.
    openerRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <h1 className="text-2xl font-bold">ShowShelf</h1>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6"
      >
        <SearchField value={searchText} onChange={handleSearchChange} />

        {/* Always mounted so screen readers announce changes to its content. */}
        <div role="status">
          {status === 'loading' && (
            <div className="flex flex-col items-center gap-4 py-24 text-slate-600 dark:text-slate-400">
              <span
                aria-hidden="true"
                className="size-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400"
              />
              Loading shows…
            </div>
          )}
          {status === 'success' && !nothingFound && (
            <p className="sr-only">{loadedMessage}</p>
          )}
          {nothingFound && (
            <p className="py-24 text-center text-lg wrap-break-word">
              No shows found for "{query}"
            </p>
          )}
        </div>

        {status === 'error' && (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p role="alert" className="text-lg">
              Couldn't load shows. Please try again.
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'success' && !nothingFound && (
          <ShowGrid shows={shows} onOpen={handleOpenDetails} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-sm dark:border-slate-800 dark:bg-slate-900">
        <a
          href="https://www.tvmaze.com"
          className="text-indigo-700 underline hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200"
        >
          Data from TVmaze
        </a>
      </footer>

      {selectedShow && (
        <ShowDetails show={selectedShow} onClose={handleCloseDetails} />
      )}
    </div>
  )
}
