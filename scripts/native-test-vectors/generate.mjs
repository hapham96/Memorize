// Writes the test vectors the native apps (memoraise-mobile) check their ports against.
// Every expected value is computed by this app's own code, imported as it ships, so a web
// change that moves a rule shows up as a vector diff.
//
//   node scripts/native-test-vectors/generate.mjs
//
// Output: scripts/native-test-vectors/vectors/*.json (sorted keys, stable across runs).
// Copy them into memoraise-mobile's testvectors/ directory.
import { register } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

register('./hooks.mjs', import.meta.url);

// A fixed clock: every "today" below is this instant (Vietnam: 2026-12-11 12:00).
const NOW = Date.parse('2026-12-11T05:00:00.000Z');
Date.now = () => NOW;

const { calculateNextSRS, createInitialSRS, normalizeSRSState } = await import('@/lib/srs');
const { daysFromToday } = await import('@/lib/dueDay');
const { buildGrowthSeries, currentSnapshot } = await import('@/lib/growth');
const { nextRun, countQueue, RUN_SIZE } = await import('@/lib/api/review-queue-client');
const words = await import('@/lib/api/word-client');
const { removeWordMeaning, updateWordMeaning } = await import('@/lib/word');
const { decodeJwt } = await import('@/lib/api/auth-client');
const { tNow } = await import('@/i18n');

const OUT = fileURLToPath(new URL('./vectors/', import.meta.url));
mkdirSync(OUT, { recursive: true });

/** JSON with sorted object keys, so a regeneration diffs only on real changes. */
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, stable(value[k])]));
  }
  return value;
}
function write(name, data) {
  writeFileSync(`${OUT}${name}.json`, `${JSON.stringify(stable(data), null, 2)}\n`);
}

/**
 * The native apps differ from the web on purpose in two places, both because the web writes
 * a made-up value where the app knows nothing:
 * - `translation`: the web fills in a localized placeholder sentence; native leaves it empty
 *   and lets the UI say "no translation" in the user's language.
 * - `level`: the web defaults an unknown level to "B1"; native leaves it null.
 * `nativeWord` rewrites the web's answer to what native must produce, nothing else.
 */
function nativeWord(word, { rawLevel, fallback }) {
  const known = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const level = rawLevel?.trim().toUpperCase();
  const native = { ...word };
  if (native.translation === tNow().addWord.form.fallbackTranslation(word.word)) native.translation = '';
  if (!(level && known.includes(level)) && !fallback?.level) native.level = null;
  return native;
}

// --- SRS -----------------------------------------------------------------------------

const sequences = [
  [5, 5, 5, 5, 5, 5, 5], [4, 4, 4, 4, 4, 4, 4, 4], [3, 3, 3, 3, 3, 3], [5, 2, 5, 5, 5], [0, 0, 0, 5, 4, 3],
  [5, 5, 1, 5, 5, 5, 5], [3, 4, 5, 3, 4, 5, 3, 4, 5], [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], [2, 3, 4, 5, 5, 5, 5, 5],
  [4, 5, 3, 5, 4, 5, 4, 5, 4, 5], [1, 2, 0, 3, 3, 4, 4, 5, 5, 5, 5],
];
write('srs', {
  sequences: sequences.map((qualities) => {
    let srs = createInitialSRS('1');
    return qualities.map((quality) => {
      srs = calculateNextSRS(srs, quality);
      return { quality, interval: srs.interval, easeFactor: srs.easeFactor, repetitions: srs.repetitions, state: srs.state };
    });
  }),
  srsStates: [null, '', '  ', 'new', 'learning', 'reviewing', 'review', 'mastered', ' Mastered ', 'REVIEWING', 'graduated', 'reviewed']
    .map((input) => ({ input, expected: normalizeSRSState(input) ?? null })),
});

// --- Review queue ----------------------------------------------------------------------

const definition = (id, userWordId, status, extra = {}) => ({
  id, userWordId, definition: `nghĩa ${id}`, partOfSpeech: 'noun', example: null, status, learningStep: 0,
  easinessFactor: 2.5, repetitions: 0, interval: 0, dueAt: '2026-12-11T00:00:00.000Z', graduatedAt: null,
  createdAt: '2026-12-01T00:00:00.000Z', ...extra,
});
const dueRow = (userWordId, statuses) => ({
  userWordId, headword: `word${userWordId}`, ipaPronunciation: null, audioUrl: null, cefrLevel: null,
  definitions: statuses.map((status, i) => definition(userWordId * 10 + i, userWordId, status)),
});
const queues = {
  mixed: [
    dueRow(1, ['new']), dueRow(2, ['learning']), dueRow(3, ['new', 'reviewing']), dueRow(4, ['learning', 'new']),
    dueRow(5, ['mastered']), dueRow(6, ['unknown']), dueRow(7, []), dueRow(8, ['reviewing']),
  ],
  long: Array.from({ length: 27 }, (_, i) => dueRow(100 + i, [i % 3 === 0 ? 'reviewing' : i % 3 === 1 ? 'learning' : 'new'])),
  empty: [],
};
write('queue', {
  runSize: RUN_SIZE,
  cases: Object.entries(queues).map(([name, queue]) => ({
    name, queue, nextRun: nextRun(queue).map((row) => row.userWordId), counts: countQueue(queue),
  })),
});

// --- Due day and growth ----------------------------------------------------------------

const dueNow = Date.parse('2026-03-01T16:59:00.000Z'); // 23:59 on 1 March in Vietnam
write('dueDay', {
  now: new Date(dueNow).toISOString(),
  cases: [
    '2026-03-01T16:59:30.000Z', '2026-03-01T17:00:00.000Z', '2026-02-28T17:00:00.000Z', '2026-02-28T16:59:59.999Z',
    '2026-03-02T17:00:00.000Z', '2026-12-31T17:00:00.000Z', '2025-01-01T00:00:00.000Z', null, '', 'not a date',
  ].map((dueAt) => ({ dueAt, days: daysFromToday(dueAt, dueNow) })),
});

const growthItem = (id, addedAt, graduatedAt, state, reviewDueAt) => ({
  word: { id: String(id), word: `w${id}` }, addedAt, graduatedAt, state, reviewDueAt,
});
const growthItems = [
  growthItem(1, '2026-12-07T18:00:00.000Z', '2026-12-08T18:00:00.000Z', 'review', '2026-12-11T04:00:00.000Z'),
  growthItem(2, '2026-12-07T16:00:00.000Z', null, 'learning', null),
  growthItem(3, undefined, undefined, 'mastered', '2026-12-11T17:00:00.000Z'),
  growthItem(4, '2026-11-01T00:00:00.000Z', '2026-11-20T00:00:00.000Z', 'mastered', '2026-12-01T00:00:00.000Z'),
  growthItem(5, '2026-12-11T16:59:00.000Z', null, 'new', null),
  growthItem(6, 'not a date', 'bad', 'review', 'bad'),
];
const snapshots = { '2026-12-08': { mastered: 4, due: 2 }, '2026-12-05': { mastered: 1, due: 9 }, '2026-10-01': { mastered: 7, due: 7 } };
write('growth', {
  now: new Date(NOW).toISOString(),
  items: growthItems,
  snapshots,
  current: currentSnapshot(growthItems),
  series: { 7: buildGrowthSeries(growthItems, snapshots, 7), 30: buildGrowthSeries(growthItems, snapshots, 30) },
});

// --- Word mapping ----------------------------------------------------------------------

const sets = [
  { id: 3, userId: 1, name: 'IELTS', description: null, isDefault: false, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 4, userId: 1, name: 'Daily Life', description: 'mặc định', isDefault: true, createdAt: '2026-01-02T00:00:00.000Z' },
];
const localHello = {
  id: '11', word: 'hello', ipa: '/loc/', pos: 'n.', definition: 'chào (local)', example: 'Local example.',
  translation: 'Xin chào bạn.', level: 'A2', category: 'Custom', mnemonic: 'hê-lô', audioUrl: 'https://local/hello.mp3',
  meanings: [{ definitionId: 101, pos: 'n.', definition: 'chào (local)', example: '', translation: 'Xin chào bạn.' }],
};
const listRows = [
  {
    id: 11, headword: 'hello', ipaPronunciation: null, audioUrl: null, cefrLevel: null, vocabularySetId: 3, isFavorite: true,
    definitions: [
      definition(101, 11, 'reviewing', { definition: ' xin chào ', partOfSpeech: 'Noun', example: ' Hello there. ', dueAt: '2026-12-12T01:00:00.000Z', graduatedAt: '2026-11-01T00:00:00.000Z', createdAt: '2026-10-01T00:00:00.000Z' }),
      definition(102, 11, 'learning', { definition: 'lời chào', partOfSpeech: 'interjection', dueAt: '2026-12-11T05:00:00.000Z', createdAt: '2026-09-15T00:00:00.000Z' }),
    ],
  },
  {
    id: 12, headword: 'run', ipaPronunciation: '/rʌn/', audioUrl: null, cefrLevel: ' b2 ', vocabularySetId: 99, isFavorite: false,
    definitions: [
      definition(201, 12, 'new', { definition: '   ', partOfSpeech: 'verb', example: 'x', dueAt: '2026-12-20T00:00:00.000Z' }),
      definition(202, 12, 'mastered', { definition: 'chạy', partOfSpeech: 'v.', example: '', dueAt: '2026-12-15T00:00:00.000Z', graduatedAt: '2026-12-01T00:00:00.000Z' }),
    ],
  },
  { id: 13, headword: 'obscure', ipaPronunciation: '', audioUrl: '', cefrLevel: 'C2', vocabularySetId: 4, isFavorite: false, definitions: [] },
  {
    id: 14, headword: 'weird', ipaPronunciation: '  /wɪəd/ ', audioUrl: ' https://a.example/weird.mp3 ', cefrLevel: 'x', vocabularySetId: 4, isFavorite: false,
    definitions: [
      definition(401, 14, 'graduated', { definition: 'kỳ lạ', partOfSpeech: null, dueAt: 'not a date', createdAt: 'bad' }),
      definition(402, 14, 'REVIEWING', { definition: 'lập dị', partOfSpeech: '', dueAt: '2026-12-13T00:00:00.000Z', graduatedAt: '2026-12-02T00:00:00.000Z', createdAt: '2026-12-01T00:00:00.000Z' }),
    ],
  },
];
const listResponse = { items: listRows, pageNumber: 1, pageSize: 100, totalItems: 4, totalPages: 1 };
globalThis.fetch = async () => new Response(JSON.stringify(listResponse), { status: 200, headers: { 'content-type': 'application/json' } });
const page = await words.fetchUserWords({ page: 1, pageSize: 100, fallbacks: [localHello], vocabularySets: sets });

const queueRow = {
  userWordId: 11, headword: 'hello', ipaPronunciation: ' ', audioUrl: null, cefrLevel: 'a1',
  definitions: [definition(102, 11, 'learning', { definition: 'lời chào', partOfSpeech: 'interjection', example: 'Hi!' })],
};
const unknownRow = { ...queueRow, userWordId: 77, headword: 'novel', cefrLevel: null, definitions: [] };

const addResponse = {
  word: { id: 15, userId: 1, headword: 'brave', ipaPronunciation: '/breɪv/', audioUrl: null, cefrLevel: 'B1', vocabularySetId: 4, isFavorite: false, createdAt: '2026-12-11T00:00:00.000Z' },
  definitions: [definition(501, 15, 'new', { definition: 'dũng cảm', partOfSpeech: 'adjective', example: 'A brave girl.' })],
};
const addFallback = { translation: 'Một cô gái dũng cảm.', mnemonic: 'brave = bravo', category: 'Custom' };

write('words', {
  vocabularySets: sets,
  list: {
    fallbacks: [localHello],
    response: listResponse,
    expected: page.items.map((item, i) => ({
      ...item,
      word: nativeWord(item.word, { rawLevel: listRows[i].cefrLevel, fallback: i === 0 ? localHello : undefined }),
    })),
  },
  queue: [
    { row: queueRow, local: localHello, expected: nativeWord(words.resolveWordForUserWord(queueRow, [localHello]), { rawLevel: queueRow.cefrLevel, fallback: localHello }) },
    { row: unknownRow, local: null, expected: nativeWord(words.resolveWordForUserWord(unknownRow, []), { rawLevel: null }) },
  ],
  added: {
    response: addResponse,
    fallback: addFallback,
    expected: nativeWord(words.mapAddWordResponseToWord(addResponse, sets, addFallback), { rawLevel: 'B1', fallback: addFallback }),
  },
  partsOfSpeech: [null, '', '  ', 'noun', 'Noun', ' VERB ', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction',
    'interjection', 'n.', 'v.', 'adj.', 'ADJ.', 'phrasal verb', 'idiom']
    .map((input) => ({ input, normalized: words.normalizePos(input) ?? null, expanded: words.expandPos(input) })),
  representative: [
    { dueAts: ['2026-12-12T00:00:00.000Z', '2026-12-11T00:00:00.000Z', '2026-12-13T00:00:00.000Z'] },
    { dueAts: ['bad', '2026-12-11T00:00:00.000Z'] },
    { dueAts: ['2026-12-11T00:00:00.000Z', 'bad'] },
    { dueAts: ['bad', 'worse'] },
    { dueAts: ['2026-12-11T00:00:00.000Z', '2026-12-11T00:00:00.000Z'] },
    { dueAts: [] },
  ].map(({ dueAts }) => {
    const defs = dueAts.map((dueAt, i) => definition(900 + i, 9, 'new', { dueAt }));
    return { dueAts, expectedId: words.pickRepresentativeDefinition(defs)?.id ?? null };
  }),
});

// --- Editing a word's senses -----------------------------------------------------------

const twoSenses = {
  ...localHello,
  meanings: [
    { definitionId: 101, pos: 'n.', definition: 'xin chào', example: 'Hello there.', translation: '', examples: ['Hello there.'] },
    { definitionId: 102, pos: 'interj.', definition: 'lời chào', example: '', translation: 'Chào!' },
  ],
};
const flatOnly = { ...localHello, meanings: undefined };
write('wordEdits', {
  word: twoSenses,
  removeFirst: removeWordMeaning(twoSenses, 101),
  removeUnknown: removeWordMeaning(twoSenses, 999),
  updateSecond: updateWordMeaning(twoSenses, 102, { definition: 'câu chào', pos: 'n.', example: 'Hi there.' }),
  updateFirstClearingExample: updateWordMeaning(twoSenses, 101, { definition: 'chào', pos: '', example: '' }),
  flatWord: flatOnly,
  flatRemove: removeWordMeaning(flatOnly, 101),
});

// --- JWT claims ------------------------------------------------------------------------

const b64url = (object) => Buffer.from(JSON.stringify(object)).toString('base64url');
const jwt = (payload) => `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url(payload)}.signature`;
write('jwt', {
  cases: [
    jwt({ sub: 42, iat: 1765400000, exp: 1766000000 }),
    jwt({ sub: '42', exp: 1766000000 }),
    jwt({ sub: 7 }),
    jwt({ email: 'người.dùng@example.com', name: 'Nguyễn Văn Á' }),
    'not-a-jwt',
    'a.!!!.c',
    '',
  ].map((token) => {
    const claims = decodeJwt(token);
    return {
      token,
      userId: typeof claims?.sub === 'number' ? claims.sub : null,
      expiresAtMillis: claims?.exp ? claims.exp * 1000 : null,
      email: typeof claims?.email === 'string' ? claims.email : null,
    };
  }),
});

console.log(`Wrote vectors to ${OUT}`);
