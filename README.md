# CineVault

CineVault is a React and TypeScript coursework project for organising a personal Marvel movie and television collection. It uses Vite, React Router, Zustand, and local browser storage for its demo data changes.

## Run locally

Use Node.js and npm, then install the dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The app uses `HashRouter`, so its routes use a `#` in the URL and work with static hosting such as GitHub Pages.

## Features

- Browse, search, and filter the movie collection by status and MCU category.
- Add, edit, delete, and change a movie's Watched or Watchlist status.
- Open movie details, including poster, director, description, rating, and status.
- Browse, search, and filter the separate Marvel Series collection.
- Add, edit, delete, and change a series' overall status.
- Track watched episodes, see season and series progress, and continue to the next unwatched episode.
- View loading, error, empty, and form validation states.
- Use a simulated local login and registration flow with protected application routes.

Movie CRUD changes are saved in browser `localStorage` under `cinevault.movies.v1`. Series changes and episode progress use `cinevault.series.v1`. These are browser-side demo stores, not a shared backend; clearing browser storage removes those changes.

## Project structure

- `src/pages/` contains route-level pages.
- `src/components/` contains shared cards, forms, poster rendering, and route guards.
- `src/layouts/AppLayout.tsx` contains the shared authenticated application shell and navigation.
- `src/services/` loads each JSON collection and provides typed collection operations.
- `src/stores/` contains shared Zustand state for movies, series, and the demo auth session.
- `src/types/` defines the Movie and TVSeries data shapes.
- `public/data/` contains the initial movie and series datasets.

Reusable UI includes `MoviePoster` across movie and series cards/details, the same movie and series form components for their add and edit flows, and the shared brand/navigation pieces in both desktop and mobile layout areas.

The `movies.json` and `series.json` datasets are separate. The movie service uses `movies.json` as initial data and then reads/writes demo changes in local storage. The series service follows the same initial-data pattern for `series.json` and stores episode progress with the series records.

## Data structure

Each movie record follows the `Movie` interface in `src/types/movie.ts` and contains `id`, `title`, `year`, `genre`, `director`, `description`, `poster`, `rating`, `status`, and `dateAdded`. `rating` can be a number or `null`; `status` is `Watchlist` or `Watched`; `dateAdded` is an ISO date string.

Each television record follows `TVSeries` in `src/types/series.ts` and contains `id`, `title`, `releaseYear`, `description`, `poster`, `numberOfSeasons`, `status`, and `seasons`. Each season contains its season number, release year, status, and an `episodes` array. Episodes have an episode number and an individual `watched` boolean.

## Simulated authentication limits

The registration form validates a full name, email address, password length, and matching confirmation. For this demonstration, it does not create a real account. Login accepts a valid email address and a password of at least eight characters; it does not verify the password against a user database.

The Zustand auth store persists the demo user's name and email plus the fixed marker token `cinevault-demo-token` under `cinevault.demo-auth.v1`. The password remains in temporary form state and is never saved. The token is public demo state, not a secret or a credential. The route guards run in the browser only.

Client-side authentication and `localStorage` are not secure production authentication: users can inspect or change local storage and bypass client-side checks. Do not enter a real password or sensitive information. A production system would verify credentials on a backend over HTTPS, issue and validate a protected session, and enforce authorization on the server for every protected data operation.

## Checks

```bash
npm run build      # TypeScript check and production bundle
npm run lint       # ESLint
npm run test       # Run the Vitest test suite once
npm run test:watch # Run Vitest in watch mode
```

## AI usage declaration

AI assistance (OpenAI ChatGPT/Codex) was used during development to inspect the project, suggest and refine code, help diagnose issues, and prepare documentation and tests. The resulting work was reviewed and checked with the project's build, lint, and test commands. This declaration describes the AI assistance used in this repository; follow any additional wording or submission format required by the course.
