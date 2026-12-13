# Lock In Club

**Become your own muse.** A bilingual (English and Brazilian Portuguese) wellness club for habits,
movement and reflection, designed as a little desktop operating system.

![Opening apps on the Lock In Club desktop](docs/demos/desktop-tour.webp)

> A front-end prototype built while learning React and Go. Accounts and data live in your browser;
> the sign-in is a mock and is **not** production security. The Go backend is not built yet.

## Demo: logging a workout

![Logging a Pilates session, ticking a habit and checking progress](docs/demos/log-a-workout.webp)

## A look around

### Fitness Tracker

![Fitness Tracker with its photo banner, log form and workout history](docs/screenshots/fitness-tracker.webp)

| Habit tracker | In Portuguese |
| --- | --- |
| ![Weekly habit table](docs/screenshots/habit-tracker.webp) | ![Habit table in Brazilian Portuguese](docs/screenshots/portuguese.webp) |

### The desktop

| Lock screen | Home |
| --- | --- |
| ![Lock screen](docs/screenshots/lock-screen.webp) | ![Desktop with app icons, widgets and floral calendar](docs/screenshots/desktop.webp) |

### Apps

| My Walking Club | My Workout Shelf |
| --- | --- |
| ![Daily step ring and walk gallery](docs/screenshots/walking-club.webp) | ![Workout covers on a shelf](docs/screenshots/workout-shelf.webp) |
| **My Shelf** | **Playground** |
| ![Cover gallery of music, books and films](docs/screenshots/my-shelf.webp) | ![Games that unlock with daily rituals](docs/screenshots/playground.webp) |
| **Journal and weekly reflection** | **Goals and vision board** |
| ![Journal window](docs/screenshots/journal.webp) | ![Goals window](docs/screenshots/goals.webp) |

### On a phone

<p>
  <img src="docs/screenshots/mobile-desktop.webp" alt="Desktop on a phone" width="260">
  <img src="docs/screenshots/mobile-tracker.webp" alt="Fitness Tracker on a phone" width="260">
</p>

_Screenshots use invented sample data for a fictional member. New accounts start empty._

## What it does

- **Rituals and challenges:** daily habits, water, sleep and a December challenge.
- **Fitness Tracker:** workout log with edit and delete, habit table, progress and this week's sessions.
- **Walking Club:** a daily step goal, forgiving streaks, rest days and a walk gallery.
- **Workout Shelf:** sets, weights, rest timer and a weekly schedule.
- **My Shelf:** music, books, films and concerts, with suggestions.
- **Journal, goals, profile and invites**, private by default.
- **Playground:** chess, a synthesiser and art puzzles that unlock as you complete rituals.
- **Two languages**, with dates and numbers formatted for each.

## Run it

Needs Node.js 22 or newer.

```bash
git clone https://github.com/beatrizCi/lock-in-club.git
cd lock-in-club/frontend
npm install
npm run dev
```

Open the address Vite prints. To try it without registering, sign in as `clara@lockin.example`
(English) or `marina@lockin.example` (Portuguese) with the password `demo-club-2026`.
These are fictional accounts that exist only in your browser.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check and production build |
| `npm run lint` | ESLint |

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, react-i18next, Motion and chess.js.

```text
frontend/src/
  api/         types and the client interface, with a browser-only mock
  lib/         pure rules: dates, progress, walking, journal
  content/     fixed catalogues
  state/       session and theme
  components/  shared UI and the desktop shell
  features/    one folder per area
  pages/       one file per screen or window
```

Screens talk only to `api`, so a Go (`net/http`) and PostgreSQL backend can replace the mock without
rewriting them. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Not done yet

- Go backend, database and real authentication.
- The workout programme's exercises and videos; members enter their own for now.

## Picture credits

The paintings, city and walking photographs come from Wikimedia Commons (public domain or CC0), with
sources recorded in [puzzles.ts](frontend/src/content/puzzles.ts) and [walks.ts](frontend/src/content/walks.ts).
Other covers, icons and photographs are placeholders for this learning project; rights stay with their owners.
