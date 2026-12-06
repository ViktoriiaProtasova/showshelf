import { useEffect, useRef, useState } from 'react'
import { fetchShows } from './api/tvmaze.js'
import ShowGrid from './components/ShowGrid.jsx'

export default function App() {
  const [status, setStatus] = useState('loading')
  const [shows, setShows] = useState([])
  const [attempt, setAttempt] = useState(0)
  const mainRef = useRef(null)

  // Changing `attempt` re-runs the request.
  useEffect(() => {
    const controller = new AbortController()

    async function loadShows() {
      try {
        const data = await fetchShows(controller.signal)
        if (controller.signal.aborted) return
        setShows(data)
        setStatus('success')
      } catch (error) {
        // An aborted request is a cleanup, not a failure.
        if (controller.signal.aborted) return
        console.error(error)
        setStatus('error')
      }
    }

    loadShows()

    return () => controller.abort()
  }, [attempt])

  function handleRetry() {
    // The retry button is about to unmount, so keep focus on a stable element.
    mainRef.current.focus()
    setStatus('loading')
    setAttempt((current) => current + 1)
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <h1 className="mx-auto max-w-7xl px-4 py-5 text-2xl font-bold sm:px-6">
          ShowShelf
        </h1>
      </header>

      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6"
      >
        {/* Always mounted so screen readers announce changes to its content. */}
        <div role="status">
          {status === 'loading' && (
            <div className="flex flex-col items-center gap-4 py-24 text-slate-600">
              <span
                aria-hidden="true"
                className="size-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"
              />
              Loading shows…
            </div>
          )}
          {status === 'success' && <p className="sr-only">Shows loaded</p>}
        </div>

        {status === 'error' && (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <p role="alert" className="text-lg">
              Couldn't load shows. Please try again.
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'success' && <ShowGrid shows={shows} />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-sm">
        <a
          href="https://www.tvmaze.com"
          className="text-indigo-700 underline hover:text-indigo-900"
        >
          Data from TVmaze
        </a>
      </footer>
    </div>
  )
}
