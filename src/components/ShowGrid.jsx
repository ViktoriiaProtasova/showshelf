import ShowCard from './ShowCard.jsx'

export default function ShowGrid({ shows, onOpen }) {
  return (
    // Safari with VoiceOver drops list semantics when list-style is none.
    <ul
      role="list"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5"
    >
      {shows.map((show) => (
        <li key={show.id}>
          <ShowCard show={show} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}
