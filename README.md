# ShowShelf

A TV show catalog built on data from [TVmaze](https://www.tvmaze.com).

This project was made as homework for a course on working with an AI coding agent, and [NOTES.md](NOTES.md) documents the prompt, plan, review and testing of each feature.

## Features

- **Catalog**: a responsive grid of cards with the poster, title, genres, premiere year and rating of each show.
- **Search by title**: results update as you type. Clearing the field brings the catalog back.
- **Light and dark themes**: the page follows the system theme until you pick one with the toggle. Your choice is saved in the browser.
- **Show details**: clicking a card opens a dialog with a larger poster, the description and facts such as status, years, language, network and episode length. It also links to the official site when there is one.

## Tech stack

- React 19
- Vite 8
- Tailwind CSS 4

## Getting started

Vite 8 needs Node.js 20.19+ or 22.12+.

Install the dependencies and start the development server:

```sh
npm install
npm run dev
```

Build for production into `dist`, then preview the build locally:

```sh
npm run build
npm run preview
```

No API key is needed.

## Data source

Show data comes from the [TVmaze API](https://www.tvmaze.com/api), which is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The app credits TVmaze with a link in the footer.

The catalog shows the first page of the TVmaze show list (`/shows?page=0`). Search uses `/search/shows` and is not limited to that page.
