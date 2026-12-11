# Native test vectors

The native apps ([memoraise-mobile](https://github.com/hapham96/memoraise-mobile)) port this
app's rules to Kotlin. These vectors pin the port to the web: every expected value is computed
by the web's own code (`src/lib/…`), imported as it ships, on fixed inputs and a fixed clock.

```bash
node scripts/native-test-vectors/generate.mjs   # rewrites vectors/*.json
```

Then copy `vectors/*.json` into memoraise-mobile's `testvectors/web/` and run its tests.
A web change that moves a rule shows up as a diff here: review it like code.

| File | Web code | Checks |
|---|---|---|
| `srs.json` | `calculateNextSRS`, `normalizeSRSState` | SM-2 sequences, status spelling |
| `queue.json` | `nextRun`, `countQueue` | run order and size, "từ mới / ôn lại" split |
| `dueDay.json` | `daysFromToday` | Vietnam-day boundaries |
| `growth.json` | `currentSnapshot`, `buildGrowthSeries` | growth chart points |
| `words.json` | `fetchUserWords` (row mapping), `resolveWordForUserWord`, `mapAddWordResponseToWord`, `normalizePos`, `expandPos`, `pickRepresentativeDefinition` | Backend → app mapping |
| `wordEdits.json` | `removeWordMeaning`, `updateWordMeaning` | sense edits and the flat primary fields |
| `jwt.json` | `decodeJwt` | user id and expiry from a token |

How it runs: `hooks.mjs` lets Node load `src/` TypeScript (resolves `@/`, transpiles with the
repo's `typescript`), so no build step or extra dependency is needed.

Two deliberate differences are applied to the web's answers before writing them, in
`nativeWord`: an unknown `translation` is empty instead of the web's localized placeholder
sentence, and an unknown `level` is null instead of the web's default `B1`. Native apps
never fill in a value the account does not have.
