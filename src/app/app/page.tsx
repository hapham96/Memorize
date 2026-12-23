'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MobileContainer } from '@/components/layout/MobileContainer';
import { HeaderBar } from '@/components/layout/HeaderBar';
import { BottomNav, SideNav } from '@/components/layout/BottomNav';
import { applyAccent } from '@/lib/accent';
import { resolveLocale, setLocale, tNow, useLocale } from '@/i18n';
import { OnboardingScreen } from '@/components/auth/OnboardingScreen';
import { AppGuideModal } from '@/components/layout/AppGuideModal';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { ResetPasswordScreen, UnsubscribeScreen } from '@/components/auth/PasswordReset';
import { SetPasswordModal } from '@/components/auth/SetPasswordModal';
import { clearResetToken, loadResetToken } from '@/lib/password-reset';
import { clearUnsubscribeToken, loadUnsubscribeToken } from '@/lib/unsubscribe';
import { VerifyEmailBanner, VerifyEmailGate } from '@/components/auth/EmailVerification';
import { StudyAimModal } from '@/components/auth/StudyAimModal';
import type { StudyAim } from '@/data/studyAims';
import { HomeDashboard } from '@/components/dashboard/HomeDashboard';
import { FlashcardQuiz } from '@/components/quiz/FlashcardQuiz';
import { PracticeSection, PracticeTab } from '@/components/practice/PracticeTab';
import { PracticeSession } from '@/components/practice/PracticeSession';
import { ChainScreen } from '@/components/chain/ChainScreen';
import { ChainStart } from '@/types/chain';
import { StoryScreen } from '@/components/story/StoryScreen';
import { StoryStart } from '@/types/story';
import { BattleGame } from '@/components/battle/BattleGame';
import { BATTLE_INVITE_PARAM, normalizeRoomCode } from '@/lib/battle';
import { StatsDashboard } from '@/components/stats/StatsDashboard';
import { ProfileScreen } from '@/components/profile/ProfileScreen';
import { SettingsModal } from '@/components/profile/SettingsModal';
import { EditProfileModal } from '@/components/profile/EditProfileModal';

import { AddWordModal } from '@/components/dashboard/AddWordModal';
import { NotificationPrompt } from '@/components/notifications/NotificationPrompt';
import { InstallScreen } from '@/components/notifications/InstallScreen';
import { WalletModal } from '@/components/wallet/WalletModal';
import { WordLibrarySection } from '@/components/profile/WordLibrarySection';
import { LibraryScreen } from '@/components/profile/LibraryScreen';
import { recordGrowthSnapshot } from '@/lib/growth';
import { StarterWordsModal } from '@/components/auth/StarterWordsModal';
import { LessonEntry, LessonFlow } from '@/components/lesson/LessonFlow';
import { fetchClassSet, fetchTodayLesson } from '@/lib/api/lesson-client';
import { clearTrial, loadTrial } from '@/lib/trial';
import { LessonGrade, TodayLesson } from '@/types/lesson';
import {
  getReviewQueue,
  needsReview,
  fetchStarterWords,
  giveStarterWords,
  countQueue,
  nextRun,
  StarterWord,
} from '@/lib/api/review-queue-client';
import { fetchWallet, Wallet } from '@/lib/api/wallet-client';
import {
  GRADED_WORDS_TO_ASK,
  closeReminderRow,
  isReminderRowDue,
  reminderRowKind,
  unlockReminderRow,
  type ReminderRowKind,
  markNotificationsAsked,
  isIosHomeScreenApp,
  markInstallScreenShown,
  shouldShowInstallScreenNow,
  reportUnsupportedBrowser,
  shouldAskForNotifications,
  shouldAskMidSitting,
} from '@/lib/notification-prompt';
import { detectDevice } from '@/lib/device';

import {
  ActiveTab,
  VocabularySet,
  UserProgress,
  SRSData,
  LearningProgress,
  ActivityDay,
  Word,
} from '@/types';
import { BackendDueReview, ReviewQuality } from '@/types/word';
import { CEFRLevel } from '@/types';
import { StatsSummary } from '@/types/stats';
import { PracticeSitting } from '@/types/practice';
import { calculateNextSRS } from '@/lib/srs';
import {
  mapReviewResponseToSRS,
  mapWordRatingToSRS,
  getUserWordLibrary,
  invalidateUserWordLibrary,
  resolveWordForUserWord,
  submitQueueWord,
} from '@/lib/api/word-client';
import { syncVocabularySets } from '@/lib/api/category-client';
import { fetchStatsSummary } from '@/lib/api/stats-client';
import {
  fetchSettings,
  mapSettingsToRequest,
  updateSettings,
} from '@/lib/api/settings-client';
import { ApiError } from '@/lib/api/client';
import { setAnalyticsUser, trackEvent } from '@/lib/analytics';
import { useDeviceReporting } from '@/hooks/useDeviceReporting';
import { getCurrentSession, getDisplayName, logout, refreshProfile } from '@/lib/api/auth-client';
import { AuthSession } from '@/types/auth';
import {
  loadCategories,
  loadUserProgress,
  saveUserProgress,
  loadSRSData,
  saveSRSData,
  loadLearningProgress,
  saveLearningProgress,
  hasUploadedFavorites,
  markFavoritesUploaded,
  loadSettings,
  saveSettings,
  loadAllWords,
  loadCustomWords,
  saveCustomWords,
  setStorageScope,
  clearScopedData,
  hasLessonPlan,
  saveHasLessonPlan,
  hasSkippedGrade,
  saveGradeSkipped,
  savePendingBattleCode,
  takePendingBattleCode,
  AppSettings,
  DEFAULT_SETTINGS,
  DEFAULT_USER_PROGRESS,
} from '@/lib/storage';
import { createInitialSRS } from '@/lib/srs';
import { soundFX } from '@/lib/audio';
import { burstConfetti, vibrate } from '@/lib/celebrate';
import { mascotMotion } from '@/lib/mascot-motion';
import { generateAvatar } from '@/lib/avatar';
import { deriveProgress } from '@/lib/progress';
import {
  fetchActivity,
  fetchLearningProgress,
  setFavorites,
} from '@/lib/api/progress-client';
import { patchCachedFavorite } from '@/lib/api/word-client';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { getNotificationPermission } from '@/lib/notifications';
import { usePushSubscription } from '@/hooks/usePushSubscription';
import {
  dropBrowserSubscription,
  restorePushSubscription,
  unsubscribeFromPush,
} from '@/lib/push';

/**
 * How long sign-out holds the auth token open so the push endpoint can be
 * deregistered. Past this the token is cleared anyway — a stale endpoint on the
 * backend is a smaller problem than a token that outlives the sign-out.
 */
const LOGOUT_UNSUBSCRIBE_TIMEOUT_MS = 3000;

/** One Daily Lesson. */
const NEW_ACCOUNT_DAILY_GOAL = 5;

/** Which signed-out screen to show. The app itself is unreachable without a session. */
type AuthView = 'onboarding' | 'login' | 'register';

export default function Home() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(null);
  /** The invitation to set a password after a Google sign-in. */
  const [passwordOffer, setPasswordOffer] = useState<'signup' | 'removed' | null>(null);
  const [authView, setAuthView] = useState<AuthView>('onboarding');
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  /** The home button's flashcard run is on screen. */
  const [isQueueRun, setIsQueueRun] = useState(false);
  // Set for a few seconds after a run is completed, so home cheers it.
  const [isRunCelebration, setIsRunCelebration] = useState(false);
  useEffect(() => {
    if (!isRunCelebration) return;
    const timer = setTimeout(() => setIsRunCelebration(false), 6000);
    return () => clearTimeout(timer);
  }, [isRunCelebration]);
  /** The Free Practice sitting on screen. */
  const [practiceSitting, setPracticeSitting] = useState<PracticeSitting | null>(null);
  /** The Argument Chain on screen. */
  const [chainStart, setChainStart] = useState<ChainStart | null>(null);
  /** The Weave Story on screen. */
  const [storyStart, setStoryStart] = useState<StoryStart | null>(null);
  const [practiceSection, setPracticeSection] = useState<PracticeSection>('menu');
  /** The word library, a screen of the profile tab. */
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const hasChainWordsRef = useRef(false);
  /** A practice answer rescheduled something the cached library still shows. */
  const hasPracticeReviewsRef = useRef(false);
  /** Battle Game is online-only and owns its own socket, so it is a screen of its own rather than a quiz mode. */
  const [isBattleOpen, setIsBattleOpen] = useState(false);
  /** The room code an invite link brought in, pre-filled into the join box. */
  const [battleInviteCode, setBattleInviteCode] = useState('');
  const [quizSessionWords, setQuizSessionWords] = useState<Word[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAddWordOpen, setIsAddWordOpen] = useState(false);
  /** The aim and level question, before an account without them gets more words. */
  const [isPickingAim, setIsPickingAim] = useState(false);
  /** The Daily Lesson as last answered by the server. */
  const [todayLesson, setTodayLesson] = useState<TodayLesson | null>(null);
  const [lessonFailed, setLessonFailed] = useState(false);
  /** The lesson screens are open, starting here. */
  const [lessonEntry, setLessonEntry] = useState<LessonEntry | null>(null);
  /** The grade tapped on Home, which the lesson screens open with. */
  const [pickedGrade, setPickedGrade] = useState<LessonGrade | null>(null);
  /** The lesson on screen: whether it is the account's first, and finished. */
  const lessonRunRef = useRef({ id: '', isFirst: false, isFinished: false });
  /** The set the add-word screen opens with; null for the default one. */
  const [addWordSetId, setAddWordSetId] = useState<number | null>(null);
  const [isOpeningClassWords, setIsOpeningClassWords] = useState(false);
  /** When this tab registered the account, for time-to-first-learning. */
  const signedUpAtRef = useRef<number | null>(null);
  /**
   * The app tour, opened from settings.
   */
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  /** `GET /reviews/queue`, or null until it answers. */
  const [reviewQueue, setReviewQueue] = useState<BackendDueReview[] | null>(null);
  const [isStartingReview, setIsStartingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  /** It is a good moment to ask about notifications. */
  const [isAskingNotifications, setIsAskingNotifications] = useState(false);
  /** The first sitting's question comes while it is still running. */
  const [isAskingMidSitting, setIsAskingMidSitting] = useState(false);
  /** Words graded in the run or sitting on screen. */
  const gradedWordsRef = useRef(new Set<string>());
  const [reminderRow, setReminderRow] = useState<ReminderRowKind | null>(null);
  const [reminderBrowser, setReminderBrowser] = useState('Chrome');
  /** The iPhone/iPad home-screen steps, opened from the Reminder Row. */
  const [installScreenSource, setInstallScreenSource] = useState<
    'first_sitting' | 'reminder_row' | null
  >(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  /** The Suggested Words on offer, while the learner is picking. */
  const [starterOffer, setStarterOffer] = useState<{
    level?: CEFRLevel;
    aim?: StudyAim;
    words: StarterWord[];
  } | null>(null);
  /** How many words the home screen can offer; null or 0 hides its button. */
  const [moreWordCount, setMoreWordCount] = useState<number | null>(null);
  const [isWalletOpen, setIsWalletOpen] = useState(false);

  // App Persistent State
  const [allWords, setAllWords] = useState<Word[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>(DEFAULT_USER_PROGRESS);
  const [srsMap, setSrsMap] = useState<Record<string, SRSData>>({});
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  /** The settings in force, for changes made after an await. */
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  // The UI language actually in force (the setting, or the browser's when unset).
  const locale = useLocale();
  const [vocabularySets, setVocabularySets] = useState<VocabularySet[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  /**
   * `GET /stats/summary` for the signed-in account, or null until it answers —
   * the home screen falls back to its locally derived counters while it is null.
   */
  const [statsSummary, setStatsSummary] = useState<StatsSummary | null>(null);
  /** XP, level, streak and accuracy as the server last reported them. */
  const [learning, setLearning] = useState<LearningProgress | null>(null);
  const [activity, setActivity] = useState<ActivityDay[] | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Answer submissions still in flight — a session is reported after them. */
  const pendingSubmitsRef = useRef<Set<Promise<unknown>>>(new Set());
  /**
   * Refreshes the cached `/vocabulary-sets` list. Only sign-in passes `force`
   * — the list barely changes, so every other entry into the app reads the
   * copy in localStorage and never touches the network.
   *
   * Failure is silent: `syncVocabularySets` returns the cached list when it
   * has one, and the pickers fall back to their shipped names when it does not.
   */
  const hydrateVocabularySets = async (force: boolean) => {
    try {
      setVocabularySets(await syncVocabularySets({ force }));
    } catch (err) {
      console.warn('Could not load vocabulary sets from API:', err);
    }
  };

  /**
   * Sets or their words changed: read the sets again, then the library, so every
   * word on this device carries the name of the set it is in now.
   */
  const handleSetsChanged = async () => {
    try {
      const sets = await syncVocabularySets({ force: true });
      setVocabularySets(sets);
      invalidateUserWordLibrary();
      const { items } = await getUserWordLibrary({
        force: true,
        fallbacks: allWords,
        vocabularySets: sets,
      });
      const categories = new Map(items.map((item) => [String(item.word.id), item.word.category]));
      setAllWords((prev) => {
        const next = prev.map((w) => {
          const category = categories.get(String(w.id));
          return category && category !== w.category ? { ...w, category } : w;
        });
        saveCustomWords(next);
        return next;
      });
    } catch (err) {
      console.warn('Could not refresh vocabulary sets:', err);
    }
  };

  /**
   * The side effects a settings value implies, applied outside React: the dark
   * class lives on `<html>` and the sound engine is a module singleton, so both
   * have to be pushed whenever settings arrive — from storage, from the backend
   * or from the user.
   */
  const applySettingsEffects = (active: AppSettings) => {
    if (active.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    applyAccent(active.accent);
    setLocale(resolveLocale(active.language));

    soundFX.setEnabled(active.soundEnabled);
    mascotMotion.setEnabled(active.mascotAnimations);
  };

  /**
   * Adopts the account's preferences from `GET /settings`, so a device that has
   * never seen this account inherits them instead of showing the defaults.
   *
   * `local` is what storage just answered; the backend wins on every field it
   * actually sends and the local value stands for the rest. Failure is silent —
   * settings are readable locally, so there is nothing to block the session for.
   */
  const hydrateSettingsFromApi = async (local: AppSettings): Promise<AppSettings> => {
    try {
      const remote = await fetchSettings();
      if (Object.keys(remote).length === 0) return local;

      const merged = { ...local, ...remote };
      setSettings(merged);
      saveSettings(merged);
      applySettingsEffects(merged);
      // A language picked on this device before signing in (or before the field
      // existed) is unknown to the account; hand it over so its mail and pushes
      // follow it. Defined below; only ever called after render.
      if (local.language && !remote.language) void pushSettingsToApi(merged);
      return merged;
    } catch (err) {
      console.warn('Could not load settings from API, using local copy:', err);
      return local;
    }
  };

  /**
   * Mirrors a settings change to `PATCH /settings`, which takes the settings
   * whole — so this sends every field, not just the one that changed.
   *
   * Deliberately not awaited by its callers: the local write has already happened
   * and the UI already shows the new value, so a failed sync must not undo the
   * user's choice.
   */
  const pushSettingsToApi = async (merged: AppSettings) => {
    // No token, no account to write against — the signed-out screens also load
    // settings, and those changes are local-only until someone signs in.
    if (!getCurrentSession()) return;

    try {
      await updateSettings(mapSettingsToRequest(merged));
    } catch (err) {
      console.warn('Could not save settings to API, keeping the local copy:', err);
    }
  };

  /**
   * Re-asks `GET /stats/summary` for the home screen's counters. The account is
   * the whole request — it comes from the bearer token — so there is nothing to
   * ask without a session.
   *
   * Failure is silent and leaves the last good summary (or null) in place: these
   * numbers all have a local equivalent, so a missing answer degrades to the
   * device's own view instead of blanking the screen.
   */
  const refreshStats = useCallback(async () => {
    if (!getCurrentSession()) return;

    try {
      setStatsSummary(await fetchStatsSummary());
    } catch (err) {
      console.warn('Could not load stats summary from API:', err);
    }
  }, []);

  /**
   * Re-reads XP, level, streak and the activity series. Called after anything
   * that can move them; failure keeps the last answer on screen.
   */
  const refreshProgress = useCallback(async () => {
    const token = getCurrentSession()?.accessToken;
    if (!token) return;

    try {
      const [next, days] = await Promise.all([fetchLearningProgress(), fetchActivity()]);
      // The account may have changed while the request was in flight.
      if (getCurrentSession()?.accessToken !== token) return;
      setLearning(next);
      setActivity(days);
      saveLearningProgress(next);
    } catch (err) {
      console.warn('Could not load progress from API:', err);
    }
  }, []);

  /** Failure keeps the last count; the button still tries again when tapped. */
  const refreshQueue = useCallback(async () => {
    const token = getCurrentSession()?.accessToken;
    if (!token) return;

    try {
      await Promise.allSettled(Array.from(pendingSubmitsRef.current));
      const queue = await getReviewQueue();
      if (getCurrentSession()?.accessToken === token) setReviewQueue(queue);
    } catch (err) {
      console.warn('Could not load the review queue from API:', err);
    }
  }, []);

  /** Failure keeps the last answer; an account on the Daily Lesson is told. */
  const refreshLesson = useCallback(async () => {
    const token = getCurrentSession()?.accessToken;
    if (!token) return;

    setLessonFailed(false);
    try {
      await Promise.allSettled(Array.from(pendingSubmitsRef.current));
      const today = await fetchTodayLesson();
      if (getCurrentSession()?.accessToken !== token) return;
      setTodayLesson(today);
      saveHasLessonPlan(today.grade !== null);
    } catch (err) {
      console.warn("Could not load today's lesson from API:", err);
      if (getCurrentSession()?.accessToken === token) setLessonFailed(true);
    }
  }, []);

  const refreshWallet = useCallback(async () => {
    const token = getCurrentSession()?.accessToken;
    if (!token) return;

    try {
      const next = await fetchWallet();
      if (getCurrentSession()?.accessToken === token) setWallet(next);
    } catch (err) {
      console.warn('Could not load the wallet from API:', err);
    }
  }, []);

  /** Coalesces the burst a bulk import or a run of ratings produces. */
  const scheduleProgressRefresh = useCallback(() => {
    if (progressTimerRef.current) clearTimeout(progressTimerRef.current);
    progressTimerRef.current = setTimeout(() => void refreshProgress(), 400);
  }, [refreshProgress]);

  /** Remembers a submission until it settles, then refreshes the badges. */
  const trackSubmit = <T,>(request: Promise<T>): Promise<T> => {
    const pending = pendingSubmitsRef.current;
    pending.add(request);
    const done = () => {
      pending.delete(request);
      scheduleProgressRefresh();
    };
    request.then(done, done);
    return request;
  };

  /**
   * Loads the state belonging to `activeSession`. Storage is scoped by user id
   * first, so one account never reads another's progress, and identity fields
   * always come from the API session rather than whatever was stored earlier.
   *
   * Called with `null` on sign-out, which resets every in-memory slice back to
   * its empty default so the next account never inherits a stale screen.
   *
   * `isFreshLogin` marks the one entry point that just authenticated — the
   * moment the category list is pulled from the backend.
   */
  const loadAccountState = (
    activeSession: AuthSession | null,
    displayName?: string,
    isFreshLogin = false
  ) => {
    setStorageScope(activeSession?.userId ?? null);
    setSession(activeSession);
    // Sign-in and sign-out both land here; the previous account's summary must
    // not answer for the new one.
    setStatsSummary(null);
    setActivity(null);
    setReviewQueue(null);
    setReviewError(null);
    setTodayLesson(null);
    setLessonFailed(false);
    setLessonEntry(null);
    setWallet(null);
    setLearning(activeSession ? loadLearningProgress() : null);

    const loadedSettings = loadSettings();
    applySettingsEffects(loadedSettings);
    setSettings(loadedSettings);

    if (!activeSession) {
      setUserProgress(DEFAULT_USER_PROGRESS);
      setSrsMap({});
      setAllWords([]);
      setVocabularySets([]);
      return Promise.resolve(loadedSettings);
    }

    // Render from the stored list first, then let the login fetch replace it —
    // the pickers must never wait on the network.
    setVocabularySets(loadCategories());
    void hydrateVocabularySets(isFreshLogin);
    const settingsReady = hydrateSettingsFromApi(loadedSettings);

    const loadedSRS = loadSRSData();
    const loadedWords = loadAllWords();
    const storedProgress = loadUserProgress();

    // What the user typed at registration wins, then the account's own name from
    // `/users/profile`, then whatever this device recorded before.
    const name =
      displayName?.trim() ||
      activeSession.name?.trim() ||
      storedProgress.name ||
      getDisplayName(activeSession);
    const loadedProgress = {
      ...storedProgress,
      name,
      email: activeSession.email,
      userId: activeSession.userId,
      avatar: generateAvatar(name || activeSession.email),
    };

    setUserProgress(loadedProgress);
    saveUserProgress(loadedProgress);
    setSrsMap(loadedSRS);
    setAllWords(loadedWords);

    hydrateFromApi(loadedWords);
    void refreshStats();
    void refreshProgress();
    return settingsReady;
  };

  /**
   * Drops the session and returns to the sign-in screen. Used both for an
   * explicit sign-out and for a token the backend rejected — either way nothing
   * account-specific may stay on screen.
   *
   * The push endpoint goes with it, and the order matters:
   * `/notification/unsubscribe` is authenticated and `unsubscribeFromPush` only
   * reaches for the token after awaiting the service worker, so clearing the
   * session first would send the request unauthenticated and leave the backend
   * pushing review reminders at a device nobody is signed in on.
   *
   * The screen flips right away regardless — only `logout` waits, and only
   * until `LOGOUT_UNSUBSCRIBE_TIMEOUT_MS`, so a hung request can never strand a
   * live token in localStorage.
   */
  const signOut = (view: AuthView = 'login') => {
    const previousToken = getCurrentSession()?.accessToken;

    const deregistered = unsubscribeFromPush().catch((e) => {
      console.warn('Push unsubscribe on sign-out failed:', e);
    });
    const deadline = new Promise((resolve) =>
      setTimeout(resolve, LOGOUT_UNSUBSCRIBE_TIMEOUT_MS)
    );

    loadAccountState(null);
    setIsQueueRun(false);
    setPracticeSitting(null);
    setIsBattleOpen(false);
    setIsSettingsOpen(false);
    setIsAddWordOpen(false);
    setIsPickingAim(false);
    setPasswordOffer(null);
    setIsGuideOpen(false);
    setIsAskingNotifications(false);
    setIsWalletOpen(false);
    setStarterOffer(null);
    setMoreWordCount(null);
    setActiveTab('home');
    setAuthView(view);

    void Promise.race([deregistered, deadline]).then(() => {
      // Signing back in while the unsubscribe was still in flight leaves a fresh
      // token in localStorage — this stale sign-out must not clear it.
      if (getCurrentSession()?.accessToken === previousToken) logout();
    });
  };

  /**
   * Pulls the account's real word state from the backend and folds it into the
   * local library and SRS map. Failure is non-fatal — local data stays
   * authoritative.
   *
   * Reads the word library (`GET /words`, served from its localStorage cache),
   * not `/reviews/due`: the library covers the account's *whole* vocabulary
   * rather than only what happens to be due, and it costs no request when the
   * cache is warm. The one thing it lacks is `userWordId`, which only the review
   * tab needs.
   */
  const hydrateFromApi = async (words: Word[]) => {
    try {
      const { items } = await getUserWordLibrary({ fallbacks: words, vocabularySets });
      // The growth chart's mastered/due history exists only as these daily readings.
      recordGrowthSnapshot(items);
      if (items.length === 0) return;

      // A library row carries the word itself, so one added on another device
      // can join this device's library instead of showing as a placeholder.
      const knownIds = new Set(words.map((w) => String(w.id)));
      const adopted = items
        .filter((item) => !knownIds.has(String(item.word.id)))
        .map((item) => item.word);

      if (adopted.length > 0) {
        setAllWords((prev) => {
          const existing = new Set(prev.map((w) => String(w.id)));
          const additions = adopted.filter((w) => !existing.has(String(w.id)));
          if (additions.length === 0) return prev;

          const next = [...additions, ...prev];
          saveCustomWords(next);
          return next;
        });
      }

      setSrsMap((prev) => {
        const merged = { ...prev };
        items.forEach((item) => {
          const wordId = String(item.word.id);
          const existing = merged[wordId];
          // The backend owns the schedule and the status; everything else on the
          // entry — above all `userWordId`, which is what `/reviews/:id` is
          // posted to — is only known locally and must survive this merge.
          merged[wordId] = {
            userWordId: existing?.userWordId,
            wordId,
            interval: existing?.interval ?? 0,
            easeFactor: existing?.easeFactor ?? 2.5,
            repetitions: existing?.repetitions ?? 0,
            lastReviewed: existing?.lastReviewed ?? null,
            nextReviewDate: item.dueAt ?? existing?.nextReviewDate ?? new Date().toISOString(),
            state: item.state ?? existing?.state ?? 'new',
          };
        });
        saveSRSData(merged);
        return merged;
      });

      await syncFavorites(
        items.filter((item) => item.isFavorite).map((item) => String(item.word.id)),
      );
    } catch (err) {
      // A rejected token means the stored session is dead — the app has no
      // signed-out mode, so send the user back to sign in rather than showing
      // an account view backed by nothing.
      if (err instanceof ApiError && err.status === 401) {
        signOut();
        return;
      }
      console.warn('Could not hydrate progress from API, using local data:', err);
    }
  };

  /**
   * Favorites used to live on the device only. The first load after that sends
   * them up once; from then on the server's list is the answer, keeping only
   * the local-only words it has never heard of.
   */
  const syncFavorites = async (remote: string[]) => {
    let favorites = remote;

    if (!hasUploadedFavorites()) {
      const local = loadUserProgress().favorites;
      await setFavorites(local, true);
      local.forEach((id) => patchCachedFavorite(id, true));
      markFavoritesUploaded();
      favorites = Array.from(new Set([...remote, ...local]));
    }

    setUserProgress((prev) => {
      const localOnly = prev.favorites.filter((id) => !/^\d+$/.test(id));
      // A set: on the upload pass `favorites` already holds the local-only ids.
      const updated = { ...prev, favorites: Array.from(new Set([...favorites, ...localOnly])) };
      saveUserProgress(updated);
      return updated;
    });
  };

  /**
   * Re-reads `/users/profile` for a session restored from storage — it carries
   * the name from the last sign-in, which may since have changed elsewhere.
   * A different user id means the token now answers for another account, so the
   * whole scoped state is reloaded rather than patched.
   */
  const syncProfile = async (restored: AuthSession) => {
    const updated = await refreshProfile();
    // The token was rejected (say the password changed on another device): the
    // client has dropped it, so leave the account screens too.
    if (!getCurrentSession()) {
      signOut();
      return;
    }
    if (!updated) return;

    if (updated.userId !== restored.userId) {
      loadAccountState(updated);
      return;
    }

    applySession(updated);
  };

  /**
   * Folds a session the backend just confirmed — `/users/profile` or
   * `PATCH /users/name` — into the on-screen progress. The avatar is derived
   * from the name, so it has to be regenerated alongside it.
   */
  const applySession = (updated: AuthSession) => {
    setSession(updated);

    const name = updated.name?.trim();
    if (!name) return;

    setUserProgress((prev) => {
      if (prev.name === name && prev.email === updated.email) return prev;

      const next = {
        ...prev,
        name,
        email: updated.email,
        avatar: generateAvatar(name || updated.email),
      };
      saveUserProgress(next);
      return next;
    });
  };

  useEffect(() => {
    const existingSession = getCurrentSession();
    const settingsReady = loadAccountState(existingSession);
    setResetToken(loadResetToken());
    setUnsubscribeToken(loadUnsubscribeToken());
    setIsMounted(true);

    if (existingSession) {
      void syncProfile(existingSession);
      void askOnHomeScreenOpen(settingsReady);
    } else {
      // Straight to sign-up after a trial, which is what it was offered for.
      if (loadTrial()) setAuthView('register');
      // An expired session never went through sign-out: stop its reminders.
      void dropBrowserSubscription().catch((e) => console.warn('Push cleanup failed:', e));
    }

    // A Battle invite link (`/app?battle=CODE`; the landing page forwards the
    // older `/?battle=CODE` here). Parked in sessionStorage so it
    // survives the sign-in screen, and stripped from the URL so a reload does
    // not reopen the Battle.
    const url = new URL(window.location.href);
    if (url.searchParams.has(BATTLE_INVITE_PARAM)) {
      const code = normalizeRoomCode(url.searchParams.get(BATTLE_INVITE_PARAM));
      if (code) savePendingBattleCode(code);
      url.searchParams.delete(BATTLE_INVITE_PARAM);
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  // Opens a pending invite as soon as there is a session to play it with —
  // right after mount for a signed-in user, or after login/registration.
  useEffect(() => {
    if (!session) return;
    const code = takePendingBattleCode();
    if (!code) return;
    setBattleInviteCode(code);
    trackEvent('battle_open', { source: 'invite' });
    setIsBattleOpen(true);
  }, [session]);

  // Analytics: every event after sign-in belongs to this account (`user_id`).
  const sessionUserId = session?.userId ?? null;
  useEffect(() => {
    setAnalyticsUser(sessionUserId);
  }, [sessionUserId]);
  useDeviceReporting(sessionUserId);

  // An account made before the server knew about this has no answer yet, and
  // sees everything.
  const showExtras = session?.showExtras !== false;
  // They come with the first review of a later day, so ask again on the way
  // into the tab that shows them.
  useEffect(() => {
    const current = getCurrentSession();
    if (current && !showExtras && activeTab === 'learn') void syncProfile(current);
  }, [activeTab, showExtras]);

  /** On the Daily Lesson. Until the server answers, as last seen on this device. */
  const hasPlan = todayLesson ? todayLesson.grade !== null : isMounted && !!session && hasLessonPlan();
  /**
   * It said "Để sau" to the grade question: Home asks it instead, and the
   * Suggested Words of older accounts stay out of its way.
   */
  const asksGradeAtHome = isMounted && !!session && !hasPlan && hasSkippedGrade();
  const isStudying = isQueueRun || !!practiceSitting || lessonEntry !== null;

  const queueCounts = useMemo(
    () => (reviewQueue === null ? null : countQueue(reviewQueue)),
    [reviewQueue],
  );

  // More is offered whenever the list still holds words the account lacks,
  // due words or not. Re-checked when the queue size moves, since taking some
  // shrinks what is left. A learner with no Study Aim has no list yet, so the
  // button shows and the question comes on tap.
  const queueSize = reviewQueue?.length ?? null;
  useEffect(() => {
    // Not cleared on a mere re-check, so the button does not blink away while
    // the fresh count is on its way.
    if (!sessionUserId || hasPlan || asksGradeAtHome || activeTab !== 'home' || queueSize === null) {
      setMoreWordCount(null);
      return;
    }
    if (!settings.studyAim) {
      setMoreWordCount(10);
      return;
    }

    let isStale = false;
    fetchStarterWords(settings.cefrLevel ?? undefined, settings.studyAim)
      .then((words) => {
        if (!isStale) setMoreWordCount(words.length);
      })
      .catch((err) => console.warn('Could not check for more words:', err));
    return () => {
      isStale = true;
    };
  }, [sessionUserId, hasPlan, asksGradeAtHome, activeTab, queueSize, settings.studyAim, settings.cefrLevel]);

  // Everything derivable is recomputed here, so the UI can never render a
  // counter that drifted away from the SRS map, the XP total or the settings.
  const derivedProgress = deriveProgress(userProgress, srsMap, settings.dailyGoal);
  /** The server's word total when it has answered, else what this device holds. */
  const libraryWordCount = statsSummary?.totalWords ?? (isMounted ? allWords.length : null);

  /** Practice reschedules words without saying how, so read the library again. */
  const closePractice = () => {
    askIfEnoughGraded();
    setPracticeSitting(null);
    if (!hasPracticeReviewsRef.current) return;
    hasPracticeReviewsRef.current = false;
    invalidateUserWordLibrary();
    void hydrateFromApi(allWords);
    void refreshStats();
  };

  /** Making a chain can spend xu, extend the streak and add words. */
  const closeChain = () => {
    setChainStart(null);
    void refreshWallet();
    void refreshProgress();
    if (!hasChainWordsRef.current) return;
    hasChainWordsRef.current = false;
    void hydrateFromApi(allWords);
    void refreshStats();
  };

  /** Writing a story can spend xu and extend the streak. */
  const closeStory = () => {
    setStoryStart(null);
    void refreshWallet();
    void refreshProgress();
  };

  /**
   * `source` exists for analytics only: both the single-word form and the Excel
   * import land here, so this is the one `add_words` event for either — the
   * import's own `import_sync_result` reports how the backend sync went.
   */
  const handleAddWords = (newWords: Word[], source: 'manual' | 'excel') => {
    if (newWords.length === 0) return;

    trackEvent('add_words', { count: newWords.length, source });

    const existingCustom = loadCustomWords();
    const updatedCustom = [...newWords, ...existingCustom];
    saveCustomWords(updatedCustom);

    const updatedAll = [...newWords, ...allWords];
    setAllWords(updatedAll);

    // Initialize SRS entries for all new words
    const updatedSRSMap = { ...srsMap };
    newWords.forEach((w) => {
      updatedSRSMap[w.id] = createInitialSRS(w.id);
    });
    setSrsMap(updatedSRSMap);
    saveSRSData(updatedSRSMap);

  };

  /**
   * A flashcard run over the queue. The home button takes every due word, new
   * and old together; `reviewOnly` takes just those waiting for review, and
   * leaves the caller to show why nothing started.
   */
  const startQueueReview = async (reviewOnly = false): Promise<string | null> => {
    setReviewError(null);
    setIsStartingReview(true);
    try {
      const queue = await getReviewQueue();
      setReviewQueue(queue);
      const words = reviewOnly ? queue.filter(needsReview) : queue;
      if (words.length === 0) return reviewOnly ? tNow().app.errors.nothingToReview : null;
      const run = nextRun(words);

      setQuizSessionWords(run.map((row) => resolveWordForUserWord(row, allWords)));
      gradedWordsRef.current.clear();
      setIsSettingsOpen(false);
      setIsQueueRun(true);
      trackEvent('quiz_start', {
        quiz_type: 'study_queue',
        item_count: run.length,
      });
    } catch (err) {
      console.error('API getReviewQueue error:', err);
      const message = tNow().app.errors.queueFailed;
      if (!reviewOnly) setReviewError(message);
      return message;
    } finally {
      setIsStartingReview(false);
    }
    return null;
  };

  const maybeAskForNotifications = (
    enabled = settings.notifications,
    permission = notificationPermission,
  ) => {
    if (!enabled) return;
    reportUnsupportedBrowser(permission);
    if (shouldAskForNotifications(permission)) {
      setIsAskingMidSitting(false);
      setIsAskingNotifications(true);
    }
  };

  /** The third finished word of the first lesson: ask now, about those words. */
  const askMidFirstSitting = () => {
    if (!lessonRunRef.current.isFirst || !settings.notifications) return;
    if (gradedWordsRef.current.size !== GRADED_WORDS_TO_ASK) return;
    if (!shouldAskMidSitting(notificationPermission)) return;
    setIsAskingMidSitting(true);
    setIsAskingNotifications(true);
  };

  /**
   * The iPhone/iPad home-screen app is added to be reminded, so an account that
   * already exists is asked on the way in. A new one waits for a finished run,
   * like everywhere else: its Study Aim question comes first.
   */
  const askOnHomeScreenOpen = async (settingsReady: Promise<AppSettings>) => {
    if (!isIosHomeScreenApp()) return;
    const token = getCurrentSession()?.accessToken;
    // Reminders may have been turned off on another device.
    const { notifications } = await settingsReady;
    if (getCurrentSession()?.accessToken !== token) return;
    // Read directly: this closure predates the hook's first read.
    maybeAskForNotifications(notifications, getNotificationPermission());
  };

  /** A run closed, finished or not. */
  const askIfEnoughGraded = () => {
    if (gradedWordsRef.current.size >= GRADED_WORDS_TO_ASK) unlockReminderRow();
    if (gradedWordsRef.current.size >= GRADED_WORDS_TO_ASK) maybeAskForNotifications();
  };

  const celebrateRun = () => {
    unlockReminderRow();
    setIsRunCelebration(true);
    void burstConfetti('big');
    soundFX.playLevelUp();
    vibrate([20, 40, 20]);
  };

  /** Called when any run is completed, not when it is abandoned. */
  const handleSessionFinished = () => {
    celebrateRun();
    maybeAskForNotifications();
  };

  /** Seconds since sign-up in this tab, as an analytics param; none on a later visit. */
  const secondsSinceSignUp = () =>
    signedUpAtRef.current === null
      ? {}
      : { seconds_since_signup: Math.round((Date.now() - signedUpAtRef.current) / 1000) };

  const lessonParams = ({ grade, topic, lesson }: TodayLesson) => ({
    grade,
    ...(topic ? { topic: topic.id } : {}),
    item_count: (lesson?.reviewCount ?? 0) + (lesson?.newCount ?? 0),
    ...secondsSinceSignUp(),
  });

  const handleLessonOpened = (today: TodayLesson) => {
    const lesson = today.lesson!;
    if (lessonRunRef.current.id === lesson.id) return;
    gradedWordsRef.current.clear();
    // The first one ever has nothing to review yet; `showExtras` turns true on
    // the first return.
    const isFirst = session?.showExtras === false && !lesson.extra && lesson.reviewCount === 0;
    lessonRunRef.current = { id: lesson.id, isFirst, isFinished: false };
    if (isFirst && !lesson.started) trackEvent('first_session_start', lessonParams(today));
  };

  const handleLessonWordFinished = (headword: string) => {
    gradedWordsRef.current.add(headword);
    askMidFirstSitting();
  };

  const handleLessonFinished = (today: TodayLesson) => {
    lessonRunRef.current.isFinished = true;
    celebrateRun();
    if (lessonRunRef.current.isFirst) trackEvent('first_session_complete', lessonParams(today));
  };

  /** A finished trial is that account's first lesson. */
  const handleTrialClaimed = () => {
    trackEvent('trial_claimed');
    lessonRunRef.current = { id: '', isFirst: true, isFinished: true };
    unlockReminderRow();
  };

  /** The reminder questions that waited for the end of a lesson. */
  const askAfterLesson = () => {
    const { isFirst, isFinished } = lessonRunRef.current;
    if (!isFinished) return;
    lessonRunRef.current = { id: '', isFirst: false, isFinished: false };
    maybeAskForNotifications();
    // An iPhone/iPad tab cannot be asked: it gets the install steps, once.
    if (isFirst && shouldShowInstallScreenNow(detectDevice())) {
      markInstallScreenShown();
      setInstallScreenSource('first_sitting');
    }
  };

  const leaveLesson = () => {
    setLessonEntry(null);
    setPickedGrade(null);
    if (!lessonRunRef.current.isFinished && gradedWordsRef.current.size === 0) return;
    invalidateUserWordLibrary();
    void hydrateFromApi(allWords);
    // The first words also make the account's first sets.
    void hydrateVocabularySets(true);
    void refreshStats();
  };

  /** Back to home. */
  const closeLesson = () => {
    leaveLesson();
    if (lessonRunRef.current.isFinished) askAfterLesson();
    else askIfEnoughGraded();
  };

  /** "Thêm từ của bài hôm nay": the add-word screen, on the set for them. */
  const openClassWords = async () => {
    setIsOpeningClassWords(true);
    try {
      const { id } = await fetchClassSet();
      await hydrateVocabularySets(true);
      setAddWordSetId(id);
      leaveLesson();
      setIsAddWordOpen(true);
    } finally {
      setIsOpeningClassWords(false);
    }
  };

  const openAddWord = () => {
    setAddWordSetId(null);
    setIsAddWordOpen(true);
  };

  const closeNotificationPrompt = () => {
    markNotificationsAsked();
    setIsAskingNotifications(false);
    setIsAskingMidSitting(false);
  };

  /** Suggested Words to pick from; home says so when there are none. */
  const offerStarterWords = async (level?: CEFRLevel, aim?: StudyAim) => {
    setReviewError(null);
    setIsStartingReview(true);
    try {
      const words = await fetchStarterWords(level, aim);
      if (words.length) {
        setStarterOffer({ level, aim, words });
      } else {
        setMoreWordCount(0);
        setActiveTab('home');
        setReviewError(tNow().app.errors.haveAllStarterWords);
      }
    } catch (err) {
      console.error('API fetchStarterWords error:', err);
      setActiveTab('home');
      setReviewError(tNow().app.errors.moreWordsFailed);
    } finally {
      setIsStartingReview(false);
    }
  };

  /** The learner asks for words. One who never said why they study is asked first. */
  const requestMoreWords = () => {
    trackEvent('more_words_click');
    if (!settings.studyAim) {
      setIsPickingAim(true);
      return;
    }
    void offerStarterWords(settings.cefrLevel ?? undefined, settings.studyAim);
  };

  /**
   * Adds the picked words, then straight into studying them. With none picked,
   * the unticked ones are remembered and the next ones offered.
   */
  const receiveStarterWords = async (
    { level, aim }: { level?: CEFRLevel; aim?: StudyAim },
    headwords: string[],
    skipped: string[],
  ) => {
    setStarterOffer(null);
    setIsStartingReview(true);
    try {
      await giveStarterWords(level, aim, headwords, skipped);
      if (headwords.length) {
        trackEvent('more_words_received', { item_count: headwords.length });
      }
    } catch (err) {
      console.error('API giveStarterWords error:', err);
      setIsStartingReview(false);
      setActiveTab('home');
      setReviewError(tNow().app.errors.moreWordsFailed);
      return;
    }
    if (!headwords.length) {
      await offerStarterWords(level, aim);
      return;
    }
    void hydrateFromApi(allWords);
    void hydrateVocabularySets(true);
    void refreshStats();
    await startQueueReview();
  };

  const handleRateFlashcardWord = async (word: Word, rating: ReviewQuality) => {
    gradedWordsRef.current.add(word.id);
    const currentSRS = srsMap[word.id] || {
      wordId: word.id,
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lastReviewed: null,
      nextReviewDate: new Date().toISOString(),
      state: 'new',
    };

    const updated = calculateNextSRS(currentSRS, rating);
    handleUpdateSRS(word.id, updated);

    try {
      // `word.id` is the queue row's `userWordId`, and this rating applies to
      // every due meaning bundled under it at once.
      const definitions = await trackSubmit(submitQueueWord(word.id, rating));
      const backendSRS = mapWordRatingToSRS(definitions);
      if (backendSRS) handleUpdateSRS(word.id, backendSRS);
    } catch (err) {
      console.error('API submitQueueWord error:', err);
    }
  };

  /**
   * Marks or unmarks words as Favorite, optimistically. Only the ids whose mark
   * actually changes are sent, and only those are put back if the request fails.
   */
  const handleSetFavorites = (wordIds: string[], isFavorite: boolean) => {
    const changed = wordIds.filter((id) => userProgress.favorites.includes(id) !== isFavorite);
    if (!changed.length) return;
    const apply = (value: boolean) => {
      setUserProgress((prev) => {
        const others = prev.favorites.filter((id) => !changed.includes(id));
        const updated = { ...prev, favorites: value ? [...others, ...changed] : others };
        saveUserProgress(updated);
        return updated;
      });
      changed.forEach((id) => patchCachedFavorite(id, value));
    };

    apply(isFavorite);
    setFavorites(changed, isFavorite).catch((err) => {
      console.error('API setFavorites error:', err);
      apply(!isFavorite);
    });
  };

  const handleToggleFavorite = (wordId: string) =>
    handleSetFavorites([wordId], !userProgress.favorites.includes(wordId));



  const handleUpdateSRS = (wordId: string, updatedSRS: SRSData) => {
    setSrsMap((prev) => {
      const updatedMap = { ...prev, [wordId]: updatedSRS };
      saveSRSData(updatedMap);
      return updatedMap;
    });
  };

  /**
   * Re-keys a word from its optimistic local id to the id the backend assigned.
   * Without this the app holds two identities for one word and anything driven
   * by the backend — `dueAt`, review reminders — cannot match it locally.
   */
  const handleWordSynced = (localId: string, syncedWord: Word, syncedSRS: SRSData) => {
    // The word reached the backend, so its totals moved — even when the id came
    // back unchanged and there is nothing local to re-key.
    void refreshStats();
    scheduleProgressRefresh();
    // The server makes the default set with an account's first word.
    if (!vocabularySets.some((set) => set.isDefault)) void hydrateVocabularySets(true);

    if (syncedWord.id === localId) return;

    setAllWords((prev) => prev.map((w) => (w.id === localId ? syncedWord : w)));
    saveCustomWords(loadCustomWords().map((w) => (w.id === localId ? syncedWord : w)));

    setSrsMap((prev) => {
      const updatedMap = { ...prev };
      delete updatedMap[localId];
      updatedMap[syncedWord.id] = syncedSRS;
      saveSRSData(updatedMap);
      return updatedMap;
    });
  };

  const { permission: notificationPermission, requestPermission: requestNotificationPermission } =
    useNotificationPermission(session?.userId ?? null);
  const { canInstall: canInstallApp, install: installApp } = useInstallPrompt();

  // Read from storage again once the popup closes: that is when it counts as asked.
  useEffect(() => {
    const device = detectDevice();
    setReminderBrowser(device.platform === 'ios' ? 'Safari' : 'Chrome');
    setReminderRow(isReminderRowDue() ? reminderRowKind(device, notificationPermission, canInstallApp) : null);
  }, [
    sessionUserId,
    notificationPermission,
    isAskingNotifications,
    isRunCelebration,
    lessonEntry,
    canInstallApp,
  ]);

  /** Every way of turning reminders on, so each answer is counted with its source. */
  const askBrowserPermission = async (source: 'prompt' | 'home_row' | 'settings') => {
    const result = await requestNotificationPermission();
    if (result === 'granted' || result === 'denied') {
      trackEvent('notification_permission', { result, source });
    }
  };

  /**
   * A sense was rewritten or removed in the word detail modal. The backend and
   * the cached library are already updated by the time this runs — what is left
   * is the copy this screen owns and the one on disk, which is what every quiz
   * and card reads from.
   */
  const handleWordEdited = (updated: Word) => {
    setAllWords((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
    saveCustomWords(loadCustomWords().map((w) => (w.id === updated.id ? updated : w)));
  };

  /**
   * A word was deleted. Its SRS entry goes with it — a schedule for a word that
   * no longer exists would keep announcing a reminder for it — and the home
   * counters are re-asked, since the backend's totals just moved.
   */
  const handleWordRemoved = (wordId: string) => {
    setAllWords((prev) => prev.filter((w) => w.id !== wordId));
    saveCustomWords(loadCustomWords().filter((w) => w.id !== wordId));

    setSrsMap((prev) => {
      if (!(wordId in prev)) return prev;
      const updatedMap = { ...prev };
      delete updatedMap[wordId];
      saveSRSData(updatedMap);
      return updatedMap;
    });

    void refreshStats();
    scheduleProgressRefresh();
  };

  // The home counters are the backend's, so they have to be re-asked whenever
  // the user lands back on that screen — a finished session or a review just
  // moved every number on it.
  useEffect(() => {
    if (!isMounted || activeTab !== 'home' || isStudying) return;
    void refreshStats();
  }, [activeTab, isStudying, isMounted, refreshStats]);

  // The home button's count. Asked again on landing back on home, which is
  // also right after a run.
  useEffect(() => {
    if (!isMounted || !session || activeTab !== 'home' || isStudying) return;
    void refreshQueue();
  }, [activeTab, isStudying, isMounted, session, refreshQueue]);

  // Today's lesson; words from class change the next one.
  useEffect(() => {
    if (!isMounted || !sessionUserId || activeTab !== 'home' || isStudying || isAddWordOpen) return;
    void refreshLesson();
  }, [activeTab, isStudying, isAddWordOpen, isMounted, sessionUserId, refreshLesson]);

  // Accounts older than the Daily Lesson keep their screens (`showExtras` is
  // true for them); a new one that left before answering is asked again, unless
  // it said "Để sau".
  const mustAskGrade = todayLesson?.grade === null && session?.showExtras === false;
  useEffect(() => {
    if (mustAskGrade) {
      const first = loadTrial() ? 'claim' : hasSkippedGrade() ? null : 'grade';
      setLessonEntry((entry) => entry ?? first);
    } else if (hasPlan) clearTrial();
  }, [mustAskGrade, hasPlan]);

  // Leaving the Luyện tập tab returns it to its menu. A chain screen is an
  // early return that keeps activeTab, so closing a chain still lands back
  // on the chain section.
  /** Tapping the tab already open takes the profile back from its library. */
  const changeTab = (tab: typeof activeTab) => {
    if (tab === 'profile') setIsLibraryOpen(false);
    setActiveTab(tab);
  };

  useEffect(() => {
    if (activeTab !== 'learn') setPracticeSection('menu');
    // Likewise the profile tab opens on the profile, not on the library left open.
    if (activeTab !== 'profile') setIsLibraryOpen(false);
  }, [activeTab]);

  // Studying earns xu and the AI buttons spend it.
  useEffect(() => {
    if (!isMounted || isStudying || isAddWordOpen) return;
    void refreshWallet();
  }, [activeTab, isStudying, isAddWordOpen, isMounted, session, refreshWallet]);

  // XP and streak also move on other devices and in PDF Reader, and the header
  // shows them on every tab.
  useEffect(() => {
    if (!isMounted || isStudying) return;
    void refreshProgress();
  }, [activeTab, isStudying, isMounted, refreshProgress]);

  const { pushStatus } = usePushSubscription({
    isReady: isMounted,
    enabled: settings.notifications,
    permission: notificationPermission,
    userId: session?.userId ?? null,
  });

  /**
   * The single entry point for every settings change — the settings modal and
   * the CEFR question both come through here, so each one is stored locally and
   * mirrored to `PATCH /settings` without the callers having to know about it.
   * Settles once the account has the change too, or could not be told.
   */
  const handleUpdateSettings = (newSettings: Partial<AppSettings>): Promise<void> => {
    const updated = { ...settingsRef.current, ...newSettings };
    settingsRef.current = updated;
    setSettings(updated);
    saveSettings(updated);
    applySettingsEffects(updated);

    return pushSettingsToApi(updated);
  };

  const handleResetProgress = () => {
    // Only wipes the signed-in account's data — other accounts and the session stay put.
    clearScopedData();
    setIsSettingsOpen(false);
    window.location.reload();
  };

  // Hold the first paint until the session is known, otherwise a signed-in user
  // sees a flash of the onboarding screen.
  if (!isMounted) {
    return <MobileContainer><div className="flex-1 bg-slate-50 dark:bg-slate-900" /></MobileContainer>;
  }

  // A mailed reset link comes first, whoever is signed in on this device.
  if (resetToken) {
    const closeReset = () => {
      clearResetToken();
      setResetToken(null);
    };
    return (
      <MobileContainer>
        <ResetPasswordScreen
          token={resetToken}
          onDone={() => {
            closeReset();
            signOut('login');
          }}
          onCancel={closeReset}
        />
      </MobileContainer>
    );
  }

  if (unsubscribeToken) {
    return (
      <MobileContainer>
        <UnsubscribeScreen
          token={unsubscribeToken}
          onClose={() => {
            clearUnsubscribeToken();
            setUnsubscribeToken(null);
          }}
        />
      </MobileContainer>
    );
  }

  // Auth gate: without a session there is no app, only onboarding and the
  // sign-in form. Every feature below reads account-scoped data.
  if (!session) {
    if (authView === 'onboarding') {
      return (
        <MobileContainer>
          <OnboardingScreen
            language={locale}
            onChangeLanguage={(language) => handleUpdateSettings({ language })}
            onGetStarted={() => setAuthView('register')}
            onSignIn={() => setAuthView('login')}
          />
        </MobileContainer>
      );
    }

    return (
      <MobileContainer>
        <AuthScreen
          initialMode={authView}
          language={locale}
          onChangeLanguage={(language) => handleUpdateSettings({ language })}
          onLoginSuccess={(newSession, displayName, isNewAccount, passwordRemoved) => {
            // Swap to the account's own scoped state before rendering anything.
            const settingsReady = loadAccountState(newSession, displayName, true);
            if (!isNewAccount) void askOnHomeScreenOpen(settingsReady);
            signedUpAtRef.current = isNewAccount ? Date.now() : null;
            setActiveTab('home');
            if (isNewAccount) {
              // Straight to the first question, or to the words of a trial.
              setLessonEntry(loadTrial() ? 'claim' : 'grade');
              // The lesson's size; the server would start it at 10.
              void settingsReady.then(() => handleUpdateSettings({ dailyGoal: NEW_ACCOUNT_DAILY_GOAL }));
            } else {
              // A trial belongs to the account made after it.
              clearTrial();
            }
            // Only a Google sign-in can land on an account with no password.
            if (newSession.hasPassword === false && (isNewAccount || passwordRemoved)) {
              setPasswordOffer(passwordRemoved ? 'removed' : 'signup');
            }
            // Removing the password also removed every device's reminders.
            if (passwordRemoved) {
              void restorePushSubscription().catch((e) =>
                console.warn('Push re-register failed:', e),
              );
            }
          }}
          onBack={() => setAuthView('onboarding')}
        />
      </MobileContainer>
    );
  }

  const verifyDeadline = session.emailVerifyDeadline;
  /** The email is confirmed: drop the reminder, or reload a locked account. */
  const onEmailVerified = () => {
    const updated = { ...session, emailVerifyDeadline: null };
    if (verifyDeadline && Date.parse(verifyDeadline) <= Date.now()) {
      void loadAccountState(updated, undefined, true);
    } else {
      applySession(updated);
    }
  };

  if (verifyDeadline && Date.parse(verifyDeadline) <= Date.now()) {
    return (
      <MobileContainer>
        <VerifyEmailGate
          email={session.email}
          onVerified={onEmailVerified}
          onSignOut={() => signOut()}
        />
      </MobileContainer>
    );
  }

  if (isBattleOpen) {
    return (
      <MobileContainer>
        <BattleGame
          accessToken={session.accessToken}
          meId={session.userId}
          initialCode={battleInviteCode}
          onClose={() => {
            setIsBattleOpen(false);
            setBattleInviteCode('');
          }}
          onSessionExpired={() => signOut()}
        />
      </MobileContainer>
    );
  }

  const notificationPrompt = isAskingNotifications ? (
    <NotificationPrompt
      midSitting={isAskingMidSitting}
      onAccept={() => {
        trackEvent('notification_prompt_accept');
        closeNotificationPrompt();
        void askBrowserPermission('prompt');
      }}
      onLater={() => {
        trackEvent('notification_prompt_later');
        closeNotificationPrompt();
      }}
    />
  ) : installScreenSource ? (
    <InstallScreen source={installScreenSource} onLater={() => setInstallScreenSource(null)} />
  ) : null;

  if (isQueueRun) {
    return (
      <MobileContainer>
        <FlashcardQuiz
          words={quizSessionWords}
          favorites={userProgress.favorites}
          onToggleFavorite={handleToggleFavorite}
          onRateWord={handleRateFlashcardWord}
          onClose={() => {
            askIfEnoughGraded();
            setIsQueueRun(false);
          }}
          onFinish={handleSessionFinished}
        />
        {notificationPrompt}
      </MobileContainer>
    );
  }

  if (lessonEntry) {
    return (
      <MobileContainer>
        <LessonFlow
          entry={lessonEntry}
          pickedGrade={pickedGrade}
          canLeave={hasPlan || session.showExtras !== false || hasSkippedGrade()}
          needsAim={!settings.studyAim}
          onSaveAim={(studyAim, cefrLevel) => handleUpdateSettings({ studyAim, cefrLevel })}
          track={trackSubmit}
          onToday={(today) => {
            setTodayLesson(today);
            saveHasLessonPlan(today.grade !== null);
          }}
          onLessonOpened={handleLessonOpened}
          onWordFinished={handleLessonWordFinished}
          onLessonFinished={handleLessonFinished}
          onTrialClaimed={handleTrialClaimed}
          onGradeSkipped={saveGradeSkipped}
          onAddClassWords={openClassWords}
          onClose={closeLesson}
        />
        {notificationPrompt}
      </MobileContainer>
    );
  }

  if (practiceSitting) {
    return (
      <MobileContainer>
        <PracticeSession
          key={practiceSitting.id}
          initial={practiceSitting}
          track={trackSubmit}
          onReviewed={() => {
            hasPracticeReviewsRef.current = true;
          }}
          onGraded={(userWordId) => gradedWordsRef.current.add(String(userWordId))}
          onRoundFinished={handleSessionFinished}
          onClose={closePractice}
        />
      </MobileContainer>
    );
  }

  if (chainStart) {
    return (
      <MobileContainer>
        <ChainScreen
          start={chainStart}
          prices={wallet?.enabled ? wallet.prices : null}
          track={trackSubmit}
          onWordAdded={() => {
            hasChainWordsRef.current = true;
          }}
          onClose={closeChain}
        />
      </MobileContainer>
    );
  }

  if (storyStart !== null) {
    return (
      <MobileContainer>
        <StoryScreen start={storyStart} onClose={closeStory} />
      </MobileContainer>
    );
  }

  // Main Dashboard View: bottom tab bar on phones, side rail on desktop.
  return (
    <MobileContainer
      sidebar={
        <SideNav
          activeTab={activeTab}
          onChangeTab={changeTab}
          onOpenAddWord={openAddWord}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      }
    >
      <HeaderBar
        progress={derivedProgress}
        learning={learning}
        onOpenProgress={() => setActiveTab('stats')}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAddWord={openAddWord}
        xuBalance={wallet?.enabled ? wallet.balance : null}
        onOpenWallet={() => setIsWalletOpen(true)}
      />

      {verifyDeadline && (
        <VerifyEmailBanner
          email={session.email}
          deadline={verifyDeadline}
          onVerified={onEmailVerified}
        />
      )}

      {activeTab === 'home' && (
        <HomeDashboard
          lesson={
            hasPlan
              ? {
                  today: todayLesson,
                  isBusy: isOpeningClassWords,
                  error: reviewError ?? (lessonFailed && !todayLesson ? tNow().lesson.loadFailed : null),
                  onRetry: () => void refreshLesson(),
                  onStart: () => setLessonEntry('lesson'),
                  onMore: () => setLessonEntry('extra'),
                  onPickTopic: () => setLessonEntry('topic'),
                  onAddClassWords: () => {
                    setReviewError(null);
                    openClassWords().catch((err) => {
                      console.warn('Could not open the class words:', err);
                      setReviewError(tNow().lesson.loadFailed);
                    });
                  },
                }
              : null
          }
          onPickGrade={
            asksGradeAtHome
              ? (grade) => {
                  setPickedGrade(grade);
                  setLessonEntry('grade');
                }
              : null
          }
          progress={derivedProgress}
          summary={statsSummary}
          learning={learning}
          activity={activity}
          queue={queueCounts}
          onOpenPractice={() => setActiveTab('learn')}
          isStartingReview={isStartingReview}
          reviewError={reviewError}
          onStartReview={() => void startQueueReview()}
          onOpenAddWord={openAddWord}
          moreWordCount={moreWordCount}
          onGetMoreWords={requestMoreWords}
          justFinishedRun={isRunCelebration}
          reminderRow={settings.notifications ? reminderRow : null}
          reminderBrowser={reminderBrowser}
          onReminderRowAction={(kind) => {
            if (kind === 'install') setInstallScreenSource('reminder_row');
            else if (kind === 'install_android') void installApp('reminder_row');
            else {
              // A popup from the row counts toward the limit of two.
              markNotificationsAsked();
              void askBrowserPermission('home_row');
            }
          }}
          onCloseReminderRow={() => {
            closeReminderRow();
            setReminderRow(null);
          }}
        />
      )}

      {activeTab === 'learn' && (
        <PracticeTab
          section={practiceSection}
          onChangeSection={setPracticeSection}
          allWords={allWords}
          vocabularySets={vocabularySets}
          favorites={userProgress.favorites}
          onOpenSitting={(sitting) => {
            gradedWordsRef.current.clear();
            setPracticeSitting(sitting);
          }}
          onOpenBattle={() => {
            trackEvent('battle_open', { source: 'home' });
            setIsBattleOpen(true);
          }}
          onGetStarterWords={
            hasPlan
              ? () => setLessonEntry(todayLesson?.doneToday ? 'extra' : 'lesson')
              : asksGradeAtHome
              ? () => setLessonEntry('grade')
              : requestMoreWords
          }
          onOpenAddWord={openAddWord}
          onOpenChain={setChainStart}
          onOpenStory={setStoryStart}
          prices={wallet?.enabled ? wallet.prices : null}
          showExtras={showExtras}
          onStartReview={() => startQueueReview(true)}
          whenSaved={() => Promise.allSettled(Array.from(pendingSubmitsRef.current))}
        />
      )}

      {activeTab === 'stats' && (
        <StatsDashboard
          progress={derivedProgress}
          learning={learning}
          activity={activity}
          summary={statsSummary}
          allWords={allWords}
          vocabularySets={vocabularySets}
        />
      )}

      {activeTab === 'profile' &&
        (isLibraryOpen ? (
          <LibraryScreen onBack={() => setIsLibraryOpen(false)}>
            <WordLibrarySection
              allWords={allWords}
              srsMap={srsMap}
              vocabularySets={vocabularySets}
              onWordUpdated={handleWordEdited}
              onWordDeleted={handleWordRemoved}
              favorites={userProgress.favorites}
              onToggleFavorite={handleToggleFavorite}
              onSetFavorites={handleSetFavorites}
              onSetsChanged={handleSetsChanged}
              onOpenAddWord={openAddWord}
            />
          </LibraryScreen>
        ) : (
        <ProfileScreen
          grade={todayLesson?.grade ?? null}
          onPickGrade={() => setLessonEntry('grade')}
          progress={derivedProgress}
          learning={learning}
          settings={settings}
          onUpdateLearningProfile={(profile) => void handleUpdateSettings(profile)}
          wordCount={libraryWordCount}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onEditProfile={() => setIsEditProfileOpen(true)}
          onLogout={() => signOut()}
        />
        ))}

      <BottomNav activeTab={activeTab} onChangeTab={changeTab} />

      {isSettingsOpen && (
        <SettingsModal
          onInstallApp={canInstallApp ? () => void installApp('settings') : undefined}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setIsSettingsOpen(false)}
          onOpenGuide={() => {
            setIsSettingsOpen(false);
            setIsGuideOpen(true);
          }}
          notificationPermission={notificationPermission}
          onRequestNotificationPermission={() => {
            void askBrowserPermission('settings');
          }}
          pushStatus={pushStatus}
          onOpenAccount={() => {
            setIsSettingsOpen(false);
            setIsEditProfileOpen(true);
          }}
        />
      )}

      {isEditProfileOpen && session && (
        <EditProfileModal
          currentName={derivedProgress.name}
          email={session.email}
          hasPassword={session.hasPassword !== false}
          onPasswordSaved={applySession}
          onClose={() => setIsEditProfileOpen(false)}
          onNameUpdated={applySession}
        />
      )}

      {passwordOffer && !notificationPrompt && (
        <SetPasswordModal
          wasRemoved={passwordOffer === 'removed'}
          onSaved={(updated) => {
            applySession(updated);
            setPasswordOffer(null);
          }}
          onLater={() => setPasswordOffer(null)}
        />
      )}

      {isPickingAim && (
        <StudyAimModal
          onConfirm={(aim, level) => {
            void handleUpdateSettings({ studyAim: aim, cefrLevel: level });
            setIsPickingAim(false);
            trackEvent('study_aim_answered', { study_aim: aim, level });
            void offerStarterWords(level, aim);
          }}
          onSkip={() => {
            setIsPickingAim(false);
            trackEvent('study_aim_skipped');
            // Unanswered still gets words, from the everyday list.
            void offerStarterWords(settings.cefrLevel ?? undefined);
          }}
        />
      )}

      {isGuideOpen && (
        <AppGuideModal
          showExtras={showExtras}
          onClose={() => setIsGuideOpen(false)}
          onAddFirstWord={() => {
            setIsGuideOpen(false);
            openAddWord();
          }}
        />
      )}

      {starterOffer && (
        <StarterWordsModal
          words={starterOffer.words}
          onConfirm={(headwords, skipped) =>
            void receiveStarterWords(starterOffer, headwords, skipped)
          }
          onSkip={() => setStarterOffer(null)}
        />
      )}

      {notificationPrompt}

      {isWalletOpen && wallet?.enabled && (
        <WalletModal wallet={wallet} onClose={() => setIsWalletOpen(false)} />
      )}

      <AddWordModal
        isOpen={isAddWordOpen}
        vocabularySets={vocabularySets}
        initialSetId={addWordSetId}
        cefrLevel={settings.cefrLevel}
        onSetsChanged={handleSetsChanged}
        onClose={() => {
          setIsAddWordOpen(false);
          askAfterLesson();
        }}
        onAddWord={(w) => handleAddWords([w], 'manual')}
        onAddWords={(ws) => handleAddWords(ws, 'excel')}
        onWordSynced={handleWordSynced}
        prices={wallet?.enabled ? wallet.prices : null}
      />
    </MobileContainer>
  );
}
