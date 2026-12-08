import { useId } from 'react'

export default function SearchField({ value, onChange }) {
  const inputId = useId()

  return (
    <div className="mb-6 max-w-md">
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
        Search shows
      </label>
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        className="w-full rounded-lg border border-slate-400 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-500 dark:bg-slate-900 dark:focus-visible:outline-indigo-400"
      />
    </div>
  )
}
