# Lock In Club: architecture and decisions

## Run it

    cd frontend
    npm install
    npm run dev            # development server
    npm run build          # normal production build (dist/)
    npm run build:preview  # one self-contained HTML file (dist-preview/)
    npm run lint

Demo members: `clara@lockin.example` (English) and `marina@lockin.example`
(Portuguese), password `demo-club-2026`.

## Folders (frontend/src)

| Folder | What lives there | May depend on |
|---|---|---|
| `api/` | Contract (`types.ts`), mock implementation, one export point | `lib`, `content` |
| `state/` | `session.tsx`: who is signed in, language, toasts | `api`, `i18n` |
| `lib/` | Pure functions: dates, progress, formatting, validation | types only |
| `content/` | Ids of activities, exercises, habits, challenge dates; example shelf records | types only |
| `i18n/` | `en.json`, `pt-BR.json`, setup, typed keys | `lib` |
| `components/` | `os/` desktop, windows, clock, widgets; `art/` icons; `ui/` forms and cards; `layout/` route guards | |
| `features/dashboard/` | The journal panels shown inside windows | |
| `features/shelf/` | Shelf details, filter, suggestions, editor | |
| `features/walking/` | Ring, logger, gallery, chart, calendar, statistics | |
| `features/workouts/` | Workout covers, details, session, sets, timer, schedule | |
| `pages/` | One screen per route: `public/`, `auth/`, `app/` | everything above |

## The desktop design

The look follows a computer desktop: a lock screen, a wallpaper, a menu bar, app
icons, widgets, a dock and windows.

- **A window is a route.** `/journal` is the desktop with the journal window open,
  so the back button and bookmarks work. See the nested route in `App.tsx`: the
  parent renders `Desktop`, and `<Outlet />` renders the window over it.
- **`inert`** on the desktop keeps keyboard focus inside the open window.
- **Themes are CSS variables.** `data-theme` swaps the wallpaper and accent
  colours in `index.css`; no component needs to know which theme is on.
- **Dragging** uses pointer events and pointer capture (`os/AppWindow.tsx`).

The earlier scrapbook design is saved in `backup-scrapbook-design/`.

**Minimise** is owned by the desktop (`os/minimise.ts`), because the desktop has
to drop `inert` while its window is hidden. It stores which visit
(`location.key`) was minimised, so opening the app again shows it with no extra
code. The window is hidden, not unmounted, so half-typed text survives.

## The Shelf

    pages/app/Shelf.tsx          holds state, talks to the API
      os/AppWindow             close, minimise, maximise, drag
        os/WindowControls
      features/shelf/CategoryFilter
      features/shelf/MediaShelf  the shelf's covers
        components/CoverShelf    scrolling, dragging, looping, keyboard
        features/shelf/MediaCover
      features/shelf/MediaDetails
      features/shelf/SuggestionForm, SuggestionList
      features/shelf/CollectionEditor
    api/types.ts                 MediaItem, Suggestion
    content/exampleMedia.ts      sample records

**Discriminated union.** `MediaItem` is four types told apart by `kind`. Inside
`switch (item.kind)` TypeScript knows that a book has an `author` and a concert
has a `venue`. Add a fifth kind and the build fails wherever you forgot it (try
it on `creatorOf` in `features/shelf/media.ts`).

**Who sees what.** Each member's collection is private and part of their
`Account`; until they change something they see the samples. Visitors see the
samples, read-only. Suggestions are the only shared data: anyone can send one,
and the response says `mine`, never who sent it.

**Let the browser do the work.** Scrolling, touch momentum and snapping are
native CSS (`snap-x`, `snap-center`). Pointer Events are used only for mouse
dragging, and Motion adds the momentum after a flick. The loop draws the list
three times and, once scrolling stops, jumps back to the identical middle copy.
The copies are `aria-hidden`, so a screen reader meets each record once.

**State or ref?** In `CoverShelf`, the centred index is state (it changes what is
drawn) and also a ref (scroll handlers need the latest value at once). Drag
positions are only refs: they change 60 times a second and draw nothing.

**Cover art** is loaded from Apple's catalogue and Open Library, so it needs a
connection; the title shows underneath until it arrives. Album and book covers
belong to their publishers: check the terms before launching publicly. The
posters in `public/shelf/` are public domain.

**Go endpoints to build:**

    GET    /api/collection                 the signed-in member's records
    PUT    /api/collection/{id}            add or replace one
    DELETE /api/collection/{id}
    PUT    /api/collection/order
    GET    /api/suggestions                public
    POST   /api/suggestions                public: rate limit, cap length
    DELETE /api/suggestions/{id}           only your own

In PostgreSQL, one `media_items` table with a `kind` column, the shared columns,
and a `details jsonb` column is enough; validate `details` per kind in Go. A
public endpoint will attract spam, so plan moderation. In the prototype,
suggestions live in one browser's `localStorage` and are not really shared.

## My Walking Club

    pages/app/WalkingClub.tsx    selected date, API calls
      os/AppWindow
      features/walking/StepProgressRing
      features/walking/StepLogger
      features/walking/WalkingGallery -> components/CoverShelf
      features/walking/WalkingStatistics
      features/walking/WeeklyStepsChart, WalkingCalendar
    features/walking/WalkingToday  shown in Workouts and Progress
    lib/walking.ts                 distance, streaks, statistics
    content/walks.ts               the six photographs

**One state, many views.** The window holds only the selected date. Ring, form,
chart and calendar all read the same account, so editing a day updates them all.
This is "lifting state up": the chart and calendar call `onSelect` and the parent
decides what changes.

**Generic component.** `CoverShelf<T extends { id: string }>` knows nothing about
albums or walks. The parent passes `label` and `renderCover` (a "render prop").

**Each day stores its own goal.** Raising the goal today cannot turn last week's
reached days into missed ones. Statistics are derived, never stored.

**Streaks forgive.** Rest days are skipped, one missed day is overlooked, two in
a row start again. Today is not "missed" until it is over. See `walkingStats`.

**Walking and workouts stay separate.** Steps live in `account.walking` and never
create a workout. The one link is `movementOn` in `lib/progress.ts`: for the daily
movement habit, 100 steps count as about 1 minute. If a walk is also logged as a
workout, only the larger of the two is used, so it is not counted twice. Because
movement is one of the daily rituals, steps can help complete a day.

**Estimates.** Distance is steps x step length (75 cm unless changed). It is
labelled as an estimate.

**Devices later.** A browser cannot read Apple Health or Health Connect; that
needs a native iOS or Android app, or a wearable maker's web API, which then
sends steps to the Go server. Each day already has a `source`. When importing,
store one row per source and pick one per day; never add sources together, since
a watch and a phone count the same steps. Nothing is connected today.

**Go endpoints and tables:**

    GET    /api/walking                  settings and days (?from=&to=)
    PATCH  /api/walking/settings
    PUT    /api/walking/days/{date}      set steps or rest
    POST   /api/walking/days/{date}/add  add steps in one SQL statement
    DELETE /api/walking/days/{date}

    CREATE TABLE step_days (
      user_id uuid    NOT NULL REFERENCES users ON DELETE CASCADE,
      day     date    NOT NULL,
      source  text    NOT NULL DEFAULT 'manual',
      steps   integer NOT NULL CHECK (steps BETWEEN 0 AND 100000),
      goal    integer NOT NULL CHECK (goal BETWEEN 1000 AND 100000),
      rest    boolean NOT NULL DEFAULT false,
      PRIMARY KEY (user_id, day, source)
    );

The server cannot know the member's "today" from its own clock. Send the date
from the browser and store the member's time zone to check it.

## My Workout Shelf

    pages/app/WorkoutShelfApp.tsx   selected cover, open session, API calls
      os/AppWindow
      features/workouts/WorkoutShelf     -> components/CoverShelf, ShelfCover
      features/workouts/WorkoutDetails   -> components/ShelfDetails
      features/workouts/WorkoutSession
        ExerciseLogger -> SetTracker
        RestTimer, ExercisePlanForm
      components/TwoColumns
        features/workouts/WorkoutProgress, WeeklySchedule
      features/dashboard/Training: WeightLog

**Reused as it was:** `CoverShelf` (all the scrolling behaviour), `DesktopIcon`,
`AppDock`, `WindowControls`, the form fields, `WeightLog` and `WalkingToday`.

**Extracted, and why:**

- `ShelfCover`: three shelves need covers of one size. Each decides only what
  goes inside (album art, a photograph, a magazine masthead).
- `ShelfDetails`: the same centred text under all three shelves.
- `TwoColumns`: the layout of the suggestions section, now used twice.
- `AppWindow` is `WindowFrame` renamed, with a closing animation added.

The rule used: extract when a second real use appears, not before. The shelves
share layout and behaviour; their data and actions stay in their own features.

**Definitions and records are separate.** `content/workoutProgramme.ts` is what
everyone sees. `account.training` is what one member did. Records refer to
definitions by id, so correcting an exercise name keeps its weight history.

**The programme is not in the app yet.** `exercises`, `videoUrl` and `SCHEDULE`
are empty. Members can enter their own until they are filled in; the file has
an example. Once filled, the file wins over what a member typed.

**Finishing a workout** records a session, adds it to the workout log (so it
counts towards daily movement: strength, Pilates, or walking for recovery) and
copies completed sets into the weight log.

**Rest timer:** it stores the end time, not a countdown, so a throttled
background tab cannot make it drift.

**Go side.** Keep definitions and records apart in the database too:

    workouts(id, kind, minutes, video_url)        -- seeded, read only
    exercises(id, workout_id, position, name, sets, reps)
    sessions(id, user_id, workout_id, day, minutes, finished_at)  -- NULL while active
    session_sets(session_id, exercise_id, set_no, kg, reps, done)
    exercise_notes(user_id, exercise_id, note)

    GET  /api/workouts
    PUT  /api/sessions/{id}/exercises/{exercise}/sets/{n}
    POST /api/sessions/{id}/finish

`finish` must run in one transaction: session, log entry and sets all or
nothing. In Go: `tx, err := db.BeginTx(ctx, nil)`, `defer tx.Rollback()`,
then `return tx.Commit()`. Define small interfaces where they are used, for
example `type sessionStore interface { Finish(ctx context.Context, ...) error }`
in the handler's package, so handlers can be tested without a database.

## The playground

Unlock rules are pure functions in `lib/playground.ts`: one completed day opens
the playground, then each task finished today opens one game. They are checked in
the browser only, so anyone can cheat; the Go server would need to check them if
that ever matters. Puzzle answers are in the client code for the same reason.

## React ideas worth studying

1. **One source of truth.** `SessionProvider` holds the whole signed-in
   `Account`. Pages call `run(api.something())`, the API returns the new account,
   and React re-renders. No component keeps its own copy of records.
2. **Derived data is not stored.** "Day complete", statistics and achievements
   are calculated in `lib/progress.ts`. They cannot drift out of date.
3. **Keys reset state.** `<Routes key={account.user.id}>` throws away form state
   when another member signs in. The same trick replays the onboarding animation.
4. **Stable identities matter in effects.** The session effect must run once.
   `useTranslation()` returns a new `i18n` object after each language change, so
   using it there re-ran the effect and reverted the language. The fix imports
   the i18n instance directly. See `adopt` in `state/session.tsx`.
5. **Container queries.** Layouts use `@3xl:` and `@5xl:`, which measure the app
   container instead of the window. That is why the phone preview is faithful.
6. **Semantic HTML first.** Native `dialog`, `fieldset`, `progress`, `table` and
   real checkboxes give keyboard and screen reader support with little code.

## Translations

- TypeScript checks `t('…')` keys (`i18next.d.ts`).
- A key missing from `pt-BR.json` fails the type check (`satisfies typeof en`).
- Data stores ids (`pilates`), never translated names, so switching language
  also translates old records. Text a member writes is left as written.
- Dates and numbers go through `Intl` (`lib/format.ts`). Native date pickers
  follow the browser's language, not the app's.

## The mock API

`ApiClient` in `api/types.ts` is the seam. The UI imports `api` from `api/` and
does not know it is fake. No method takes a user id: identity comes from the
session, as it will on the server.

**It is not security.** Data sits in `localStorage`, readable and editable by
anyone using the browser. Passwords are never stored. Members created in the
prototype can "log in" with any password of 8 or more characters, and "reset
password" changes nothing. Emails are not sent. Invitation links are not real.

## Go backend plan

Start small and split packages only when a file gets hard to read.

    backend/
      cmd/api/main.go        config, database, routes, graceful shutdown
      internal/auth/         Argon2id, sessions, CSRF, email tokens
      internal/journal/      days, workouts, sets, goals, entries
      internal/profile/      profile, preferences, photos, export, deletion
      migrations/            plain SQL

**Routing** with `net/http` alone:

    mux.HandleFunc("POST /api/register", h.register)
    mux.HandleFunc("POST /api/sessions", h.login)
    mux.HandleFunc("DELETE /api/sessions/current", h.logout)
    mux.Handle("PUT /api/days/{date}", requireUser(h.putDay))
    mux.Handle("DELETE /api/workouts/{id}", requireUser(h.deleteWorkout))

**Data isolation.** Middleware reads the session cookie and puts the user id in
the request context. Every query filters by it:

    DELETE FROM workouts WHERE id = $1 AND user_id = $2

Return 404 when no row matches, so ids of other members are not revealed. Write
a test with two users for every endpoint.

**Security checklist**

- Argon2id (`golang.org/x/crypto/argon2`), random salt per password, parameters
  stored with the hash, constant-time comparison.
- Session id from `crypto/rand`; store only its hash. Cookie `HttpOnly`,
  `Secure`, `SameSite=Lax`. New session at login; revoke all on password change.
- CSRF protection on every state-changing request. Go 1.25+ has
  `http.CrossOriginProtection`.
- Verification and reset tokens: single use, short lived, stored hashed.
- Same response whether or not an email exists (forgot password).
- Rate limit login, registration and reset. Cap body sizes with
  `http.MaxBytesReader`.
- Photos: check the real content type, re-encode, strip location metadata,
  serve only to their owner.

**Core tables:** `media_items`, `suggestions`, `users`, `sessions`, `email_tokens`, `profiles`, `journeys`,
`challenges`, `days` (primary key `user_id, date`), `workouts`, `exercise_sets`,
`goals`, `journal_entries`, `reflections`, `routines`, `important_dates`,
`invites`. Every member table has `user_id` with `ON DELETE CASCADE`.

**Contract changes to expect.** The mock returns the whole `Account` after each
change. That is simple but wasteful; the Go API can return only the changed
resource once the client keeps a cache. Add a fetch-based `httpClient`, export it
from `api/index.ts`, and swap `HashRouter` for `BrowserRouter`.

## Choices made where the brief was silent

- December challenge: 1 to 30 December 2026.
- A completed day means movement, water, sleep and every personal habit are met.
- Movement is counted from logged workouts.
- No club workout programmes exist yet. Members save their own routines.
- The five mini challenges are placeholders; edit them in the translation files.
- Icons are photos from `public/icons/` where one exists, otherwise drawings, in
  `components/art/Icons.tsx`.
- Sample films have no rating and sample books are "to read": nothing is made up
  about the owner.

## Before real members join

Build the Go backend, replace the placeholder legal text, have a native speaker
review the Portuguese, test with a screen reader, and remove `PreviewBar`.
There are no automated tests in the project yet; `lib/progress.ts` is the best
place to start (add Vitest).

## Fitness journal (/training)

`features/journal/FitnessJournal` owns only screen state (view, period, the row being edited).
Records stay in the signed-in account, so there is one copy of each fact:

| Shown in the journal | Read from | Written through |
| --- | --- | --- |
| History | `account.workouts` | `addWorkout`, `updateWorkout`, `removeWorkout` |
| Habits: water, sleep, protein, check-in, mini | `account.days` | `updateDay` |
| Habits: workout, steps | workouts, Walking Club (`lib/walking`) | read only |
| Week's sessions | `training.schedule`, `training.sessions` | finished in My Workout Shelf |

Pure rules (periods, habit completion) are in `lib/journal.ts`. Pictures are static files in
`public/images/fitness-journal/`, addressed with `import.meta.env.BASE_URL`.

### Go endpoints this needs

The user always comes from the session cookie, never from the URL or body.

| Method and path | Client call |
| --- | --- |
| `POST /api/workouts` | `addWorkout` |
| `PUT /api/workouts/{id}` | `updateWorkout` |
| `DELETE /api/workouts/{id}` | `removeWorkout` |
| `PATCH /api/days/{date}` | `updateDay` |
| `PATCH /api/walking` | `updateWalking` |

With `net/http` these are patterns such as `mux.HandleFunc("PUT /api/workouts/{id}", h)`, reading
`r.PathValue("id")`. In PostgreSQL, update and delete must filter on `id` AND `user_id`.
Finishing a session should replace that day's session and its workout in one transaction.

