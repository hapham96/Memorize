"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  X,
  Sparkles,
  Plus,
  Lightbulb,
  Check,
  FileSpreadsheet,
  UploadCloud,
  Download,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  RefreshCw,
  Wand2,
  Dices,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  VocabularySet,
  SRSData,
  Word,
  WordCategory,
  WordMeaning,
  LevelDifficulty,
  CEFRLevel,
} from "@/types";
import { getRelatedWordSuggestions, getWordDetails } from "@/data/relatedWords";
import { soundFX } from "@/lib/audio";
import { trackEvent } from "@/lib/analytics";
import { shownMeaning } from "@/lib/word";
import { VOCAB_HEADERS, downloadVocabTemplate } from "@/lib/wordExcel";
import { tNow, useT } from "@/i18n";
import type { ImportRowError } from "@/i18n/messages/addWord";
import {
  addWord,
  addWordsBulk,
  mapAddWordResponseToWord,
  mapAddWordResponseToSRS,
  mapBackendWordToWord,
} from "@/lib/api/word-client";
import { FALLBACK_CATEGORY, createVocabularySet } from "@/lib/api/category-client";
import {
  fetchRandomWord,
  fetchWordDictionary,
  generateWordEntry,
  generateWordExample,
  WordSuggestion,
  DictionaryEntry,
} from "@/lib/api/dictionary-client";
import { getCurrentUserId } from "@/lib/api/auth-client";
import { ApiError } from "@/lib/api/client";
import {
  AddBulkWordsRequest,
  AddWordRequest,
  BulkAddWordResult,
  WordDefinitionRequest,
} from "@/types/word";
import { ModalPortal } from "@/components/layout/ModalPortal";
import { XuPrices } from "@/lib/api/wallet-client";

interface AddWordModalProps {
  isOpen: boolean;
  /** The account's `/vocabulary-sets` list; fills the set picker and matches Excel rows. */
  vocabularySets?: VocabularySet[];
  /** The set chosen when it opens; null for the default one. */
  initialSetId?: number | null;
  /** The learner's level; the random word is drawn at it. */
  cefrLevel?: CEFRLevel | null;
  /** A set was created here; resolves once the new list is in. */
  onSetsChanged?: () => Promise<void>;
  onClose: () => void;
  onAddWord: (word: Word) => void;
  onAddWords?: (words: Word[]) => void;
  /** Replaces the optimistic local entry once the backend assigns a real id. */
  onWordSynced?: (localId: string, word: Word, srs: SRSData) => void;
  /** Null while xu is switched off: then no price is shown. */
  prices: XuPrices | null;
}

const LEVELS: LevelDifficulty[] = ["A1", "A2", "B1", "B2", "C1"];

/** The set picker's last option, which opens the name field instead. */
const NEW_SET_OPTION = "new";

/** Limits on an imported sheet — the file is untrusted input to the xlsx parser. */
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 2000;

interface MeaningDraft {
  id: string;
  definition: string;
  meaningVi: string;
  examples: string[];
}

/** Datamuse tags each def with a POS up front, tab-separated: `"v\tTo bar someone..."`. */
const DATAMUSE_POS: Record<string, string> = {
  n: "n.",
  v: "v.",
  adj: "adj.",
  adv: "adv.",
  u: "",
};

const parseDatamuseDef = (raw: string): { pos: string; definition: string } => {
  const [tag, ...rest] = raw.split("\t");
  const text = rest.join(" ").trim();
  if (!text) return { pos: "", definition: raw.trim() };
  return { pos: DATAMUSE_POS[tag.trim()] ?? "", definition: text };
};

const createMeaning = (): MeaningDraft => ({
  id: `meaning_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
  definition: "",
  meaningVi: "",
  examples: [""],
});

/**
 * `Example with <word>.` is the filler the app writes when nothing real is available. It is not a
 * sentence anyone wants to study, so it counts as "no example" — the AI button stays offered and
 * the generated sentence overwrites it instead of being appended below it.
 */
const isPlaceholderExample = (text: string, headword: string): boolean => {
  const value = text.trim().toLowerCase();
  if (!value) return true;
  return value === `example with ${headword.trim().toLowerCase()}.`;
};

/** Short label shown after each definition when a word has several parts of speech: `... (v)`. */
const POS_SHORT: Record<string, string> = {
  noun: "n",
  verb: "v",
  "modal verb": "modal v",
  "auxiliary verb": "aux v",
  "phrasal verb": "phr v",
  adjective: "adj",
  adverb: "adv",
  pronoun: "pron",
  preposition: "prep",
  conjunction: "conj",
  determiner: "det",
  interjection: "interj",
  exclamation: "excl",
  article: "art",
  numeral: "num",
  number: "num",
  abbreviation: "abbr",
  prefix: "pref",
  suffix: "suf",
  idiom: "idiom",
  phrase: "phrase",
};

const shortPos = (raw?: string): string => {
  const key = (raw ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!key) return "";
  return POS_SHORT[key] ?? key;
};

/** `POST /words/example` takes the full part of speech (`adjective`) — the inverse of `POS_SHORT`. */
const POS_FULL: Record<string, string> = {
  n: "noun",
  v: "verb",
  adj: "adjective",
  adv: "adverb",
  prep: "preposition",
};

const fullPos = (raw?: string): string => {
  const key = (raw ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!key) return "noun";
  return POS_FULL[key] ?? key;
};

/** a line in  `/words/dictionary/:word` return. */
interface DefinitionOption {
  id: string;
  definition: string;
  example?: string;
  posLabel: string; // can be empty
}

/** Flattens `meanings[].definitions[]` into one list, labelling the POS when there is >1 of them. */
const buildDefinitionOptions = (entry: DictionaryEntry): DefinitionOption[] => {
  const meaningsList = entry.meanings ?? [];
  const posVariants = new Set(
    meaningsList.map((m) => shortPos(m.partOfSpeech)).filter(Boolean),
  );
  const showPos = posVariants.size > 1;

  const options: DefinitionOption[] = [];
  meaningsList.forEach((meaning, mIdx) => {
    (meaning.definitions ?? []).forEach((def, dIdx) => {
      const text = def.definition?.trim();
      if (!text) return;
      options.push({
        id: `dict_${mIdx}_${dIdx}`,
        definition: text,
        example: def.example?.trim() || undefined,
        posLabel: showPos ? shortPos(meaning.partOfSpeech) : "",
      });
    });
  });
  return options;
};

/** Fallback when `/words/dictionary` fails — word search already carries `defs` as `"v\tto whistle..."`. */
const buildDefinitionOptionsFromDefs = (defs: string[]): DefinitionOption[] => {
  const parsed = defs.map(parseDatamuseDef).filter((p) => p.definition);
  const posVariants = new Set(
    parsed.map((p) => shortPos(p.pos)).filter(Boolean),
  );
  const showPos = posVariants.size > 1;

  return parsed.map((p, idx) => ({
    id: `defs_${idx}`,
    definition: p.definition,
    posLabel: showPos ? shortPos(p.pos) : "",
  }));
};

/** One column card in the Excel/CSV import guide. */
interface ExcelColumnGuide {
  /** Column label, as the downloadable template writes it. */
  label: string;
  /** Header keywords `getRowVal` matches this column on. */
  aliases: string[];
  /** What the importer does with the column — including its default. */
  note: string;
  required?: boolean;
}

interface ParsedWordRow {
  raw: Record<string, any>;
  word: string;
  /** The word's meaning, required; the Vietnamese one when the row has no other. */
  definition: string;
  /** The sheet's Vietnamese column, when the row has an English meaning too. */
  meaningVi: string;
  ipa: string;
  pos: string;
  example: string;
  category: WordCategory;
  level: LevelDifficulty;
  mnemonic?: string;
  isValid: boolean;
  /** Why the row is rejected; worded at render time so it follows the locale. */
  errorReason?: ImportRowError;
}

// Download sample Excel template — the sheet itself is built in `wordExcel`,
// alongside the profile screen's export, so both files keep the same columns.
const downloadSampleExcel = () => {
  soundFX.playPop();
  downloadVocabTemplate();
};

// Extract field value flexibly matching English & Vietnamese header keys
const getRowVal = (
  row: Record<string, any>,
  possibleKeys: string[],
): string => {
  const rowKeys = Object.keys(row);
  const normalizedMap = new Map<string, string>();

  for (const key of rowKeys) {
    normalizedMap.set(key.trim().toLowerCase(), key);
  }

  // 1. Try exact match first across all columns
  for (const p of possibleKeys) {
    const targetKey = p.trim().toLowerCase();
    if (normalizedMap.has(targetKey)) {
      const actualKey = normalizedMap.get(targetKey)!;
      const val = row[actualKey];
      if (val !== undefined && val !== null) return String(val).trim();
    }
  }

  // 2. Fallback to substring matching for longer key alias patterns to avoid false positives (e.g. matching 'bộ từ' as 'từ')
  for (const [normKey, actualKey] of normalizedMap.entries()) {
    for (const p of possibleKeys) {
      const targetKey = p.trim().toLowerCase();
      if (targetKey.length > 3 && normKey.includes(targetKey)) {
        const val = row[actualKey];
        if (val !== undefined && val !== null) return String(val).trim();
      }
    }
  }

  return "";
};

/** Whether a header names the Vietnamese meaning, not a translated example. */
const isVietnameseMeaningHeader = (header: string): boolean =>
  /tiếng việt|tieng viet|vietnamese/i.test(header) &&
  !/ví dụ|vi du|câu|example|sentence/i.test(header);

/**
 * A row's English and Vietnamese meaning. The Vietnamese column is set aside
 * first, as "nghĩa" alone would match it too. A sheet whose only meaning is the
 * Vietnamese one still imports, with it as the meaning.
 */
const getRowMeanings = (
  row: Record<string, any>,
): { definition: string; meaningVi: string } => {
  const entries = Object.entries(row);
  const others = Object.fromEntries(
    entries.filter(([header]) => !isVietnameseMeaningHeader(header)),
  );
  const meaningVi = String(
    entries.find(([header]) => isVietnameseMeaningHeader(header))?.[1] ?? "",
  ).trim();
  const definition = getRowVal(others, [
    "definition",
    "nghĩa của từ",
    "định nghĩa",
    "dịnh nghĩa",
    "dinh nghia",
    "nghĩa",
    "nghia",
    "meaning",
    "diễn giải",
  ]);
  return definition
    ? { definition, meaningVi }
    : { definition: meaningVi, meaningVi: "" };
};

export const AddWordModal: React.FC<AddWordModalProps> = ({
  isOpen,
  vocabularySets = [],
  initialSetId = null,
  cefrLevel,
  onSetsChanged,
  onClose,
  onAddWord,
  onAddWords,
  onWordSynced,
  prices,
}) => {
  const t = useT();
  const tw = t.addWord;
  const price = (xu: number | undefined) => (xu ? tw.price(xu) : "");
  const [activeTab, setActiveTab] = useState<"single" | "excel">("single");

  const defaultSet = vocabularySets.find((s) => s.isDefault);
  // The server creates it with the first word, so a new account has none yet.
  const defaultSetName = defaultSet?.name ?? tw.defaultSetName;
  const findSet = (name: string) =>
    vocabularySets.find((s) => s.name.toLowerCase() === name.toLowerCase());

  // The import guide, written from what `processFile` actually reads — the
  // aliases below are the ones `getRowVal` is called with, and the notes are
  // the defaults it falls back to, so the guide cannot drift from the parser.
  const EXCEL_COLUMN_GUIDE: ExcelColumnGuide[] = useMemo(
    () => [
      {
        label: VOCAB_HEADERS.word,
        aliases: ["Word", "Từ tiếng Anh", "Từ vựng", "English"],
        note: tw.excel.columnNotes.word,
        required: true,
      },
      {
        label: VOCAB_HEADERS.definition,
        aliases: ["Definition", "Nghĩa của từ", "Meaning"],
        note: tw.excel.columnNotes.definition,
        required: true,
      },
      {
        label: VOCAB_HEADERS.meaningVi,
        aliases: ["Nghĩa tiếng Việt", "Vietnamese"],
        note: tw.excel.columnNotes.meaningVi,
      },
      {
        label: VOCAB_HEADERS.ipa,
        aliases: ["IPA", "Phiên âm"],
        note: tw.excel.columnNotes.ipa,
      },
      {
        label: VOCAB_HEADERS.pos,
        aliases: ["POS", "Từ loại", "Part of speech"],
        note: tw.excel.columnNotes.pos,
      },
      {
        label: VOCAB_HEADERS.example,
        aliases: ["Example", "Ví dụ", "Câu ví dụ"],
        note: tw.excel.columnNotes.example,
      },
      {
        label: VOCAB_HEADERS.category,
        aliases: ["Category", "Bộ từ", "Danh mục"],
        note: tw.excel.columnNotes.category(
          vocabularySets.map((s) => s.name),
          defaultSetName,
        ),
      },
      {
        label: VOCAB_HEADERS.level,
        aliases: ["Level", "Cấp độ", "Trình độ"],
        note: tw.excel.columnNotes.level(LEVELS),
      },
      {
        label: VOCAB_HEADERS.mnemonic,
        aliases: ["Mnemonic", "Mẹo nhớ", "Ghi nhớ"],
        note: tw.excel.columnNotes.mnemonic,
      },
    ],
    [vocabularySets, defaultSetName, tw],
  );

  // Single word form state
  const [word, setWord] = useState("");
  const [ipa, setIpa] = useState("");
  // Only ever set from a dictionary/AI lookup's `phonetics[].audio` — `POST /words`
  // requires the field, but there is nothing to send for a hand-typed word.
  const [audioUrl, setAudioUrl] = useState("");
  const [pos, setPos] = useState("n.");
  const [meanings, setMeanings] = useState<MeaningDraft[]>([createMeaning()]);
  // Null means the default set.
  const [setId, setSetId] = useState<number | null>(initialSetId);
  const [newSetName, setNewSetName] = useState<string | null>(null);
  const [isCreatingSet, setIsCreatingSet] = useState(false);
  const [setError, setSetError] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [randomNotice, setRandomNotice] = useState<string | null>(null);
  const [level, setLevel] = useState<LevelDifficulty>("B1");
  const [mnemonic, setMnemonic] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  // Every definition of the word just picked (from `/words/dictionary/:word`), so the user
  // chooses which meanings to save.
  const [definitionOptions, setDefinitionOptions] = useState<
    DefinitionOption[]
  >([]);
  const [lookedUpWord, setLookedUpWord] = useState("");
  // Datamuse returns `defs` alongside when `md=d` is set — cache them to auto-fill if
  // dictionaryapi.dev fails.
  const datamuseDefsRef = useRef<Record<string, string[]>>({});
  const [autoFilled, setAutoFilled] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  // Datamuse answered with zero matches for what was typed — the word is not in its index,
  // so the chip list is replaced by the AI generator instead of unrelated fallback words.
  const [hasNoSuggestions, setHasNoSuggestions] = useState(false);
  // Why `POST /words/generate` did not fill the form — it is the only feedback that block has.
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [isGeneratingWord, setIsGeneratingWord] = useState(false);
  // A picked suggestion no free source could define. AI costs xu, so it is
  // offered for it rather than run on its own.
  const [undefinedWord, setUndefinedWord] = useState("");
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  // Id of the meaning waiting on `POST /words/example` — only one request at a time.
  const [generatingExampleId, setGeneratingExampleId] = useState<string | null>(
    null,
  );
  // Keyed per meaning, otherwise one failure renders under every meaning block.
  const [exampleError, setExampleError] = useState<{
    meaningId: string;
    message: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  // Set when `/words` rejected the word (e.g. 422 "Word not found"). The local
  // copy is already saved by then, so this keeps the modal open to say the word
  // will not sync — and blocks a resubmit that would add a second local copy.
  const [syncError, setSyncError] = useState<string | null>(null);

  // Excel Import state
  const [isDragOver, setIsDragOver] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedWordRow[]>([]);
  const [showGuide, setShowGuide] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  // Failures reported by `/words/bulk` (e.g. duplicate headwords) — shown after
  // submit so the user knows which rows did not sync, even though the rest did.
  const [bulkFailures, setBulkFailures] = useState<
    { headword: string; error: string }[]
  >([]);

  const resetExcelState = () => {
    setExcelFile(null);
    setParsedRows([]);
    setBulkFailures([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (isOpen) setSetId(initialSetId);
  }, [isOpen, initialSetId]);

  useEffect(() => {
    if (!isOpen) {
      resetExcelState();
      setDefinitionOptions([]);
      setLookedUpWord("");
      setExampleError(null);
      setHasNoSuggestions(false);
      setAiNotice(null);
      setUndefinedWord("");
      setSyncError(null);
      setRandomNotice(null);
      setNewSetName(null);
      setSetError(null);
    }
  }, [isOpen]);

  const cacheDatamuseDefs = (items: WordSuggestion[]) => {
    items.forEach((item) => {
      if (item.defs?.length) {
        datamuseDefsRef.current[item.word.toLowerCase()] = item.defs;
      }
    });
  };

  /** Fetches the defs for exactly one word — for when the cache has none because the user typed
   *  the word instead of picking a suggestion. */
  const fetchDatamuseDefs = async (target: string): Promise<string[]> => {
    const cached = datamuseDefsRef.current[target.toLowerCase()];
    if (cached?.length) return cached;

    try {
      const res = await fetch(
        `https://api.datamuse.com/words?sp=${encodeURIComponent(target)}&md=d&max=1`,
      );
      if (!res.ok) return [];
      const data: WordSuggestion[] = await res.json();
      if (!Array.isArray(data)) return [];
      cacheDatamuseDefs(data);
      const hit = data.find(
        (item) => item.word.toLowerCase() === target.toLowerCase(),
      );
      return hit?.defs ?? [];
    } catch (err) {
      console.warn("Datamuse defs fetch error:", err);
      return [];
    }
  };

  // Fetch Datamuse suggestions when user types prefix (e.g. "bea" -> "bea", "bean", "beautiful")
  useEffect(() => {
    const trimmed = word.trim();
    setAiNotice(null);
    if (!trimmed) {
      setHasNoSuggestions(false);
      setSuggestions([
        "teacher",
        "beautiful",
        "innovate",
        "generous",
        "perseverance",
      ]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const res = await fetch(
          `https://api.datamuse.com/words?sp=${encodeURIComponent(trimmed)}*&max=8&md=d`,
        );
        const data: WordSuggestion[] = res.ok ? await res.json() : [];
        if (Array.isArray(data) && data.length > 0) {
          cacheDatamuseDefs(data);
          // Put exact prefix first if present, followed by suggestions
          const wordsList = data.map((item) => item.word);
          setSuggestions(Array.from(new Set(wordsList)));
          setHasNoSuggestions(false);
        } else {
          // An empty answer means the word does not exist — the local fallback would only
          // list unrelated defaults here, so offer AI generation instead.
          setSuggestions([]);
          setHasNoSuggestions(true);
        }
      } catch (err) {
        // A network failure is not "word not found" — keep the local suggestions.
        console.warn("Datamuse API error:", err);
        setSuggestions(getRelatedWordSuggestions(trimmed));
        setHasNoSuggestions(false);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [word]);

  if (!isOpen) return null;

  const handleModalClose = () => {
    resetExcelState();
    onClose();
  };

  const mapPartOfSpeech = (posStr?: string): string => {
    if (!posStr) return "n.";
    const lower = posStr.toLowerCase();
    if (lower.includes("noun") || lower === "n") return "n.";
    if (lower.includes("verb") || lower === "v") return "v.";
    if (lower.includes("adj") || lower.includes("adjective")) return "adj.";
    if (lower.includes("adv") || lower.includes("adverb")) return "adv.";
    if (lower.includes("prep") || lower.includes("preposition")) return "prep.";
    return "n.";
  };

  /**
   * Writes a finished lookup over the form. Shared by the suggestion path and the AI
   * generator, since `POST /words/generate` answers the same shape as the dictionary.
   */
  const applyLookup = (result: {
    headword: string;
    options: DefinitionOption[];
    ipa: string;
    audioUrl?: string;
    pos: string;
    definition: string;
    example: string;
    level: LevelDifficulty;
  }) => {
    setDefinitionOptions(result.options);
    setIpa(result.ipa);
    setAudioUrl(result.audioUrl || "");
    setPos(result.pos);
    setMeanings((prev) => [
      {
        ...(prev[0] ?? createMeaning()),
        definition: result.definition || tw.form.fallbackDefinition(result.headword),
        // Whatever is here was written for another word.
        meaningVi: "",
        // Leave it blank when there is no example — blank is what surfaces the AI button.
        examples: [result.example],
      },
      ...prev.slice(1),
    ]);
    setLevel(result.level);

    setAutoFilled(true);
    setTimeout(() => setAutoFilled(false), 3000);
  };

  /**
   * `POST /words/generate`, flattened into the same fields a dictionary lookup produces.
   * Returns null when AI carried no usable meaning, so each caller keeps its own fallback.
   */
  const fetchAIEntry = async (
    headword: string,
    cefrLevel: LevelDifficulty,
  ): Promise<{
    word: string;
    options: DefinitionOption[];
    ipa: string;
    audioUrl: string;
    pos: string;
    definition: string;
    example: string;
  } | null> => {
    const data = await generateWordEntry({ headword, cefrLevel });
    const entry = data[0];
    if (!entry) return null;

    const options = buildDefinitionOptions(entry);
    if (options.length === 0) return null;

    const firstMeaning = entry.meanings?.[0];
    const firstDef = firstMeaning?.definitions?.[0];

    return {
      word: entry.word?.trim() || headword,
      options,
      ipa:
        entry.phonetic?.trim() ||
        entry.phonetics?.find((p) => p.text?.trim())?.text?.trim() ||
        "",
      audioUrl:
        entry.phonetics?.find((p) => p.audio?.trim())?.audio?.trim() || "",
      pos: mapPartOfSpeech(firstMeaning?.partOfSpeech),
      definition: firstDef?.definition?.trim() || "",
      example: firstDef?.example?.trim() || "",
    };
  };

  /**
   * The AI word generator, offered when Datamuse has no match for what was typed —
   * `POST /words/generate` writes the entry the dictionary does not carry.
   */
  const handleGenerateWithAI = async () => {
    const headword = word.trim();
    if (!headword || isGeneratingWord) return;

    soundFX.playPop();
    setAiNotice(null);
    setSyncError(null);
    setExampleError(null);
    setIsGeneratingWord(true);

    try {
      const ai = await fetchAIEntry(headword, level);

      if (!ai) {
        setAiNotice(tw.errors.aiNoMeaning(headword));
        return;
      }

      // The generator may normalize the spelling (`runing` -> `running`). Move the input with
      // it, otherwise the field's own guard reads the panel as stale and clears it.
      setWord(ai.word);
      setLookedUpWord(ai.word);
      setUndefinedWord("");

      applyLookup({
        headword: ai.word,
        options: ai.options,
        ipa: ai.ipa,
        audioUrl: ai.audioUrl,
        pos: ai.pos,
        definition: ai.definition,
        example: ai.example,
        level,
      });
    } catch (err) {
      console.warn("Generate word error:", err);
      // A rejection names its own reason; a network failure only carries the browser's
      // English "Failed to fetch", so that one gets the Vietnamese wording instead.
      const rejected =
        err instanceof ApiError && !err.isNetworkError && err.message;
      setAiNotice(rejected || tw.errors.aiFailed);
    } finally {
      setIsGeneratingWord(false);
    }
  };

  /** Fills the form with a catalog word the account doesn't have; saves nothing. */
  const handleRandomWord = async () => {
    if (isRolling) return;
    soundFX.playPop();
    setRandomNotice(null);
    setSyncError(null);
    setExampleError(null);
    setIsRolling(true);

    try {
      const { entry, cefrLevel: wordLevel } = await fetchRandomWord(
        cefrLevel,
        lookedUpWord || undefined,
      );
      const options = entry ? buildDefinitionOptions(entry) : [];
      if (!entry || options.length === 0) {
        setRandomNotice(tw.errors.noRandomWord);
        return;
      }

      const firstMeaning = entry.meanings?.[0];
      const firstDef = firstMeaning?.definitions?.[0];

      setWord(entry.word);
      setLookedUpWord(entry.word);
      // Nothing of the word shown before may be saved with this one.
      setMeanings([createMeaning()]);
      setMnemonic("");
      applyLookup({
        headword: entry.word,
        options,
        ipa: entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || "",
        audioUrl: entry.phonetics?.find((p) => p.audio)?.audio || "",
        pos: mapPartOfSpeech(firstMeaning?.partOfSpeech),
        definition: firstDef?.definition?.trim() || "",
        example: firstDef?.example?.trim() || "",
        level: LEVELS.find((l) => l === wordLevel) ?? (wordLevel === "C2" ? "C1" : level),
      });
    } catch (err) {
      console.warn("Random word error:", err);
      setRandomNotice(tw.errors.randomFailed);
    } finally {
      setIsRolling(false);
    }
  };

  const handleCreateSet = async () => {
    const name = newSetName?.trim();
    if (!name || isCreatingSet) return;
    setIsCreatingSet(true);
    setSetError(null);
    try {
      const created = await createVocabularySet(name);
      await onSetsChanged?.();
      setSetId(created.id);
      setNewSetName(null);
    } catch (err) {
      console.warn("Create set error:", err);
      setSetError(tw.errors.createSetFailed);
    } finally {
      setIsCreatingSet(false);
    }
  };

  const handleSelectSuggestion = async (suggestedWord: string) => {
    soundFX.playPop();
    setWord(suggestedWord);
    setSyncError(null);
    setIsLoadingDetails(true);
    setDefinitionOptions([]);
    setLookedUpWord(suggestedWord);
    setExampleError(null);
    setUndefinedWord("");
    setAiNotice(null);

    let options: DefinitionOption[] = [];
    const localDetails = getWordDetails(suggestedWord);
    let fetchedIpa = localDetails?.ipa || "";
    let fetchedAudio = "";
    let fetchedPos = localDetails?.pos || "n.";
    let fetchedDef = localDetails?.vietnamese || "";
    let fetchedExample = localDetails?.example || "";
    let fetchedLevel = localDetails?.level || "B1";

    try {
      const data = await fetchWordDictionary(suggestedWord);
      if (Array.isArray(data) && data.length > 0) {
        const entry = data[0];
        options = buildDefinitionOptions(entry);

        if (!fetchedIpa) {
          fetchedIpa =
            entry.phonetic ||
            entry.phonetics?.find((p) => p.text)?.text ||
            `/${suggestedWord}/`;
        }
        fetchedAudio = entry.phonetics?.find((p) => p.audio)?.audio || "";

        if (entry.meanings && entry.meanings.length > 0) {
          const firstMeaning = entry.meanings[0];
          if (!localDetails) {
            fetchedPos = mapPartOfSpeech(firstMeaning.partOfSpeech);
          }

          if (firstMeaning.definitions && firstMeaning.definitions.length > 0) {
            const firstDef = firstMeaning.definitions[0];
            if (!fetchedDef) {
              fetchedDef = firstDef.definition || "";
            }
            if (!fetchedExample && firstDef.example) {
              fetchedExample = firstDef.example;
            }
          }
        }
      }
    } catch (err) {
      console.warn("Dictionary API fetch error:", err);
    }

    // The backend dictionary lookup fails often (rate limits) — Datamuse already has defs + POS.
    if (!fetchedDef || options.length === 0) {
      const defs = await fetchDatamuseDefs(suggestedWord);
      if (defs.length > 0) {
        if (options.length === 0) {
          options = buildDefinitionOptionsFromDefs(defs);
        }
        const { pos: datamusePos, definition } = parseDatamuseDef(defs[0]);
        if (!fetchedDef) {
          fetchedDef = definition;
        }
        if (!localDetails && datamusePos) {
          fetchedPos = datamusePos;
        }
      }
    }

    setIsLoadingDetails(false);
    if (!fetchedDef && options.length === 0) setUndefinedWord(suggestedWord);

    applyLookup({
      headword: suggestedWord,
      options,
      ipa: fetchedIpa,
      audioUrl: fetchedAudio,
      pos: fetchedPos,
      definition: fetchedDef,
      example: fetchedExample,
      level: fetchedLevel as LevelDifficulty,
    });
  };

  const isDefinitionPicked = (text: string) =>
    meanings.some(
      (m) => m.definition.trim().toLowerCase() === text.trim().toLowerCase(),
    );

  /** Tapping a looked-up definition adds it to / removes it from the meanings that will be saved. */
  const handleToggleDefinition = (option: DefinitionOption) => {
    soundFX.playPop();
    const key = option.definition.trim().toLowerCase();

    setMeanings((prev) => {
      const existingIdx = prev.findIndex(
        (m) => m.definition.trim().toLowerCase() === key,
      );
      if (existingIdx >= 0) {
        // Always keep at least one meaning field so the form is never completely empty.
        return prev.length === 1
          ? [createMeaning()]
          : prev.filter((_, i) => i !== existingIdx);
      }

      const filled = {
        definition: option.definition,
        examples: [option.example || ""],
      };
      const emptyIdx = prev.findIndex((m) => !m.definition.trim());
      if (emptyIdx >= 0) {
        return prev.map((m, i) => (i === emptyIdx ? { ...m, ...filled } : m));
      }
      return [...prev, { ...createMeaning(), ...filled }];
    });
  };

  const handleAddMeaning = () => {
    setMeanings((prev) => [...prev, createMeaning()]);
  };

  const handleRemoveMeaning = (meaningId: string) => {
    setMeanings((prev) =>
      prev.length > 1 ? prev.filter((m) => m.id !== meaningId) : prev,
    );
  };

  const handleMeaningChange = (
    meaningId: string,
    field: "definition" | "meaningVi",
    value: string,
  ) => {
    setMeanings((prev) =>
      prev.map((m) => (m.id === meaningId ? { ...m, [field]: value } : m)),
    );
  };

  const handleAddExample = (meaningId: string) => {
    setMeanings((prev) =>
      prev.map((m) =>
        m.id === meaningId ? { ...m, examples: [...m.examples, ""] } : m,
      ),
    );
  };

  const handleRemoveExample = (meaningId: string, exampleIndex: number) => {
    setMeanings((prev) =>
      prev.map((m) =>
        m.id === meaningId && m.examples.length > 1
          ? { ...m, examples: m.examples.filter((_, i) => i !== exampleIndex) }
          : m,
      ),
    );
  };

  const handleExampleChange = (
    meaningId: string,
    exampleIndex: number,
    value: string,
  ) => {
    setMeanings((prev) =>
      prev.map((m) =>
        m.id === meaningId
          ? {
              ...m,
              examples: m.examples.map((ex, i) =>
                i === exampleIndex ? value : ex,
              ),
            }
          : m,
      ),
    );
  };

  /** The button only shows when this meaning has no example at all — either the dictionary
   *  returned none, or the user cleared every field. */
  const handleGenerateExample = async (meaning: MeaningDraft) => {
    const targetWord = word.trim();
    if (!targetWord || generatingExampleId) return;

    // A definition sharpens the request but is not required. When this meaning has none, borrow
    // the first definition the lookup returned so `meaning` still says which sense to write for.
    const definition =
      meaning.definition.trim() ||
      definitionOptions
        .find((option) => option.definition.trim())
        ?.definition.trim() ||
      "";

    soundFX.playPop();
    setGeneratingExampleId(meaning.id);
    setExampleError(null);

    try {
      const example = await generateWordExample({
        word: targetWord.toLowerCase(),
        meaning: definition,
        partOfSpeech: fullPos(pos),
        cefrLevel: level,
      });

      if (!example) {
        setExampleError({
          meaningId: meaning.id,
          message: tw.errors.noExample,
        });
        return;
      }

      // Fill the first empty (or filler) example input; never overwrite a sentence the user typed.
      setMeanings((prev) =>
        prev.map((m) => {
          if (m.id !== meaning.id) return m;
          const emptyIdx = m.examples.findIndex((ex) =>
            isPlaceholderExample(ex, targetWord),
          );
          return emptyIdx >= 0
            ? {
                ...m,
                examples: m.examples.map((ex, i) =>
                  i === emptyIdx ? example : ex,
                ),
              }
            : { ...m, examples: [...m.examples, example] };
        }),
      );
    } catch (err) {
      console.warn("Generate example API error:", err);
      setExampleError({
        meaningId: meaning.id,
        // With no definition to send, a rejection is most likely the API refusing an empty
        // `meaning` — point at that instead of a dead-end "try again later".
        // Out of xu, over a daily limit or past the month's AI budget: the
        // server's own words say which.
        message:
          err instanceof ApiError && [402, 429, 503].includes(err.status)
            ? err.message
            : definition
          ? tw.errors.exampleFailed
          : tw.errors.exampleNeedsDefinition,
      });
    } finally {
      setGeneratingExampleId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const firstDefinition = meanings[0]?.definition.trim();
    if (!word.trim() || !firstDefinition) return;

    setIsSubmitting(true);
    setSyncError(null);

    const firstExample = meanings[0]?.examples
      .map((ex) => ex.trim())
      .find((ex) => !isPlaceholderExample(ex, word));

    // Every meaning the form holds, so the review card can page through them
    // right away instead of waiting for the backend copy to come back.
    const wordMeanings: WordMeaning[] = meanings
      .filter((m) => m.definition.trim())
      .map((m) => ({
        pos: pos || "n.",
        definition: m.definition.trim(),
        meaningVi: m.meaningVi.trim() || undefined,
        example:
          m.examples
            .map((ex) => ex.trim())
            .find((ex) => !isPlaceholderExample(ex, word)) || "",
        translation: "",
      }));

    const newWordItem: Word = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      word: word.trim().toLowerCase(),
      ipa: ipa.trim(),
      pos: pos || "n.",
      definition: firstDefinition,
      meaningVi: wordMeanings[0]?.meaningVi,
      example: firstExample || "",
      translation: tw.form.fallbackTranslation(word.trim()),
      meanings: wordMeanings,
      level,
      category: ((vocabularySets.find((s) => s.id === setId) ?? defaultSet)?.name ??
        FALLBACK_CATEGORY) as WordCategory,
      mnemonic: mnemonic.trim() || undefined,
    };

    onAddWord(newWordItem);

    const definitions: WordDefinitionRequest[] = meanings
      .filter((m) => m.definition.trim())
      .map((m) => {
        // Send only a real sentence — filler stored on the account reads back as a genuine
        // example forever after, and hides the "generate with AI" button next time.
        const example = m.examples
          .map((ex) => ex.trim())
          .find((ex) => !isPlaceholderExample(ex, word));
        return {
          definition: m.definition.trim(),
          meaningVi: m.meaningVi.trim(),
          partOfSpeech: pos,
          ...(example ? { example } : {}),
        };
      });

    // A set deleted since it was picked falls back to the default one.
    const vocabularySetId = vocabularySets.find((s) => s.id === setId)?.id;

    try {
      // Without a numeric account id the word can only live locally — a
      // signed-out session has no bearer token to file it under.
      if (getCurrentUserId() === null) throw new Error("No signed-in session");

      const request: AddWordRequest = {
        headword: newWordItem.word,
        ...(vocabularySetId !== undefined ? { vocabularySetId } : {}),
        ipaPronunciation: newWordItem.ipa || undefined,
        audioUrl,
        cefrLevel: level,
        definitions,
      };

      const addWordResponse = await addWord(request);
      if (addWordResponse?.word && addWordResponse?.definitions) {
        // The optimistic entry above carries a local-only id, so the backend's
        // id and `dueAt` have to replace it — otherwise the same word exists
        // twice (locally as `custom_…`, remotely as a number) and nothing that
        // keys off the backend id, review reminders included, can find it.
        const srs = mapAddWordResponseToSRS(addWordResponse);
        if (srs) {
          onWordSynced?.(
            newWordItem.id,
            mapAddWordResponseToWord(addWordResponse, vocabularySets, newWordItem),
            srs,
          );
        }
      }
    } catch (err) {
      console.error("API addWord error:", err);
      // A rejection the backend spelled out (`success: false`, e.g. 422 "Word not
      // found") will never succeed on retry, so say so instead of closing as if
      // the word had synced. A network error stays silent: it is transient and
      // the local copy already covers it.
      if (err instanceof ApiError && !err.isNetworkError) {
        setSyncError(tw.errors.notSynced(newWordItem.word, err.message));
        setIsSubmitting(false);
        return;
      }
    }

    soundFX.playCorrect();

    setIsSubmitting(false);
    setSyncError(null);
    // Reset form
    setWord("");
    setIpa("");
    setAudioUrl("");
    setDefinitionOptions([]);
    setLookedUpWord("");
    setMeanings([createMeaning()]);
    setSetId(null);
    setMnemonic("");
    handleModalClose();
  };

  // Parse uploaded Excel or CSV file
  const processFile = async (file: File) => {
    // Cap the input before it reaches the spreadsheet parser: the file is untrusted.
    if (file.size > MAX_IMPORT_BYTES) {
      alert(tw.excel.fileTooLarge);
      return;
    }
    setExcelFile(file);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawData: Record<string, any>[] =
        XLSX.utils.sheet_to_json(worksheet);
      if (rawData.length > MAX_IMPORT_ROWS) {
        alert(tw.excel.tooManyRows(MAX_IMPORT_ROWS));
        return;
      }

      const parsed: ParsedWordRow[] = rawData.map((row) => {
        const wordVal = getRowVal(row, [
          "word",
          "từ tiếng anh",
          "từ vựng",
          "tu tieng anh",
          "tu vung",
          "english",
        ]);
        const { definition: defVal, meaningVi } = getRowMeanings(row);
        const ipaVal = getRowVal(row, ["ipa", "phiên âm", "phien am"]);
        const posVal = getRowVal(row, [
          "pos",
          "từ loại",
          "tu loai",
          "part of speech",
        ]);
        const exVal = getRowVal(row, [
          "example",
          "ví dụ",
          "vi du",
          "câu ví dụ",
        ]);
        const catVal = getRowVal(row, [
          "category",
          "bộ từ",
          "bo tu",
          "danh mục",
        ]);
        const lvlVal = getRowVal(row, [
          "level",
          "cấp độ",
          "cap do",
          "trình độ",
        ]);
        const mneVal = getRowVal(row, [
          "mnemonic",
          "mẹo nhớ",
          "meo nho",
          "ghi nhớ",
        ]);

        const isValidWord = wordVal.length > 0;
        const isValidDef = defVal.length > 0;
        const isValid = isValidWord && isValidDef;

        let errorReason: ImportRowError | undefined;
        if (!isValidWord && !isValidDef) {
          errorReason = "missingBoth";
        } else if (!isValidWord) {
          errorReason = "missingWord";
        } else if (!isValidDef) {
          errorReason = "missingDefinition";
        }

        // Validate Level
        let finalLvl: LevelDifficulty = "B1";
        const matchedLvl = LEVELS.find(
          (l) => l.toLowerCase() === lvlVal.toLowerCase(),
        );
        if (matchedLvl) finalLvl = matchedLvl;

        return {
          raw: row,
          word: wordVal.toLowerCase(),
          definition: defVal,
          meaningVi,
          ipa: ipaVal,
          pos: posVal || "n.",
          example: exVal || "",
          // As the sheet wrote it; matched to a set when previewed and sent.
          category: catVal as WordCategory,
          level: finalLvl,
          mnemonic: mneVal || undefined,
          isValid,
          errorReason,
        };
      });

      setParsedRows(parsed);
      soundFX.playPop();
    } catch (err) {
      console.error("Error parsing Excel file:", err);
      alert(tw.excel.unreadable);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleBulkSubmit = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) return;

    setIsBulkSubmitting(true);
    setBulkFailures([]);

    // Optimistic local entries first, same as the single-word form — the
    // library updates immediately and a sync (or a failure) is reconciled
    // once `/words/bulk` answers.
    const newWordsList: Word[] = validRows.map((r, index) => ({
      id: `custom_import_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 5)}`,
      word: r.word,
      definition: r.definition,
      meaningVi: r.meaningVi || undefined,
      ipa: r.ipa,
      pos: r.pos,
      example: r.example,
      // The sheet no longer carries a translation column; the example's
      // Vietnamese meaning is not imported.
      translation: "",
      category: ((findSet(r.category) ?? defaultSet)?.name ??
        FALLBACK_CATEGORY) as WordCategory,
      level: r.level,
      mnemonic: r.mnemonic,
    }));

    if (onAddWords) {
      onAddWords(newWordsList);
    } else {
      newWordsList.forEach((w) => onAddWord(w));
    }

    soundFX.playCorrect();

    if (getCurrentUserId() === null) {
      // No signed-in session — stays local-only, same as a signed-out
      // single-word add.
      setIsBulkSubmitting(false);
      handleModalClose();
      return;
    }

    const requests: AddBulkWordsRequest = {
      words: validRows.map((r, index) => {
        const vocabularySetId = findSet(r.category)?.id;
        return {
          headword: newWordsList[index].word,
          ...(vocabularySetId !== undefined ? { vocabularySetId } : {}),
          ipaPronunciation: newWordsList[index].ipa || undefined,
          audioUrl: "",
          cefrLevel: r.level,
          definitions: [
            {
              // Mirrors the single-word form: the meaning the user typed is what
              // gets written to the backend's `definition` column so it
              // round-trips. The example's translation has no backend slot.
              definition: r.definition,
              meaningVi: r.meaningVi,
              partOfSpeech: r.pos,
              ...(r.example.trim() ? { example: r.example.trim() } : {}),
            },
          ],
        };
      })
    };

    try {
      const results = await addWordsBulk(requests);
      const failures: { headword: string; error: string }[] = [];

      results.forEach((result: BulkAddWordResult, index) => {
        const localWord = newWordsList[index];
        if (!localWord) return;

        if (result.success && result.word && result.definitions) {
          const srs = mapAddWordResponseToSRS({
            word: result.word,
            definitions: result.definitions,
          });
          if (srs) {
            onWordSynced?.(
              localWord.id,
              mapBackendWordToWord(result.word, result.definitions, vocabularySets, localWord),
              srs,
            );
          }
        } else {
          failures.push({ headword: result.headword, error: result.error ?? tw.excel.unknownError });
        }
      });

      setBulkFailures(failures);
      // The import itself is counted once, as `add_words { source: 'excel' }`
      // in page.tsx; this only reports how the backend sync of it went.
      trackEvent("import_sync_result", {
        total: results.length,
        succeeded: results.length - failures.length,
        failed: failures.length,
      });
      // Nothing to review — close like a normal successful import. When some
      // rows failed (e.g. duplicates), keep the modal open so the user can
      // see which ones before dismissing.
      if (failures.length === 0) {
        handleModalClose();
      }
    } catch (err) {
      console.error("API addWordsBulk error:", err);
      // The optimistic local entries already stand. A rejection the backend
      // spelled out (`success: false`) applies to the whole batch and will not
      // resolve on retry, so name it per row in the panel below instead of
      // closing as if everything synced. A network error keeps the old
      // degrade-to-local close.
      if (err instanceof ApiError && !err.isNetworkError) {
        setBulkFailures(
          newWordsList.map((w) => ({ headword: w.word, error: err.message })),
        );
      } else {
        handleModalClose();
      }
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-3 md:p-4">
        <div className="w-full max-w-lg sm:max-w-xl md:max-w-2xl bg-white dark:bg-slate-800 rounded-[32px] p-5 md:p-7 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-4 animate-scaleUp max-h-[92dvh] overflow-y-auto overscroll-contain">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-blue-600 border-clay border-blue-400 text-white shadow-clay">
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-slate-100">
                  {tw.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {tw.subtitle}
                </p>
              </div>
            </div>
            <button
              onClick={handleModalClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-900/60 rounded-2xl border-clay border-blue-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab("single")}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "single"
                  ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-clay-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{tw.tabs.single}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("excel")}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "excel"
                  ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-clay-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>{tw.tabs.excel}</span>
            </button>
          </div>

          {/* TAB 1: Single Word Form */}
          {activeTab === "single" && (
            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              {/* Word Input & Smart Suggestions */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {tw.form.wordLabel}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleRandomWord()}
                    disabled={isRolling}
                    className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 active:scale-95 disabled:opacity-50 transition-all"
                  >
                    <Dices className={`w-3.5 h-3.5 ${isRolling ? "animate-spin" : ""}`} />
                    {tw.form.randomWord}
                  </button>
                  {autoFilled && (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 animate-pulse">
                      <Check className="w-3.5 h-3.5" /> {tw.form.autoFilled}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={word}
                  onChange={(e) => {
                    setWord(e.target.value);
                    setSyncError(null);
                    if (
                      e.target.value.trim().toLowerCase() !==
                      lookedUpWord.toLowerCase()
                    ) {
                      setDefinitionOptions([]);
                      setLookedUpWord("");
                    }
                  }}
                  placeholder={tw.form.wordPlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {randomNotice && (
                  <p role="status" className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    {randomNotice}
                  </p>
                )}

                {/* Once a word is picked this panel replaces the suggestion list; typing a new word
                  brings the suggestions back. */}
                {definitionOptions.length > 0 ? (
                  <div className="p-3.5 rounded-2xl border-clay border-blue-300 dark:border-blue-800/60 bg-blue-50 dark:bg-slate-800 shadow-clay space-y-2.5 animate-slideUp">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                      <span className="flex items-center gap-1.5">
                        <span>{tw.form.definitionsOf(lookedUpWord)}</span>
                      </span>
                      <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-blue-100/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-extrabold">
                        {tw.form.meaningCount(definitionOptions.length)}
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                      {definitionOptions.map((option) => {
                        const picked = isDefinitionPicked(option.definition);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleToggleDefinition(option)}
                            className={`w-full text-left px-3 py-2 rounded-xl border-clay text-xs transition-all duration-200 active:scale-[0.99] flex items-start gap-2 ${
                              picked
                                ? "border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 shadow-clay-sm"
                                : "border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-clay-sm hover:border-blue-500 dark:hover:border-blue-400"
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {picked ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Plus className="w-3.5 h-3.5 text-blue-500" />
                              )}
                            </span>
                            <span className="flex-1 space-y-0.5">
                              <span className="block font-medium leading-snug">
                                {option.definition}
                                {option.posLabel && (
                                  <span className="ml-1 font-extrabold text-blue-600 dark:text-blue-400">
                                    ({option.posLabel})
                                  </span>
                                )}
                              </span>
                              {option.example && (
                                <span className="block italic text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                  {option.example}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : hasNoSuggestions ? (
                  /* Datamuse found nothing for this input — the chips are replaced by the
                    AI generator so the user still has a way forward. */
                  <div className="p-3.5 rounded-2xl border-clay border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-slate-800 shadow-clay space-y-2.5 animate-slideUp">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                      <span className="flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                        <span>{tw.form.noSuggestions(word.trim())}</span>
                      </span>
                      {isLoadingSuggestions && (
                        <RefreshCw className="w-3 h-3 shrink-0 animate-spin text-amber-500" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateWithAI}
                      disabled={isLoadingDetails || isGeneratingWord}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-clay border-blue-300 dark:border-blue-800 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 text-xs font-extrabold shadow-clay-sm hover:shadow-clay hover:bg-blue-600 hover:text-white hover:border-blue-500 dark:hover:text-white transition-all duration-200 active:scale-95 disabled:opacity-50"
                    >
                      {isGeneratingWord ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>{tw.form.generatingWord}</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4" />
                          <span>{tw.form.generateWord}{price(prices?.wordEntry)}</span>
                        </>
                      )}
                    </button>

                    {aiNotice && (
                      <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {aiNotice}
                      </p>
                    )}
                  </div>
                ) : (
                  /* Datamuse API Smart Suggestions Chips */
                  suggestions.length > 0 && (
                    <div className="p-3.5 bg-blue-50 dark:bg-slate-800 rounded-2xl border-clay border-blue-300 dark:border-blue-800/60 shadow-clay space-y-2.5 animate-slideUp transition-all">
                      <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 dark:text-blue-300">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                          <span>{tw.form.suggestionsTitle}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-100/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-extrabold">
                          {isLoadingSuggestions ? (
                            <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />
                          ) : (
                            tw.form.suggestionCount(suggestions.length)
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {suggestions.map((sug, idx) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => handleSelectSuggestion(sug)}
                            disabled={isLoadingDetails}
                            style={{ animationDelay: `${idx * 40}ms` }}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold border-clay border-blue-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-600 hover:text-white dark:hover:text-white transition-all duration-200 shadow-clay-sm hover:shadow-clay active:scale-95 disabled:opacity-50 animate-popIn flex items-center gap-1 group"
                          >
                            <span className="text-blue-500 group-hover:text-white transition-colors font-extrabold">
                              +
                            </span>
                            <span>{sug}</span>
                          </button>
                        ))}
                      </div>

                      {isLoadingDetails && (
                        <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-100/70 dark:bg-blue-900/40 p-2.5 rounded-xl border-clay border-blue-300 dark:border-blue-800 animate-pulse">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          <span>{tw.form.loadingDetails}</span>
                        </div>
                      )}
                    </div>
                  )
                )}

                {!hasNoSuggestions && undefinedWord !== "" && undefinedWord === word.trim() && (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                      {tw.form.undefinedWord(undefinedWord)}
                    </p>
                    <button
                      type="button"
                      onClick={handleGenerateWithAI}
                      disabled={isGeneratingWord}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-clay border-blue-300 dark:border-blue-800 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 text-xs font-extrabold shadow-clay-sm active:scale-95 disabled:opacity-50 transition-all"
                    >
                      {isGeneratingWord ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Wand2 className="w-4 h-4" />
                      )}
                      <span>{tw.form.generateWord}{price(prices?.wordEntry)}</span>
                    </button>
                    {aiNotice && (
                      <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {aiNotice}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* IPA & Part of Speech */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {tw.form.ipaLabel}
                  </label>
                  <input
                    type="text"
                    value={ipa}
                    onChange={(e) => setIpa(e.target.value)}
                    placeholder="/ˈtiː.tʃər/"
                    className="w-full px-3 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {tw.form.posLabel}
                  </label>
                  <div className="relative">
                    <select
                      value={pos}
                      onChange={(e) => setPos(e.target.value)}
                      className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="n.">{tw.form.pos.noun}</option>
                      <option value="v.">{tw.form.pos.verb}</option>
                      <option value="adj.">{tw.form.pos.adjective}</option>
                      <option value="adv.">{tw.form.pos.adverb}</option>
                      <option value="phrase">{tw.form.pos.phrase}</option>
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Meanings (Definitions) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {tw.form.definitionLabel}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMeaning}
                    className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline"
                  >
                    <Plus className="w-3 h-3" />
                    {tw.form.addMeaning}
                  </button>
                </div>

                {meanings.map((meaning, mIndex) => (
                  <div
                    key={meaning.id}
                    className="p-3 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {tw.form.meaningN(mIndex + 1)}
                      </span>
                      {meanings.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMeaning(meaning.id)}
                          className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required={mIndex === 0}
                      value={meaning.definition}
                      onChange={(e) =>
                        handleMeaningChange(
                          meaning.id,
                          "definition",
                          e.target.value,
                        )
                      }
                      placeholder={tw.form.definitionPlaceholder}
                      className="w-full px-3 py-2 rounded-lg border-clay border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      value={meaning.meaningVi}
                      onChange={(e) =>
                        handleMeaningChange(
                          meaning.id,
                          "meaningVi",
                          e.target.value,
                        )
                      }
                      aria-label={tw.form.meaningViLabel}
                      placeholder={tw.form.meaningViPlaceholder}
                      className="w-full px-3 py-2 rounded-lg border-clay border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <div className="space-y-1.5">
                      {meaning.examples.map((ex, eIndex) => (
                        <div key={eIndex} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={ex}
                            onChange={(e) =>
                              handleExampleChange(
                                meaning.id,
                                eIndex,
                                e.target.value,
                              )
                            }
                            placeholder={tw.form.examplePlaceholder}
                            className="flex-1 px-3 py-1.5 rounded-lg border-clay border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {meaning.examples.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveExample(meaning.id, eIndex)
                              }
                              className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* <button
                          type="button"
                          onClick={() => handleAddExample(meaning.id)}
                          className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          + Thêm câu ví dụ
                        </button> */}

                        {/* The dictionary returned no example for this meaning — ask AI for one.
                            Gated on the example alone: a definition improves the request but is
                            not required to offer it. */}
                        {!meaning.examples.some(
                          (ex) => !isPlaceholderExample(ex, word),
                        ) && (
                          <button
                            type="button"
                            onClick={() => handleGenerateExample(meaning)}
                            disabled={
                              generatingExampleId !== null || !word.trim()
                            }
                            className="px-2.5 py-1 rounded-lg border-clay border-clay-lilac dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-blue-700 dark:text-blue-300 shadow-clay-sm hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-200 active:scale-95 disabled:opacity-50 flex items-center gap-1"
                          >
                            {generatingExampleId === meaning.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Sparkles className="w-3 h-3 text-amber-500" />
                            )}
                            <span>
                              {generatingExampleId === meaning.id
                                ? tw.form.writingExample
                                : `${tw.form.generateExample}${price(prices?.example)}`}
                            </span>
                          </button>
                        )}
                      </div>

                      {exampleError?.meaningId === meaning.id && (
                        <p className="text-[11px] font-semibold text-red-500 dark:text-red-400">
                          {exampleError.message}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Category & Level */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {tw.form.setLabel}
                  </label>
                  <div className="relative">
                    <select
                      value={newSetName !== null ? NEW_SET_OPTION : (setId ?? defaultSet?.id ?? "")}
                      onChange={(e) => {
                        setSetError(null);
                        if (e.target.value === NEW_SET_OPTION) {
                          setNewSetName("");
                          return;
                        }
                        setNewSetName(null);
                        setSetId(e.target.value ? Number(e.target.value) : null);
                      }}
                      className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {!defaultSet && <option value="">{tw.form.autoCreatedSet(defaultSetName)}</option>}
                      {vocabularySets.map((set) => (
                        <option key={set.id} value={set.id}>
                          {set.name}
                        </option>
                      ))}
                      <option value={NEW_SET_OPTION}>{tw.form.newSetOption}</option>
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  {newSetName !== null && (
                    <div className="flex items-stretch gap-1.5 mt-1.5">
                      <input
                        autoFocus
                        value={newSetName}
                        onChange={(e) => setNewSetName(e.target.value)}
                        onKeyDown={(e) => {
                          // Enter names the set; it must not submit the word.
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleCreateSet();
                          }
                        }}
                        placeholder={tw.form.newSetName}
                        aria-label={tw.form.newSetName}
                        className="min-w-0 flex-1 px-3 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCreateSet()}
                        disabled={!newSetName.trim() || isCreatingSet}
                        className="shrink-0 px-3 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-40"
                      >
                        {tw.form.createSet}
                      </button>
                    </div>
                  )}
                  {setError && (
                    <p role="alert" className="text-[11px] font-semibold text-red-500 mt-1">
                      {setError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {tw.form.levelLabel}
                  </label>
                  <div className="relative">
                    <select
                      value={level}
                      onChange={(e) =>
                        setLevel(e.target.value as LevelDifficulty)
                      }
                      className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Mnemonic / Tip */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>{tw.form.mnemonicLabel}</span>
                </label>
                <input
                  type="text"
                  value={mnemonic}
                  onChange={(e) => setMnemonic(e.target.value)}
                  placeholder={tw.form.mnemonicPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border-clay border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-clay-inset text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Backend refused the word — the local copy stands, so this is a
                  warning, not a failure. */}
              {syncError && (
                <div className="flex items-start gap-2 p-3 rounded-2xl border-clay border-amber-300 dark:border-amber-900/50 bg-amber-50/80 dark:bg-amber-950/30">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                    {syncError}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="flex-1 py-2.5 rounded-xl border-clay border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  {syncError ? tw.close : tw.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || syncError !== null}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:shadow-clay-inset text-white text-xs font-bold shadow-clay transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? tw.form.saving
                      : syncError
                        ? tw.form.savedLocally
                        : tw.form.save}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Excel Import Form */}
          {activeTab === "excel" && (
            <div className="space-y-4 pt-1">
              {/* Quick Action Bar & Guide Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-emerald-50/80 dark:bg-emerald-950/30 border-clay border-emerald-300 dark:border-emerald-900/50 rounded-2xl">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-600 text-white">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      {tw.excel.templateTitle}
                    </h4>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {tw.excel.templateHint}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGuide(!showGuide)}
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-300 dark:border-slate-700 hover:bg-emerald-100 dark:hover:bg-slate-700 transition-all flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showGuide ? tw.excel.hideGuide : tw.excel.showGuide}</span>
                    {showGuide ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={downloadSampleExcel}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-clay-sm transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tw.excel.downloadTemplate}</span>
                  </button>
                </div>
              </div>

              {/* Instruction Guide Accordion */}
              {showGuide && (
                <div className="p-4 bg-slate-50 dark:bg-slate-900 border-clay border-blue-200 dark:border-slate-700 rounded-2xl space-y-3 animate-fadeIn text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                    <h5 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span>{tw.excel.guideTitle}</span>
                    </h5>
                  </div>

                  <p className="leading-relaxed">
                    {tw.excel.guideIntro.p1}{" "}
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {tw.excel.guideIntro.header}
                    </span>
                    {tw.excel.guideIntro.p2}{" "}
                    <span className="font-semibold">{tw.excel.guideIntro.firstSheet}</span>{" "}
                    {tw.excel.guideIntro.p3}{" "}
                    <code className="text-emerald-600">.xlsx</code>,{" "}
                    <code className="text-emerald-600">.xls</code>,{" "}
                    <code className="text-emerald-600">.csv</code>
                    {tw.excel.guideIntro.p4}{" "}
                    <span className="font-semibold">{tw.excel.guideIntro.contains}</span>{" "}
                    {tw.excel.guideIntro.p5}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {EXCEL_COLUMN_GUIDE.map((column) => (
                      <div
                        key={column.label}
                        className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border-clay border-blue-200 dark:border-slate-700 space-y-1.5"
                      >
                        <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                          {column.required && (
                            <span className="text-red-500 font-bold">*</span>
                          )}
                          <span>{column.label}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {column.aliases.map((alias) => (
                            <code
                              key={alias}
                              className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-blue-600 dark:text-blue-400"
                            >
                              {alias}
                            </code>
                          ))}
                        </div>
                        <p className="text-slate-500 leading-relaxed">
                          {column.note}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border-clay border-amber-300 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
                    <p>
                      <span className="font-bold">{tw.excel.guideNote.label}</span>{" "}
                      {tw.excel.guideNote.p1}{" "}
                      <span className="font-semibold">{tw.excel.guideNote.word}</span>{" "}
                      {tw.excel.guideNote.or}{" "}
                      <span className="font-semibold">{tw.excel.guideNote.definition}</span>{" "}
                      {tw.excel.guideNote.p2}
                    </p>
                    <p>
                      {tw.excel.exportNote.p1}{" "}
                      <span className="font-semibold">{tw.excel.exportNote.library}</span>{" "}
                      {tw.excel.exportNote.p2}{" "}
                      <span className="font-semibold">{tw.excel.exportNote.status}</span>{" "}
                      {tw.excel.exportNote.and}{" "}
                      <span className="font-semibold">{tw.excel.exportNote.added}</span>{" "}
                      {tw.excel.exportNote.p3}
                    </p>
                  </div>
                </div>
              )}

              {/* Dropzone File Upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="hidden"
              />

              {!excelFile ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-6 border-2 border-dashed rounded-3xl cursor-pointer text-center transition-all flex flex-col items-center justify-center gap-3 ${
                    isDragOver
                      ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 scale-[0.99]"
                      : "border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-blue-400"
                  }`}
                >
                  <div className="p-3.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shadow-clay-sm">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {tw.excel.dropTitle}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {tw.excel.dropHint}
                    </p>
                  </div>
                  <div className="px-3 py-1 bg-white dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 shadow-clay-sm">
                    {tw.excel.supported}
                  </div>
                </div>
              ) : (
                /* Selected File Summary & Re-upload */
                <div className="p-3.5 bg-slate-100 dark:bg-slate-900 border-clay border-blue-200 dark:border-slate-700 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {excelFile.name}
                      </h5>
                      <p className="text-[11px] text-slate-500">
                        {(excelFile.size / 1024).toFixed(1)} KB •{" "}
                        {tw.excel.rowCount(parsedRows.length)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetExcelState}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-red-600 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{tw.excel.chooseAnother}</span>
                  </button>
                </div>
              )}

              {/* Parsed Rows Preview Table */}
              {parsedRows.length > 0 && (
                <div className="space-y-2">
                  {/* Stats Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {tw.excel.previewTitle(parsedRows.length)}
                    </span>
                    <div className="flex gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {tw.excel.validCount(validCount)}
                      </span>
                      {invalidCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {tw.excel.invalidCount(invalidCount)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Table Box */}
                  <div className="max-h-56 overflow-y-auto rounded-2xl border-clay border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold sticky top-0 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="py-2 px-3">{tw.excel.table.index}</th>
                          <th className="py-2 px-3">{tw.excel.table.word}</th>
                          <th className="py-2 px-3">{tw.excel.table.definition}</th>
                          <th className="py-2 px-3">{tw.excel.table.pos}</th>
                          <th className="py-2 px-3">{tw.excel.table.set}</th>
                          <th className="py-2 px-3 text-right">{tw.excel.table.status}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {parsedRows.slice(0, 50).map((row, index) => (
                          <tr
                            key={index}
                            className={
                              !row.isValid
                                ? "bg-red-50/60 dark:bg-red-950/20 text-red-900 dark:text-red-300"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                            }
                          >
                            <td className="py-2 px-3 font-medium text-slate-400">
                              {index + 1}
                            </td>
                            <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">
                              {row.word || (
                                <span className="text-red-500 italic">
                                  {tw.excel.empty}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 font-medium">
                              {shownMeaning(row).large || (
                                <span className="text-red-500 italic">
                                  {tw.excel.empty}
                                </span>
                              )}
                              {shownMeaning(row).small && (
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                  {shownMeaning(row).small}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                              {row.pos}
                            </td>
                            <td className="py-2 px-3">
                              {row.category && !findSet(row.category) ? (
                                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                                  {tw.excel.unknownSet(row.category, defaultSetName)}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-[10px] font-semibold border-clay border-blue-300 dark:border-blue-800">
                                  {findSet(row.category)?.name ?? defaultSetName}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {row.isValid ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> {tw.excel.valid}
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 dark:text-red-400"
                                  title={row.errorReason && tw.excel.rowErrors[row.errorReason]}
                                >
                                  <AlertCircle className="w-3.5 h-3.5" />{" "}
                                  {row.errorReason && tw.excel.rowErrors[row.errorReason]}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {parsedRows.length > 50 && (
                    <p className="text-center text-[11px] text-slate-500 font-medium pt-1">
                      {tw.excel.previewLimit(50, parsedRows.length, validCount)}
                    </p>
                  )}
                </div>
              )}

              {bulkFailures.length > 0 && (
                <div className="rounded-2xl border-clay border-red-300 dark:border-red-800 bg-red-50/60 dark:bg-red-950/20 p-3 space-y-1.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-700 dark:text-red-300">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {tw.excel.syncFailures(bulkFailures.length)}
                  </p>
                  <ul className="text-[11px] text-red-600 dark:text-red-400 space-y-0.5 max-h-24 overflow-y-auto">
                    {bulkFailures.map((f, i) => (
                      <li key={i}>
                        <span className="font-semibold">{f.headword}</span>: {f.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="flex-1 py-2.5 rounded-xl border-clay border-blue-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  {bulkFailures.length > 0 ? tw.close : tw.cancel}
                </button>
                <button
                  type="button"
                  disabled={validCount === 0 || isBulkSubmitting}
                  onClick={handleBulkSubmit}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white shadow-clay transition-all flex items-center justify-center gap-1.5 ${
                    validCount > 0 && !isBulkSubmitting
                      ? "bg-emerald-600 hover:bg-emerald-700 active:scale-98 cursor-pointer"
                      : "bg-slate-300 dark:bg-slate-700 opacity-60 cursor-not-allowed"
                  }`}
                >
                  {isBulkSubmitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  <span>
                    {isBulkSubmitting ? tw.excel.importing : tw.excel.importValid(validCount)}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalPortal>
  );
};
