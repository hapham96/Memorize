# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server on :3000
npm run build   # production build
npm run start   # serve production build
npm run lint    # next lint (eslint-config-next)
```

No test framework is configured — there are no test files or test runner in this project.

Env: copy `.env.example` → `.env`. `NEXT_PUBLIC_API_URL` defaults to empty string in `src/lib/api/client.ts`, so all backend calls silently fail without it — which the app tolerates, see below. `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is optional: empty hides the Google button. `NEXT_PUBLIC_GA_MEASUREMENT_ID` is optional: empty disables GA4. All are inlined at build time (Dockerfile `ARG`s; CI passes each from the repository variable of the same name).

### Analytics (GA4)

[src/lib/analytics.ts](src/lib/analytics.ts) is the only file that touches `gtag`; call `trackEvent(name, params)` and never `window.gtag` directly. Every call is a no-op unless the measurement id is a well-formed `G-…` (it is interpolated into an inline script, so a malformed one must not reach it). The root layout inlines a `<head>` bootstrap (defines `gtag`, queues `config`) so events fired during hydration are not dropped; [Analytics](src/components/analytics/Analytics.tsx) loads `gtag.js`. Opening any page with `?internal=1` sets a `localStorage` flag that disables GA in that browser (the team's own traffic); `?internal=0` clears it.

Page views come from GA's enhanced measurement (history changes). Events are kept few on purpose, for the funnel visit → `register_view` → `sign_up` → `add_words` → first review, plus feature use: no per-screen, per-card or Web Vitals events. New-account onboarding (activation funnel: `sign_up` → `study_aim_answered`/`study_aim_skipped` → `start_path_chosen` → `first_session_start` → `first_session_complete`): `study_aim_answered { study_aim, level, daily_goal }`, `start_path_chosen { path: topic|suggested|manual, topic? }`, `starter_words_received { item_count, source: topic|suggested }`, `first_session_start`/`first_session_complete { item_count, seconds_since_signup? }` — `seconds_since_signup` is Time to First Learning, and is only sent in the tab that registered. Day 1/7 retention is GA's own cohort report over `user_id`. Business events: `register_view` (registration form shown), `login`/`sign_up { method }`, `quiz_start` (home run), `practice_start`, `practice_round_complete`, `chain_create`, `chain_practised`, `story_create`, `add_words { count, source: manual|excel }`, `more_words_click`, `more_words_received { item_count }`, `import_sync_result` (backend outcome of an Excel import, not a second count), `export_words`, `battle_open { source: home|invite }`. Turning reminders on: `notification_prompt_shown { variant: permission|home_screen }`, `notification_prompt_accept`, `notification_prompt_later`, `notification_permission { result: granted|denied, source: prompt|home_row|settings }`, `notification_unsupported` (once per account per device, at a moment we would have asked). Where the app runs: the GA4 user property `device_group` (`in_app|ios_browser|ios_installed|android|desktop`, set by `useDeviceReporting` from `src/lib/device.ts`) rides on every event; register it as a user-scoped custom dimension. The same hook tells the backend (`PATCH /users/device`) for the admin's device table. **No PII** in params — no email, name or typed word; `user_id` is the backend's numeric id only. New params must be registered as custom dimensions in GA4 to show in reports.

## Architecture

### Public landing at `/`, the app at `/app`

[src/app/page.tsx](src/app/page.tsx) is a **server-rendered landing page** — the only page search engines index. It carries the Trial Lesson in its hero, the SEO content (features, FAQ mirrored into JSON-LD) and every CTA links to `/app`. `SignedInRedirect` forwards a signed-in visitor (session in localStorage, so only after hydration) and any legacy `/?battle=CODE` invite to `/app`, query string included.

SEO plumbing: site constants (production origin `https://memoraise.pro.vn`; the app itself stays at `https://app.memoraise.pro.vn/app`, title, description) live in [src/lib/site.ts](src/lib/site.ts); `layout.tsx` sets `metadataBase`, Open Graph and the title template; `robots.ts`, `sitemap.ts` and `opengraph-image.tsx` sit next to it. [src/app/app/layout.tsx](src/app/app/layout.tsx) marks `/app` `noindex, follow` — it is **not** disallowed in robots.txt, since a blocked page's `noindex` is never seen. New public pages go into `sitemap.ts`.

### The app: single-page, state-driven, no routing

The entire app is one client component: [src/app/app/page.tsx](src/app/app/page.tsx). Inside it there is no routing. The manifest `start_url`, Battle invite links (`battleInviteLink`) and the service worker's default notification URL all point at `/app`. Navigation is `useState` in that file:

- `session` is `null` → early return renders onboarding or the auth screen (`authView`); **nothing below is reachable signed out**
- `isQueueRun` → the home button's flashcard run; `practiceSitting` → a Free Practice sitting; both are early returns
- `lessonEntry` → the Daily Lesson screens (`LessonFlow`), also an early return
- `activeTab` (`home | learn | stats | profile`; `learn` is the "Luyện tập" tab) → renders the corresponding dashboard

All persistent app state (`allWords`, `userProgress`, `srsMap`, `settings`) is owned by `page.tsx` and threaded to children as props. There is no Context, reducer, or store — new shared state goes in `page.tsx` and gets passed down.

### Daily Lesson

What a new account does each day, and an older one once it picks a grade in Cá nhân ("Đang học"). `GET /lessons/today` drives everything: the server picks every question and grades it, and 409 or 410 means "ask for today's again". `todayLesson.grade` set → Home shows `LessonHomeCard` in place of the run button (`hasPlan`, remembered per account in localStorage so Home does not flash the other button). An account with no grade is asked for it only while `session.showExtras === false`, which older accounts never are. "Để sau" there is remembered per account on the device (`hasSkippedGrade`); Home then asks in a card (`asksGradeAtHome`) and Suggested Words stay hidden. "Để sau" on the theme keeps the server's first theme. GA4: `lesson_grade_skipped`, `lesson_topic_skipped`.

[src/components/lesson/](src/components/lesson/): `LessonFlow` goes grade → theme (lớp 10) or `StudyAimModal` ("Khác") → `LessonScreen` → `LessonEnd`. `LessonQuestionView` only draws a question and takes its strings as a prop, because the Trial Lesson on the landing page uses it too.

The **Trial Lesson** ([TrialLesson.tsx](src/components/landing/TrialLesson.tsx)) grades in the page, with the server's rules (a missed word returns after three others). Its result waits in a cookie on the parent domain ([src/lib/trial.ts](src/lib/trial.ts)), since the landing page and the app are different origins; the account created next claims it once, and signing in to an existing account drops it.

Never name a textbook, a unit or SGK in any of these strings.

### Persistence: localStorage, hydration-safe

[src/lib/storage.ts](src/lib/storage.ts) is the only persistence layer (`memorize_*` keys). Every `load*` returns a default when `typeof window === 'undefined'`, and loading happens in a `useEffect` — in `page.tsx`, or in the owning component's mount effect for the word-library cache below — never at render time. Preserve this pattern or SSR/hydration breaks.

Nothing is seeded. `loadSRSData()` returns `{}` and `loadUserProgress()` returns `createEmptyUserProgress()` on first run — every number the UI shows comes from something the user did. `DEFAULT_USER_PROGRESS` is only a typed placeholder for the tick before `loadAccountState()` runs.

Per-account keys (progress, SRS, custom words, reminders, categories, word library) are suffixed `__u<userId>` via `setStorageScope()`; `AUTH` and `SETTINGS` are global. `loadSRSData()`/`normalizeProgress()` also prune ids matching `/^w\d+$/` — leftovers from the removed bundled dataset.

### SRS: local-first, backend-overwrites

Reviews follow an optimistic dual-source flow. In `handleRateFlashcardWord` ([src/app/app/page.tsx](src/app/app/page.tsx)):

1. `calculateNextSRS()` ([src/lib/srs.ts](src/lib/srs.ts)) computes SM-2 locally and updates state immediately
2. `submitReview()` POSTs to the backend
3. On success, the mapped backend response **overwrites** the local result
4. On failure, the error is caught and logged — the local result stands

**The backend is optional for reads/writes, not for entry.** Sign-in and registration must succeed against the API — there is no offline bypass. Once signed in, every API call site wraps in try/catch and degrades to local data, so a request that fails mid-session never blocks the UI. A 401 clears the session (`client.ts`) and `hydrateFromApi` signs the user out back to the auth screen.

Rating scale is SM-2 quality 0–5 (`ReviewQuality`); `q < 3` resets repetitions. State derives from interval/reps: `interval >= 180` → `mastered` (the server's threshold), `repetitions > 1` → `review`.

#### Due dates come from the cached library

What is due is read off the **cached word library** (see below), which costs a localStorage read:

- A row's `state`/`dueAt` follow its soonest meaning; `reviewDueAt` is the soonest graduated one.
- `hydrateFromApi` in `page.tsx` does the same on account load, and folds each row's `dueAt`/`status` into `srsMap` — **preserving** `userWordId`/`interval`/`repetitions`/`easeFactor`, which only exist locally.
- A review that answers with the new schedule patches the cached row (`patchCachedUserWord`). Free Practice answers don't carry it, so closing a sitting that made a real review drops the cache and re-hydrates.

**The home screen has one main button for new and old words together.** `GET /reviews/queue` ([review-queue-client](src/lib/api/review-queue-client.ts)) returns every due word of any phase; the button reads "Học N từ hôm nay" and every rating goes to `/reviews/queue/:userWordId`. `countQueue` only splits the number for the line under it ("từ mới" / "từ ôn lại"). One run holds at most `RUN_SIZE` (20) words, picked by `nextRun`: to review, then part-learnt, then new. Free Practice never takes a word whose graduated meaning is due (`choices.reviewDueIds`): the tab hides it and links to this run instead. With nothing due it reads "Luyện thêm" (opens the Luyện tập tab), or "Thêm từ mới" for an account with no words. `BottomNav` still shows no badge.

Notifications: the app never raises a system `Notification` itself (the server sends the pushes: a Review Reminder from 19:00 plus a Streak warning at 20:00); it has no in-app reminder either (the home button already says what is due), and asks for permission through `NotificationPrompt` after a finished run, or one left with at least 3 words graded (at most twice, 3 days apart); an iOS browser tab gets 3 add-to-home-screen steps instead, and the iOS home-screen app also asks on opening or signing in to an existing account (never right after sign-up, which has the grade question); after the first popup the home screen also shows a dismissible "Bật nhắc" row while the browser is undecided. In a Daily Lesson the question comes after the third finished word of an account's first lesson, and the iOS steps after its end screen. Suggested Words (`GET`/`POST /starter-words`, `StarterWordsModal`) are for accounts without a Daily Lesson: a home button shown whenever the list still has words the account lacks (a full-width secondary under the run button while words are due, beside "Luyện thêm" once nothing is). Xu (`GET /wallet`) is hidden whenever the server says `enabled: false`.

### Failures are enveloped; successes are not

A rejected request answers with `{ success: false, error: { statusCode, message }, timestamp, path }`. A **successful** one is the raw payload — there is no `{ success: true, data }` wrapper to unwrap, so mappers keep reading the body directly.

[src/lib/api/client.ts](src/lib/api/client.ts) is the only place that knows this. `requestAsync` turns the envelope into an `ApiError` and every caller keeps catching just that:

- `error.message` may be a **string or `string[]`** (validation errors, joined with newlines). The older bare shape (`{ message, error, statusCode }`) is still read as a fallback, since not every route was migrated.
- `error.statusCode` wins over the HTTP status — it is what the backend means. `success: false` is also checked on a **2xx** body, so a failure delivered with a 200 still throws instead of being handed back as a payload.
- The last-resort message is never `response.statusText`: HTTP/2 carries no reason phrase, so it is empty in the browser and `AuthScreen` would print a blank error.
- `isFailureEnvelope` rejects arrays on purpose — `POST /words/bulk` answers with an **array** of per-word `{ headword, success }` results, which is a different `success` with a different meaning (see `BulkAddWordResult`).

A backend rejection is permanent, unlike a network error, so the add-word paths in [AddWordModal](src/components/dashboard/AddWordModal.tsx) split on `err.isNetworkError`: a network failure keeps the silent degrade-to-local close, while a `success: false` (e.g. `422 Word not found` from `POST /words`) holds the modal open and names the reason — the local copy stands, so it reads as "saved here, not synced" and the submit button locks to stop a second local copy.

### Two type systems, bridged by mappers

- [src/types/index.ts](src/types/index.ts) — app domain types (`Word`, `SRSData`, `UserProgress`)
- [src/types/word.ts](src/types/word.ts) — `Backend*`-prefixed wire types matching the API verbatim

[src/lib/api/word-client.ts](src/lib/api/word-client.ts) holds all `map*` functions translating between them. Field names deliberately differ and must be mapped, not passed through:

| Backend | App |
|---|---|
| `easinessFactor` | `easeFactor` |
| `dueAt` | `nextReviewDate` |
| `status` | `state` (**`reviewing` → `review`**) |
| `headword` | `word` |
| `ipaPronunciation` | `ipa` |

Backend responses are sparse relative to `Word`, so mappers take a `fallback?: Partial<Word>` and fill gaps with locally-entered values.

#### One meaning field: `definition`

`Word.vietnamese` is **gone**. It held the same string as `definition` (the backend has one meaning column, and every mapper wrote it to both), and the UI had already settled on `currentMeaning?.definition` with `vietnamese` as a dead fallback. The meaning now lives in `definition` and in `meanings[].definition`, and `getWordMeanings()` ([src/lib/word.ts](src/lib/word.ts)) is what readers go through.

Locally added words used to store the meaning *only* in `vietnamese` — the add form never set `definition` — so `migrateStoredWord()` moves it across on read, in both `loadCustomWords()` and `loadWordLibraryCache()` (the cache holds local-only rows too, via `withLocalOnly`). It runs on read rather than as a one-off rewrite so an older backup is migrated as well; the word-library cache version was **not** bumped, since that would have discarded exactly the rows that need migrating.

#### `status` is read by one function, never cast

The wire status is `new | learning | reviewing | mastered`; `SRSState` is `new | learning | **review** | mastered`. `normalizeSRSState()` in [src/lib/srs.ts](src/lib/srs.ts) owns that one-word difference and is the **only** way a status may enter the app — `BackendWordDefinition.status` stays typed `string` so an unknown value reaches the mapper instead of failing to compile, and an unrecognised one returns `undefined` rather than a guess.

`as SRSState` is the bug this replaced: it wrote `reviewing` into `SRSData.state`, which matches nothing the app compares against — `ReviewDashboard`'s `upcomingCount` (`state === 'review'`), the library status filter, and both status pills all missed every graduated word. Two migrations clean up what those casts persisted: `loadSRSData()` rewrites stored states through the mapper once per device, and `WORD_LIBRARY_CACHE_VERSION` went to **2** so a cached library whose `reviewing` rows were dropped to `undefined` is refetched rather than read.

`GET /reviews/queue` sends no `userId` — the account comes from the bearer token. Each row is a `BackendDueReview` (`BackendUserWord` + an optional embedded `word` carrying `definitions[].examples[]`); `mapBackendWordToWord` turns that into a full `Word`, and `resolveWordForUserWord` prefers it over the local copy, falling back to `createPlaceholderWord` only when the row has no embed and the device has never seen the word. `hydrateFromApi` adopts words the local library is missing — from `GET /words` now, not from the due list.

### Free Practice is the server's

The "Luyện tập" tab ([PracticeTab](src/components/practice/PracticeTab.tsx), opens on a menu of four rows: Luyện bộ từ, Chuỗi nhớ and Truyện chêm open their screen behind a back header, Battle opens the Battle modal directly) chooses words and modes; the section is held by `page.tsx` so it survives a trip to the chain screen, and resets to the menu when the user leaves the tab, Bộ từ is for practising and Chuỗi nhớ picks its own words for a chain, each with one action bar; [PracticeSession](src/components/practice/PracticeSession.tsx) shows whatever `/practice` says. Rounds, mode order, what counts as a review and the round bonus are decided server-side ([practice-client](src/lib/api/practice-client.ts)) — never re-derive them here, and never grade locally. 409 means another device replaced the sitting, 410 that it could not be restored, 422 that the question moved on (re-read it). It is online-only.

### Argument Chain ("Chuỗi nhớ")

Started from the Luyện tập tab ([ChainScreen](src/components/chain/ChainScreen.tsx), [ChainViews](src/components/chain/ChainViews.tsx), [chain-client](src/lib/api/chain-client.ts)). Creating and suggesting words are paid AI calls: fire them from a tap, never from an effect. A saved chain carries its own text, so opening and practising it calls no AI. A new chain is shown at once; ordering the words is an optional exercise. It and filling the hidden links are graded on the client; finishing the latter only reports `/practised` for the streak. A suggested new word is added with the ordinary `addWord` before the chain is made.

### Weave Story ("Truyện chêm · Diglot Weave")

A Vietnamese story with the learner's own English words in it. The Luyện tập section ([StoriesSection](src/components/story/StoriesSection.tsx)) creates and lists; [StoryScreen](src/components/story/StoryScreen.tsx) reads one. The server chooses the words and splits the story into segments ([story-client](src/lib/api/story-client.ts)) — never search the text for headwords here. Creating is a paid AI call: from a tap only. Reading changes no schedule.

### Thống kê: growth chart from the cached library

The Thống kê tab is the activity heatmap (compact cells; a tapped day shows its count beside the grid), four stat cards (words learnt from `/stats/summary`, accuracy, streak, reviews) and the leaderboard. The Vocabulary Growth chart is built but **hidden** (`SHOW_GROWTH_CHART = false` in `StatsDashboard`) until the backend keeps per-day mastered/due history; snapshots keep being recorded meanwhile. [GrowthChart](src/components/stats/GrowthChart.tsx) is a hand-drawn SVG (no chart library) of four series over 7/30/90 days, built by [src/lib/growth.ts](src/lib/growth.ts) from the cached word library:

- **Đã thêm** and **Đã học** are rebuilt for any range from each row's `addedAt` (earliest meaning `createdAt`) and `graduatedAt` (earliest meaning `graduatedAt`) — `WORD_LIBRARY_CACHE_VERSION` went to **5** for the latter.
- **Thành thạo** and **Cần ôn** have no server history, so `recordGrowthSnapshot` saves one reading per Vietnam day (`memorize_growth_snapshots`, per account, 90 days kept) whenever the library is read on account load or the chart opens; days without one are gaps, and the chart says so.
- Colours are slots 1–4 of the dataviz reference palette in fixed order (validated light and dark); the legend carries today's values and the line ends are labelled, since three slots sit under 3:1 on white.

### Home counters come from `/stats/summary`

[src/lib/api/stats-client.ts](src/lib/api/stats-client.ts) maps `GET /stats/summary` (`todayLearntWord`, `totalWords`, `learningWord`, `masteredWord`) into `StatsSummary`. `page.tsx` holds it in `statsSummary`, refreshed on account load, on landing back on the home tab, and after a word syncs. Streak and the weekly chart do not come from it — see the progress client under Conventions.

### The word library (Kho từ) reads `GET /words`

The library is its own screen inside the profile tab: the profile shows a "Kho từ vựng" row, and `isLibraryOpen` in `page.tsx` swaps the profile for [LibraryScreen](src/components/profile/LibraryScreen.tsx) (a back header around the section). Back, leaving the tab, or tapping the profile tab again returns to the profile. [src/components/profile/WordLibrarySection.tsx](src/components/profile/WordLibrarySection.tsx) pages the account's whole library, 10 per page (30 in the compact list, a device preference in `memorize_library_compact`), off `fetchUserWords()` in [src/lib/api/word-client.ts](src/lib/api/word-client.ts), and exports every page via `fetchAllUserWords()`. A row opens [WordDetailModal](src/components/profile/WordDetailModal.tsx), which is the flashcard laid out as a detail view: headword + IPA + audio on top, then the senses paged one at a time — except it lists *every* example of the current sense instead of only the primary one, and has nothing to flip or rate. Side arrows (md+; a compact `‹ n/total ›` pill under the card on a phone, where side arrows would cover the examples), ←/→ and a swipe step it through `filtered` (the rows the list shows, so search and chip apply), and the list's page follows. A swipe over the senses pages them first and only falls through to the next word at the last one. Word stepping is locked while an edit or delete panel is open.

#### The detail modal is also where a word is maintained

Its pencil and trash buttons drive three endpoints, all keyed by the backend's **definition id**:

- `PATCH /words/:id/definitions/:definitionId` — rewrites the sense on screen (`{ definition, partOfSpeech, example }`).
- `DELETE /words/:id/definitions/:definitionId` — removes that one sense. Offered only while the word has more than one: a word with no meaning left is not a word, so the last one is the whole-word delete instead.
- `DELETE /words/:id` — removes the word and its whole schedule.

That id is why `WordMeaning` carries `definitionId` — `mapBackendDefinitionsToMeanings` is what puts it there, and a sense without one (a word still holding its optimistic `custom_…` id, or a sense rebuilt from the flat fields by `getWordMeanings`) cannot be addressed, so **edit is disabled** for it while delete falls back to dropping the local copy with no request. `WORD_LIBRARY_CACHE_VERSION` went to **3** so a cached library written before the id existed is refetched rather than read as uneditable.

`updateWordDefinition`/`deleteWordDefinition` take and return the app `Word`: `removeWordMeaning`/`updateWordMeaning` in [src/lib/word.ts](src/lib/word.ts) compute the new word **once**, and that same value is written to the cache and handed to the caller, so what is stored and what is rendered cannot drift. Those two also restate the flat `definition`/`example`/`pos` from the first sense, which is what every list row, card front and export column actually reads. `expandPos` is the inverse of `normalizePos`: an untouched part of speech is written back as `noun`, not as the app's `n.`.

A rejection keeps the panel open and names the reason (`ApiError.isNetworkError` picks the Vietnamese wording for a failure that carries only the browser's "Failed to fetch"), since deleting locally what the backend still holds is worse than failing. On success `WordLibrarySection` drops or rewrites the row and `page.tsx` follows in `allWords`, `loadCustomWords()` and `srsMap` — a schedule for a deleted word would keep firing reminders.

The endpoint answers `{ items, pageNumber, pageSize, totalItems, totalPages }`, and each row is a **flattened** word: the word's own columns plus the account's `status` / `dueAt` / `isFavorite` folded in at the top level, with no `createdAt` and no other user-word column. That is why `BackendWord.createdAt` is optional and `BackendWordListItem` carries the three progress fields.

It is still absent from `/api-json`, so `fetchUserWords` reads the response defensively and normalizes every shape to one `UserWordsPage`:

- A **bare array** is taken as the whole library and sliced locally — which is also what a backend that ignores `page`/`pageSize` returns.
- An **envelope** may name its rows `data`/`items`/`words`/`results`, its count `total`/`totalItems`/`count`/`totalPages`, and its page `page`/`pageNumber` (top level or under `meta`).
- A row may be a flattened `BackendWordListItem` or an `AddWordResponse`-style `{ word, userWord }`; `splitListRow` reduces both to a word plus a partial user-word, so the status pill does not depend on which shape arrived. An unrecognised `status` string yields no pill rather than a wrong one.
- `isTotalExact` is **false** when the count had to be inferred from `totalPages` or from the page offset. The UI must not print an inferred number as the library size — it shows the visible range instead. `fetchAllUserWords` stops on a short page and hard-stops at `MAX_EXPORT_PAGES`, so a backend that ignores `page` cannot loop.

On failure the section still renders its local-library fallback (`allWords`) behind an amber "đang hiển thị dữ liệu lưu trên thiết bị này" notice. The first read shows a single spinner panel (no skeleton rows); a refresh keeps the previous rows dimmed under a spinner rather than emptying the section.

#### The library is cached in localStorage and read once

`getUserWordLibrary()` is the entry point, **not** `fetchUserWords`/`fetchAllUserWords` — it answers from `loadWordLibraryCache()` (`memorize_word_library`, per-account, versioned) and only pages the endpoint on a miss. The section therefore fetches **once**, holds the whole library in state, pages and exports it client-side, and never re-reads it on a tab switch or re-render.

It is also the app's source of truth for **what is due** — `hydrateFromApi` reads it, not `/reviews/due` — so keeping it current is not just a profile-screen concern.

What invalidates it:

- **Adding words** — `addWord`/`addWordsBulk` call `invalidateUserWordLibrary()` alongside `invalidateDueReviews()`. This is the only thing that drops the cache.
- **A review** does *not* refetch: the review submits patch that one cached row's `state`/`dueAt` via `patchCachedUserWord`, keeping `fetchedAt` so the row rewrite does not pose as a fresh read.
- **An edit or a deletion** does *not* refetch either: `updateWordDefinition`, `deleteWordDefinition` and `deleteUserWord` rewrite (or drop) that one row. Every in-place cache write — those three and `patchCachedUserWord` — goes through `updateCachedUserWordRow`, which keeps `fetchedAt` for the same reason.
- **The refresh button** in the section header (`force: true`).
- **Sign-out**, through `clearScopedData()`.

Two details worth keeping:

- The mount effect keys off `allWords.length`, so a word added while the profile is open reloads the list — and since the add already dropped the cache, that reload is the one request that goes out. `allWords`/`srsMap` are read through a ref precisely so a new object identity does *not* re-run it.
- `readCachedUserWordLibrary()` is synchronous so a cache hit never flashes a spinner, and `withLocalOnly()` prepends any local word the cached list has never heard of — a word added while the backend was unreachable must not vanish from the library.

The status chips are the one filter row; the set and Favorites filter sits behind the filter button (an active one stays visible as a removable chip). "Chọn nhiều" ticks synced words for bulk Favorite (`handleSetFavorites` in `page.tsx`, one `PATCH /words/favorites`), move to a set, export, and delete (one `DELETE /words/:id` per word, since there is no bulk delete). Every row shows when it is next due (`src/lib/dueDay.ts`).

#### Search is the backend's; the status filter is not

The section's two controls are deliberately asymmetric, because `GET /words` takes a `search` param and has **no** status param.

- **Search** goes to the backend. `searchUserWords()` is `fetchAllUserWords({ search })` — it collects the whole match set (not one page) so the result set is paged, counted and exported by exactly the code that does it for the full library; there is one paging model, not two. It is the one read here that is **never cached**: keying the library cache per term would let a stale term answer a later search, and `getUserWordLibrary` must keep meaning "the whole library". Typing is debounced `SEARCH_DEBOUNCE_MS`, Enter skips the wait, and the query is built with `URLSearchParams` since the term is user-typed.
- **The status filter** is applied client-side to the rows already in hand. `filterState()` reads a missing `state` as `new` — a local-only row has no backend status, and it must still land under a chip or "Tất cả" would out-count the four chips together.

`items` therefore holds *the current result set* — the library, or the match set — and `filtered` is that narrowed by the chip. Consequences worth keeping:

- A failed search falls back to matching `matchesLocally()` against the cached library, behind the same amber offline notice. The server's search matches headwords; meanings are matched on top against the cached library (`meaningMatches`), so a word can be found by what it means. `matchesLocally` (headword, part of speech or any meaning) is for rows the backend never returned (local-only words) and for this fallback.
- **Export follows the filter.** `handleExport` writes `filtered`, so an active search or chip narrows the sheet to what is on screen.
- The load effect keys off `activeQuery` as well as `allWords.length`; clearing the term falls back to the synchronous cache read, so leaving a search costs no request.

### Excel columns live in one place

[src/lib/wordExcel.ts](src/lib/wordExcel.ts) owns `VOCAB_HEADERS`, the column widths, and **both** writers: `downloadVocabTemplate()` (the import template the `AddWordModal` button downloads) and `exportWordsToExcel()` (the profile export). Both write their sheet in `VOCAB_HEADERS` order, so a column added or dropped lands in both files. The importer's `getRowVal` matches incoming columns against these exact labels, so an export must use them verbatim or it will not import back. The two export-only columns (`Trạng thái`, `Ngày thêm`) are appended last and match none of the importer's aliases, so they are ignored on re-import.

The sheet has **one meaning column**, `Nghĩa của từ (Definition)`, and it is required alongside the headword — it maps to `Word.definition` and is what `POST /words/bulk` sends as each definition. The importer still lists the retired `Nghĩa tiếng Việt`/`Vietnamese` labels among that column's aliases so a sheet filled in from an older template keeps importing.

The guide accordion in `AddWordModal` is rendered from `EXCEL_COLUMN_GUIDE`, whose aliases and notes restate what `processFile` does — update both together or the guide starts lying.

### Auth is mandatory

There is no demo mode, no guest mode and no bundled vocabulary. A user must log in or register before any feature is reachable, and the whole word library is what that account added.

- `AuthScreen` only ever calls `onLoginSuccess` with a real `AuthSession` from `/auth/login` or `/auth/register`.
- `getCurrentUserId()` returns `number | null` — **never invent an id**. `getDueReviews()` returns `[]` and `AddWordModal` skips the POST when it is null, because a fabricated id writes into someone else's account.
- A new account legitimately has zero words. Guard anything that assumes a non-empty library (the practice tab shows an empty-library state).

A password change or reset revokes every token of the account: `PATCH /users/password` answers with a new `accessToken` that must be stored. A mailed reset link is `/app#reset=TOKEN`; [password-reset.ts](src/lib/password-reset.ts) moves it out of the URL before analytics runs.

### Known incomplete integration points

These are stubs, not bugs to "fix" incidentally — check before changing:

- **Google sign-in**: [GoogleSignInButton](src/components/auth/GoogleSignInButton.tsx) renders Google Identity Services' own button (`accounts.google.com/gsi/client`, popup mode — not the deprecated `gapi.auth2`) and hands the ID token to `loginWithGoogle()`, which trades it for our JWT at `POST /auth/google { idToken }` → `{ accessToken, isNewUser? }`. The browser never trusts the Google token: its `email` is a placeholder until `/users/profile` answers. `isNewUser` drives the same first-run level picker as `/auth/register`. The button is hidden while `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is empty. **Apple** sign-in is not implemented — there is no backend endpoint for it.
- **Display name**: comes from `GET /users/profile` (`{ userId, name, email }`), which `login`/`register` fold into the stored `AuthSession` and the mount effect re-reads via `refreshProfile()`. The profile call is optional — on failure `getDisplayName` falls back to the email local-part. Local priority is: name typed at registration → profile name → previously stored name. `PATCH /users/name` writes it back — `updateName()` folds the answer into the stored session and hands it to `applySession()` in `page.tsx`, which regenerates the avatar (it is derived from the name). `PATCH /users/password` (`{ currentPassword, newPassword }`) leaves the token valid, so nothing is re-stored. Both are driven by [EditProfileModal](src/components/profile/EditProfileModal.tsx), opened from the identity row of the profile and from Settings → Quyền riêng tư & bảo mật.
- **Cá nhân vs Cài đặt**: [ProfileScreen](src/components/profile/ProfileScreen.tsx) ("Cá nhân") is who the learner is — identity, level/XP, and the **learning profile** (Study Aim, level, daily goal), edited together in [LearningProfileModal](src/components/profile/LearningProfileModal.tsx) — plus rows to the library, Settings and sign-out. [SettingsModal](src/components/profile/SettingsModal.tsx) is app preferences only, grouped: Giao diện, Thông báo, Ngôn ngữ (the VI/EN switch, see Conventions), Quyền riêng tư & bảo mật, Giới thiệu & hỗ trợ (guide, about, support contacts). Do not put learning-profile controls back in Settings. Email is read-only — no endpoint changes it.
- **Word IDs**: locally added words get an optimistic `custom_…` id and are re-keyed to the backend's numeric id by `handleWordSynced` once `/words` answers. `resolveWordForUserWord()` synthesizes a placeholder `Word` for a backend word with no local copy.

### Third-party lookups in AddWordModal

[src/components/dashboard/AddWordModal.tsx](src/components/dashboard/AddWordModal.tsx) (~1000 lines) calls two public APIs directly from the browser, each with a local fallback:

- **Datamuse** (`api.datamuse.com/words?sp=<prefix>*`) — debounced 200ms autocomplete; falls back to `getRelatedWordSuggestions()` in [src/data/relatedWords.ts](src/data/relatedWords.ts)
- **dictionaryapi.dev** — auto-fills IPA / part-of-speech / definition / example on suggestion select; falls back to `getWordDetails()` from the same local file

It also handles bulk Excel/CSV import and template export via `xlsx`.

## Conventions

- **UI copy is bilingual, Vietnamese and English** (`/app` only; the public pages `/`, `/gioi-thieu`, `/lien-he`, `/privacy` stay Vietnamese). Never hard-code a UI string: add it to both languages in a namespace under [src/i18n/messages/](src/i18n/messages/) (`const vi = {…}; const en: typeof vi = {…}`, so a missing key fails to compile), register a new namespace in [index.ts](src/i18n/index.ts), and read it with `const t = useT()` — or `tNow()` outside React, called at the moment the text is built, never at module load. Interpolation and plurals are functions (`wordCount: (n) => …`). Labels for the fixed option lists in `src/data/*` live in the `data` namespace, keyed by id. Dates go through `intlLocale(useLocale())`, never a literal `'vi-VN'`.
  - The locale is a tiny external store ([src/i18n/locale.ts](src/i18n/locale.ts), `useSyncExternalStore`, no provider). `AppSettings.language` is `'vi' | 'en' | null`, synced as `/settings` `language` (sent only once picked; an account without one never overrides the device, and a device's pick is pushed to an account that lacks one at sign-in); `null` follows the browser — Vietnamese if **any** of `navigator.languages` is Vietnamese, English otherwise. `applySettingsEffects` pushes it with `setLocale`, which also sets `<html lang>`. The server render and hydration are Vietnamese; the client switches right after.
  - The language is picked in Settings → Ngôn ngữ and, signed out, on the onboarding/auth screens (`LanguageSwitch`).
  - **Not translated**: vocabulary content (headwords, the meaning the learner studies in `definition`, examples, starter words' meanings, `relatedWords.ts`), analytics names/params, and the Excel column headers (a file format the importer matches by exact text).
- **Code comments are English** — JSDoc, inline `//`, and JSX `{/* */}` alike. This is independent of the Vietnamese UI copy above.
- **Dark mode** is Tailwind `darkMode: 'class'`, toggled by directly adding/removing `dark` on `document.documentElement` in `page.tsx` (`handleUpdateSettings` and the mount effect). There is no theme provider. The `'system'` theme option exists in `AppSettings` but is treated as light.
- **Styling** is a **glass** theme ("Liquid Glass", iOS-style blur) with a **user-chosen accent** (Settings → Theme Color: Indigo — the default and original theme —, Xanh biển, Sage — engdaily.study's palette —, Hồng, Cam). It is defined entirely in [tailwind.config.ts](tailwind.config.ts) + [src/app/globals.css](src/app/globals.css); read the header comment in the config before touching colors.
  - The `slate` (neutral) and `blue` (primary) ramps are **re-tinted**, not replaced: both are RGB channel variables (`--blue-600`, `--slate-400`…), set per accent in globals.css under `:root` (Indigo) and `:root[data-accent="…"]`. Components keep using `slate-*`/`blue-*`; never hard-code a hex for primary/neutral. Every accent's 600 carries white text at ≥4.5:1. `--tint` (the accent's 900) colours the shadows.
  - [src/lib/accent.ts](src/lib/accent.ts) lists the accents and owns `applyAccent()` (called from `applySettingsEffects` in `page.tsx`) and `THEME_BOOTSTRAP_SCRIPT`, inlined in `<head>` so a saved accent and dark mode apply before first paint. `AppSettings.accent` is device-only — the settings API mapper ignores it. A new accent needs: an entry in `ACCENTS`, a palette block in globals.css, and `public/scenes/<id>-day.svg` / `-night.svg`.
  - Layering: `MobileContainer` paints a fixed scenic backdrop (`.glass-scene`, `public/scenes/<accent>-day|night.svg`, picked by `--scene`) behind **one** frosted pane (`.glass-shell`, the only big `backdrop-filter`). Everything inside is `.glass-scope`, where globals.css lowers `--tw-bg-opacity` on `bg-white`, `bg-slate-50/100`, `bg-blue-50` and their `dark:` slate counterparts — so opaque classes in the markup render as stacked glass with no second blur. Need a truly solid surface inside the shell? Use an arbitrary colour (`bg-[#fff]`), not `bg-white`.
  - Modals portal to `body`, outside `.glass-scope`, so they stay solid; their overlays are `bg-slate-950/35 backdrop-blur-md`. `.glass` / `.glass-strong` / `.glass-sheet` are standalone frosted panels (the landing page, floating bars).
  - `border-clay` and `border-3` are now **1px** hairline rims. The `clay-*` classes and `shadow-clay*` names are kept so markup keeps working, but draw glass depth (soft wide shadow + 1px top highlight). `shadow-glass*` and `ease-glass` are the new names.
  - Fallbacks: no `backdrop-filter` support or `prefers-reduced-transparency` → near-opaque cream/charcoal fills. Keep both when adding surfaces.
  - Responsive: phones get the full-screen pane and the floating `BottomNav` (`lg:hidden`); from `lg` the main dashboard passes `SideNav` to `MobileContainer`'s `sidebar` slot, and tab bodies drop their `pb-28` nav clearance (`lg:pb-8`).
- **Fonts must carry the `vietnamese` subset.** Vietnamese UI copy needs `ọ ợ ệ`, which live only in that subset — a font without it falls back mid-word. Be Vietnam Pro (display) + Open Sans (body, as on engdaily.study). See [src/app/layout.tsx](src/app/layout.tsx).
- Every component under `src/components/` is `'use client'`. Animations are Framer Motion; icons are `lucide-react`.
- **Audio** ships no assets — [src/lib/audio.ts](src/lib/audio.ts) uses Web Speech API for pronunciation and a Web Audio oscillator engine (`soundFX`) for UI sounds. Where the backend supplies a recording (`Word.audioUrl`, `exercise.audioUrl`) it is played first and `speakWord` is the fallback, as in `WordDetailModal` and `PracticeQuestionView`.
- XP, level, streak, accuracy, quiz history and the activity heatmap are **server-owned** (`GET /users/progress`, `GET /stats/activity`, via [src/lib/api/progress-client.ts](src/lib/api/progress-client.ts)). Never compute or increment them in the app; call `scheduleProgressRefresh()` in `page.tsx` after anything that can move them. Show XP as `xpIntoLevel / xpPerLevel`, not the lifetime total. Days are Vietnam (UTC+7) days.
