import { useState } from 'react'

const EMPTY_VALUE = '–'

export default function ShowCard({ show, onOpen }) {
  const [posterFailed, setPosterFailed] = useState(false)
  const posterUrl = show.image?.medium
  const genres = show.genres?.join(', ') || EMPTY_VALUE
  // `premiered` is an ISO date string such as "2013-06-24".
  const year = show.premiered?.slice(0, 4) || EMPTY_VALUE
  const rating = show.rating?.average

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 outline-offset-2 outline-indigo-600 hover:shadow-md has-[button:focus-visible]:outline-2 dark:bg-slate-900 dark:ring-slate-800 dark:outline-indigo-400">
      {posterUrl && !posterFailed ? (
        <img
          src={posterUrl}
          alt={show.name}
          loading="lazy"
          onError={() => setPosterFailed(true)}
          className="aspect-[5/7] w-full bg-slate-200 object-cover dark:bg-slate-800"
        />
      ) : (
        <div className="flex aspect-[5/7] w-full items-center justify-center bg-slate-200 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          No poster
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-snug wrap-break-word">
          {/* The ::after layer makes the whole card clickable. The card itself
              shows the focus ring. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => onOpen(show, event.currentTarget)}
            className="w-full cursor-pointer text-left outline-none after:absolute after:inset-0"
          >
            {show.name}
          </button>
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{genres}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
          <span className="text-slate-600 dark:text-slate-400">{year}</span>
          <span className="font-medium">
            <span aria-hidden="true" className="text-amber-500">
              ★
            </span>{' '}
            <span className="sr-only">Rating</span>{' '}
            {rating ?? (
              <>
                <span aria-hidden="true">{EMPTY_VALUE}</span>
                <span className="sr-only">Not rated</span>
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  )
}
