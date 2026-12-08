import { useEffect, useId, useRef, useState } from 'react'
import htmlToText from '../utils/htmlToText.js'

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400'

function formatYears({ premiered, ended }) {
  // Both dates are ISO strings such as "2013-06-24".
  const startYear = premiered?.slice(0, 4)
  const endYear = ended?.slice(0, 4)
  if (!startYear || !endYear || startYear === endYear) return startYear
  return `${startYear} – ${endYear}`
}

// Returns only the rows that have a value, so no label is left without data.
function getDetailRows(show) {
  const rating = show.rating?.average
  const episodeMinutes = show.runtime || show.averageRuntime

  return [
    ['Genres', show.genres?.join(', ')],
    ['Status', show.status],
    ['Years', formatYears(show)],
    // As text, so that the filter below keeps a rating of 0.
    ['Rating', typeof rating === 'number' && String(rating)],
    ['Language', show.language],
    ['Network', show.network?.name],
    ['Streaming', show.webChannel?.name],
    ['Episode length', episodeMinutes && `${episodeMinutes} min`],
  ].filter(([, value]) => Boolean(value))
}

function Poster({ show }) {
  const [failedUrls, setFailedUrls] = useState([])
  // The small poster is already loaded for the card, so it fills the place
  // while the large one loads on top of it.
  const urls = [show.image?.medium, show.image?.original].filter(
    (url) => url && !failedUrls.includes(url),
  )

  return (
    <div className="relative mx-auto aspect-[5/7] w-2/3 max-w-80 shrink-0 overflow-hidden rounded-lg bg-slate-200 text-sm text-slate-600 sm:mx-0 sm:w-72 md:w-80 dark:bg-slate-800 dark:text-slate-300">
      {urls.length === 0 && (
        <div className="flex size-full items-center justify-center">
          No poster
        </div>
      )}
      {urls.map((url, index) => (
        <img
          key={url}
          src={url}
          // Only the top image is described, so the name is not read twice.
          alt={index === urls.length - 1 ? show.name : ''}
          onError={() => setFailedUrls((current) => [...current, url])}
          className="absolute inset-0 size-full object-cover"
        />
      ))}
    </div>
  )
}

export default function ShowDetails({ show, onClose }) {
  const dialogRef = useRef(null)
  // Whether the last mouse press both started and ended on the backdrop.
  const pressedBackdropRef = useRef(false)
  const titleId = useId()

  const rows = getDetailRows(show)
  const summary = htmlToText(show.summary)
  const hasSafeSite = /^https?:\/\//i.test(show.officialSite ?? '')

  useEffect(() => {
    const dialog = dialogRef.current
    // There is no close() in the cleanup: StrictMode runs effects twice, and
    // the late `close` event would dismiss the dialog right after it opens.
    if (!dialog.open) dialog.showModal()
  }, [])

  // Stop the page from scrolling, and fill the place of its scrollbar so that
  // the content does not shift.
  useEffect(() => {
    const root = document.documentElement
    const { overflow, paddingRight } = root.style
    const scrollbarWidth = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    root.style.paddingRight = `${scrollbarWidth}px`

    return () => {
      root.style.overflow = overflow
      root.style.paddingRight = paddingRight
    }
  }, [])

  // The dialog has no padding or border and its content fills it, so only
  // the backdrop can be the target itself.
  function handleMouseDown(event) {
    pressedBackdropRef.current = event.target === event.currentTarget
  }

  function handleMouseUp(event) {
    if (event.target !== event.currentTarget) pressedBackdropRef.current = false
  }

  function handleClick(event) {
    // Dragging between the content and the backdrop, in either direction, also
    // clicks the dialog, so the target of the click alone is not enough.
    if (event.target === event.currentTarget && pressedBackdropRef.current) {
      dialogRef.current.close()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-xl bg-white text-slate-900 shadow-xl ring-1 ring-slate-200 backdrop:bg-slate-950/70 open:flex dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-800"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-4 sm:px-6 dark:border-slate-800">
          <h2
            id={titleId}
            className="min-w-0 text-xl font-bold wrap-break-word"
          >
            {show.name}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current.close()}
            className={`shrink-0 cursor-pointer rounded-lg border border-slate-400 p-2 hover:bg-slate-100 dark:border-slate-500 dark:hover:bg-slate-800 ${FOCUS_RING}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Focusable, so that the keyboard can scroll a long description. */}
        <div
          role="region"
          aria-labelledby={titleId}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:p-6 dark:focus-visible:outline-indigo-400"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Poster show={show} />

            <div className="flex min-w-0 flex-1 flex-col items-start gap-4 wrap-break-word">
              {rows.length > 0 && (
                <dl className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                  {rows.map(([label, value]) => (
                    <div key={label} className="col-span-2 grid grid-cols-subgrid">
                      <dt className="text-slate-600 dark:text-slate-400">
                        {label}
                      </dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {hasSafeSite && (
                <a
                  href={show.officialSite}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Keeps the sr-only text inside the link when scrolling.
                  className={`relative rounded-sm text-sm text-indigo-700 underline hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200 ${FOCUS_RING}`}
                >
                  Official site
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}

              {summary && (
                <p className="w-full leading-relaxed whitespace-pre-line">
                  {summary}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}
