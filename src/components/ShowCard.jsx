import { useState } from 'react'

const EMPTY_VALUE = '–'

export default function ShowCard({ show }) {
  const [posterFailed, setPosterFailed] = useState(false)
  const posterUrl = show.image?.medium
  const genres = show.genres?.join(', ') || EMPTY_VALUE
  // `premiered` is an ISO date string such as "2013-06-24".
  const year = show.premiered?.slice(0, 4) || EMPTY_VALUE
  const rating = show.rating?.average

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      {posterUrl && !posterFailed ? (
        <img
          src={posterUrl}
          alt={show.name}
          loading="lazy"
          onError={() => setPosterFailed(true)}
          className="aspect-[5/7] w-full bg-slate-200 object-cover"
        />
      ) : (
        <div className="flex aspect-[5/7] w-full items-center justify-center bg-slate-200 text-sm text-slate-600">
          No poster
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-snug wrap-break-word">{show.name}</h2>
        <p className="text-sm text-slate-600">{genres}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
          <span className="text-slate-600">{year}</span>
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
