import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Coffee,
  FolderKanban,
  Hash,
  Heart,
  Home,
  Info,
  Settings,
} from 'lucide-react';
import { CounterView } from './components/CounterView';
import { PatternsView } from './components/PatternsView';
import { PetPortrait } from './components/PetPortrait';
import { PetView } from './components/PetView';
import { PrintSheet, PrintTarget } from './components/PrintSheet';
import { ProjectsView } from './components/ProjectsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { StatsView } from './components/StatsView';
import { BottomNavBar } from './components/navigation/BottomNavBar';
import { NavDestination, TopAppBar } from './components/navigation/TopAppBar';
import { AboutView } from './pages/AboutView';
import { HomeView } from './pages/HomeView';
import { SettingsView } from './pages/SettingsView';
import { ProfileAuthView } from './pages/ProfileAuthView';
import {
  ACCESSORY_CATALOG,
  COSTUME_CATALOG,
  FRAME_CATALOG,
  getPetLevelInfo,
  PET_CATALOG,
} from './data/catalog';
import {
  createDefaultRoomState,
  createInitialState,
  createResetState,
  exportStateAsJson,
  formatDateKey,
  loadState,
  loadProfileState,
  parseImportedJson,
  saveState,
  saveProfileState,
} from './storage/storage';
import { clearAllMedia } from './storage/idb';
import {
  getActiveProfile,
  getProfileNames,
  loginLocalProfile,
  logoutLocalProfile,
  registerLocalProfile,
  LocalProfile,
} from './storage/profiles';
import {
  AppState,
  CounterKind,
  CustomChart,
  LinkedCycleRule,
  PdfMeta,
  PetAccessory,
  PetCostume,
  PetSpecies,
  Project,
  ProjectStatus,
  RoomState,
  TabId,
  WallFrame,
  YarnStashItem,
} from './types/knitpet';

/** Пункты нижней панели навигации Material Design 3 (максимум 5 по гайдлайну). */
const BOTTOM_NAV_ITEMS: NavDestination[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: Home },
  { id: 'counter', label: 'Счётчик', shortLabel: 'Счётчик', icon: Hash },
  { id: 'projects', label: 'Проекты', shortLabel: 'Проекты', icon: FolderKanban },
  { id: 'pet', label: 'Питомец', shortLabel: 'Питомец', icon: Heart },
  { id: 'settings', label: 'Настройки', shortLabel: 'Настройки', icon: Settings },
];

/** Пункты верхней навигации для планшетов и настольных браузеров. */
const DESKTOP_NAV_ITEMS: NavDestination[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: Home },
  { id: 'counter', label: 'Счётчик', shortLabel: 'Счётчик', icon: Hash },
  { id: 'projects', label: 'Проекты', shortLabel: 'Проекты', icon: FolderKanban },
  { id: 'patterns', label: 'Схемы', shortLabel: 'Схемы', icon: BookOpen },
  { id: 'pet', label: 'Питомец', shortLabel: 'Питомец', icon: Heart },
  { id: 'stats', label: 'Статистика', shortLabel: 'Итоги', icon: BarChart3 },
  { id: 'settings', label: 'Настройки', shortLabel: 'Настройки', icon: Settings },
  { id: 'about', label: 'О приложении', shortLabel: 'Инфо', icon: Info },
];

/**
 * Корневой компонент YarnMate.
 * Управляет единым состоянием приложения, локальным сохранением, таймером,
 * темами Material Design 3, навигацией и печатными формами PDF.
 */
export default function App() {
  const [activeProfile, setActiveProfile] = useState<LocalProfile | null>(() => getActiveProfile());
  const [state, setState] = useState<AppState>(() =>
    activeProfile ? loadProfileState(activeProfile.id) : loadState()
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [createProjectSignal, setCreateProjectSignal] = useState(0);
  const [printTarget, setPrintTarget] = useState<PrintTarget>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const clearPrint = () => setPrintTarget(null);
    window.addEventListener('afterprint', clearPrint);
    return () => window.removeEventListener('afterprint', clearPrint);
  }, []);

  const triggerPrint = useCallback((target: PrintTarget) => {
    if (!target) return;
    setPrintTarget(target);
    window.setTimeout(() => {
      window.print();
    }, 90);
  }, []);

  useEffect(() => {
    if (activeProfile) {
      saveProfileState(activeProfile.id, state);
    } else {
      saveState(state);
    }
  }, [activeProfile, state]);

  // Apply light/dark theme class on <html> and sync browser theme-color meta
  useEffect(() => {
    const isDark = state.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#141917' : '#2D6A56');
    }
  }, [state.theme]);

  useEffect(() => {
    if (!state.timer.isRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.timer.isRunning]);

  const elapsedMs = useMemo(() => {
    if (!state.timer.isRunning || !state.timer.startedAt) {
      return state.timer.accumulatedMs;
    }
    return state.timer.accumulatedMs + Math.max(0, nowMs - state.timer.startedAt);
  }, [state.timer.isRunning, state.timer.startedAt, state.timer.accumulatedMs, nowMs]);

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (state.hapticsEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(pattern);
        } catch {
          // Ignore unsupported vibrate errors
        }
      }
    },
    [state.hapticsEnabled]
  );

  const sendBrowserNotification = useCallback(
    (title: string, body: string) => {
      if (
        state.notificationsEnabled &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
          });
        } catch {
          // Ignore in restricted contexts
        }
      }
    },
    [state.notificationsEnabled]
  );

  useEffect(() => {
    if (state.timer.isRunning && !showBreakModal && elapsedMs >= state.timer.nextBreakAtMs) {
      setShowBreakModal(true);
      vibrate([80, 60, 80]);
      sendBrowserNotification(
        'Пора размяться · YarnMate',
        'Встань и разомнись на 5 минут, твой питомец тоже потягивается.'
      );
    }
  }, [elapsedMs, state.timer.isRunning, state.timer.nextBreakAtMs, showBreakModal, vibrate, sendBrowserNotification]);

  const activeProject = useMemo(() => {
    return (
      state.projects.find((p) => p.id === state.activeProjectId) ??
      state.projects[0] ??
      null
    );
  }, [state.projects, state.activeProjectId]);

  const advanceChallenge = (
    draft: AppState,
    kind: AppState['dailyChallenge']['kind'],
    amount = 1
  ) => {
    if (draft.dailyChallenge.completed || draft.dailyChallenge.kind !== kind) return;
    const nextProgress = draft.dailyChallenge.progress + amount;
    draft.dailyChallenge = {
      ...draft.dailyChallenge,
      progress: nextProgress,
      completed: nextProgress >= draft.dailyChallenge.target,
    };
  };

  // Counter update handler with linked repeat/section cycle automation
  const handleChangeCounter = useCallback(
    (kind: CounterKind, delta: number) => {
      if (!activeProject || delta === 0) return;

      let noticeToShow: string | null = null;
      let shouldVibeReminder = false;

      setState((prev) => {
        const projIdx = prev.projects.findIndex((p) => p.id === activeProject.id);
        if (projIdx === -1) return prev;
        const target = prev.projects[projIdx];
        const prevVal = target[kind];
        const nextVal = Math.max(0, prevVal + delta);
        const realDelta = nextVal - prevVal;
        if (realDelta === 0) return prev;

        const nextState: AppState = {
          ...prev,
          projects: [...prev.projects],
          dailyRowsMap: { ...prev.dailyRowsMap },
          pet: { ...prev.pet },
          dailyChallenge: { ...prev.dailyChallenge },
        };

        let nextReminders = target.reminders;
        let nextRepeats = target.repeats;
        let nextSections = target.sections;

        if (kind === 'rows') {
          const rule = target.cycleRule;
          if (rule?.enabled && rule.rowsPerRepeat >= 2) {
            if (realDelta > 0 && nextVal % rule.rowsPerRepeat === 0) {
              nextRepeats += 1;
              noticeToShow = `Раппорт завершён! ${target.repeatLabel}: ${nextRepeats}`;
              if (rule.repeatsPerSection > 0 && nextRepeats % rule.repeatsPerSection === 0) {
                nextSections += 1;
                noticeToShow = `Новая секция! ${target.sectionLabel}: ${nextSections}`;
              }
            } else if (realDelta < 0 && prevVal > 0 && prevVal % rule.rowsPerRepeat === 0) {
              nextRepeats = Math.max(0, nextRepeats - 1);
              if (rule.repeatsPerSection > 0 && target.repeats > 0 && target.repeats % rule.repeatsPerSection === 0) {
                nextSections = Math.max(0, nextSections - 1);
              }
            }
          }

          if (realDelta > 0) {
            nextReminders = target.reminders.map((rem) => {
              if (!rem.triggered && nextVal >= rem.targetRow) {
                noticeToShow = `Напоминание: ${rem.message}`;
                shouldVibeReminder = true;
                return { ...rem, triggered: true };
              }
              return rem;
            });

            const todayKey = formatDateKey();
            nextState.dailyRowsMap[todayKey] = (nextState.dailyRowsMap[todayKey] ?? 0) + realDelta;

            const oldLevel = getPetLevelInfo(prev.totalRowsAllTime).level;
            nextState.totalRowsAllTime = prev.totalRowsAllTime + realDelta;
            const newLevelInfo = getPetLevelInfo(nextState.totalRowsAllTime);
            if (newLevelInfo.level > oldLevel) {
              noticeToShow = `${prev.pet.name} вырос до уровня ${newLevelInfo.level} («${newLevelInfo.title}»)!`;
              shouldVibeReminder = true;
            }

            const remTotal = prev.rowsAwardedCoinRemainder + realDelta;
            const coinPacks = Math.floor(remTotal / 100);
            if (coinPacks > 0) {
              nextState.yarnCoins = prev.yarnCoins + coinPacks * 5;
              nextState.rowsAwardedCoinRemainder = remTotal % 100;
              noticeToShow = noticeToShow ?? `100 рядов связано! +${coinPacks * 5} клубков.`;
            } else {
              nextState.rowsAwardedCoinRemainder = remTotal;
            }

            nextState.pet.lastKnitAt = Date.now();
            advanceChallenge(nextState, 'rows', realDelta);
          }
        }

        if (kind === 'sections' && realDelta > 0) {
          advanceChallenge(nextState, 'section', 1);
        }

        nextState.projects[projIdx] = {
          ...target,
          [kind]: nextVal,
          repeats: kind === 'repeats' ? nextVal : nextRepeats,
          sections: kind === 'sections' ? nextVal : nextSections,
          reminders: nextReminders,
        };

        return nextState;
      });

      if (shouldVibeReminder) {
        vibrate([70, 50, 70]);
        if (noticeToShow) {
          sendBrowserNotification('YarnMate', noticeToShow);
          showNotice(noticeToShow);
        }
      } else {
        vibrate(delta > 0 ? 16 : 30);
        if (noticeToShow) showNotice(noticeToShow);
      }
    },
    [activeProject, vibrate, showNotice, sendBrowserNotification]
  );

  const handleResetCounter = (kind: CounterKind) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === activeProject.id ? { ...p, [kind]: 0 } : p)),
    }));
    showNotice('Счётчик обнулён');
  };

  const handleUpdateLabels = (sectionLabel: string, repeatLabel: string) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, sectionLabel, repeatLabel } : p
      ),
    }));
  };

  const handleUpdateCycleRule = (cycleRule: LinkedCycleRule) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, cycleRule } : p
      ),
    }));
  };

  const handleAddReminder = (targetRow: number, message: string) => {
    if (!activeProject) return;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        projects: prev.projects.map((p) =>
          p.id === activeProject.id
            ? {
                ...p,
                reminders: [
                  ...p.reminders,
                  { id: `rem-${Date.now()}`, targetRow, message, triggered: false },
                ],
              }
            : p
        ),
      };
      advanceChallenge(next, 'reminder', 1);
      return next;
    });
    showNotice(`Напоминание на ${targetRow}-й ряд добавлено`);
  };

  const handleDeleteReminder = (id: string) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id
          ? { ...p, reminders: p.reminders.filter((r) => r.id !== id) }
          : p
      ),
    }));
  };

  const handleToggleTimer = () => {
    const now = Date.now();
    setNowMs(now);
    setState((prev) => {
      if (prev.timer.isRunning && prev.timer.startedAt) {
        const total = prev.timer.accumulatedMs + Math.max(0, now - prev.timer.startedAt);
        return {
          ...prev,
          timer: {
            ...prev.timer,
            isRunning: false,
            startedAt: null,
            accumulatedMs: total,
          },
        };
      }
      const isFresh = prev.timer.accumulatedMs === 0;
      return {
        ...prev,
        timer: {
          ...prev.timer,
          isRunning: true,
          startedAt: now,
          projectId: activeProject?.id ?? prev.activeProjectId,
          sessionRowsStart: isFresh ? (activeProject?.rows ?? 0) : prev.timer.sessionRowsStart,
          nextBreakAtMs: isFresh
            ? prev.timer.breakIntervalMin * 60 * 1000
            : Math.max(
                prev.timer.nextBreakAtMs,
                prev.timer.accumulatedMs + prev.timer.breakIntervalMin * 60 * 1000
              ),
        },
      };
    });
  };

  const handleStopTimer = (note: string) => {
    const now = Date.now();
    const totalMs =
      state.timer.isRunning && state.timer.startedAt
        ? state.timer.accumulatedMs + Math.max(0, now - state.timer.startedAt)
        : state.timer.accumulatedMs;
    const durationSec = Math.floor(totalMs / 1000);
    const durationMin = Math.floor(durationSec / 60);

    setState((prev) => {
      const todayKey = formatDateKey();
      const totalSecWithRem = prev.secondsAwardedCoinRemainder + durationSec;
      const earnedCoins = Math.floor(totalSecWithRem / 600);
      const proj = prev.projects.find(
        (p) => p.id === (prev.timer.projectId ?? prev.activeProjectId)
      );
      const rowsAdded = proj ? Math.max(0, proj.rows - prev.timer.sessionRowsStart) : 0;

      const next: AppState = {
        ...prev,
        totalSecondsAllTime: prev.totalSecondsAllTime + durationSec,
        secondsAwardedCoinRemainder: totalSecWithRem % 600,
        yarnCoins: prev.yarnCoins + earnedCoins,
        dailyMinutesMap: {
          ...prev.dailyMinutesMap,
          [todayKey]:
            (prev.dailyMinutesMap[todayKey] ?? 0) +
            Math.max(durationMin, durationSec >= 30 ? 1 : 0),
        },
        sessions:
          durationSec >= 10
            ? [
                {
                  id: `sess-${now}`,
                  projectId: proj?.id ?? 'unknown',
                  projectName: proj?.name ?? 'Вязание',
                  startedAt: now - totalMs,
                  endedAt: now,
                  durationMs: totalMs,
                  rowsAdded,
                  yarnCoinsEarned: earnedCoins,
                  note,
                },
                ...prev.sessions,
              ]
            : prev.sessions,
        pet: { ...prev.pet, lastKnitAt: durationSec >= 10 ? now : prev.pet.lastKnitAt },
        dailyChallenge: { ...prev.dailyChallenge },
        timer: {
          ...prev.timer,
          isRunning: false,
          startedAt: null,
          accumulatedMs: 0,
          nextBreakAtMs: prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
      if (durationMin > 0) {
        advanceChallenge(next, 'minutes', durationMin);
      }
      return next;
    });

    const earnedPreview = Math.floor((state.secondsAwardedCoinRemainder + durationSec) / 600);
    showNotice(earnedPreview > 0 ? `Сессия сохранена! +${earnedPreview} кл.` : 'Сессия сохранена');
  };

  const handleSetBreakInterval = (min: 30 | 45 | 60) => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        breakIntervalMin: min,
        nextBreakAtMs: Math.max(elapsedMs + min * 60 * 1000, min * 60 * 1000),
      },
    }));
  };

  const handleTakeBreak = () => {
    setShowBreakModal(false);
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        timer: {
          ...prev.timer,
          skippedBreaksStreak: 0,
          turtleMode: false,
          nextBreakAtMs: elapsedMs + prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
      advanceChallenge(next, 'break', 1);
      return next;
    });
    showNotice('Отличная разминка! Питомец снова полон сил.');
  };

  const handleSkipBreak = () => {
    setShowBreakModal(false);
    setState((prev) => {
      const skips = prev.timer.skippedBreaksStreak + 1;
      const turnedTurtle = skips >= 3;
      if (turnedTurtle) {
        showNotice('3 пропуска подряд — питомец в шутку превратился в черепашку!');
      }
      return {
        ...prev,
        timer: {
          ...prev.timer,
          skippedBreaksStreak: skips,
          turtleMode: turnedTurtle,
          nextBreakAtMs: elapsedMs + prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
    });
  };

  const handleSelectSpecies = (species: PetSpecies) => {
    setState((prev) => ({
      ...prev,
      pet: { ...prev.pet, species, hasChosenStarter: true },
    }));
  };

  const handleBuySpecies = (id: PetSpecies) => {
    const item = PET_CATALOG.find((p) => p.id === id);
    if (!item) return;
    setState((prev) => {
      if (prev.pet.unlockedSpecies.includes(id) || prev.yarnCoins < item.cost) return prev;
      return {
        ...prev,
        yarnCoins: prev.yarnCoins - item.cost,
        pet: {
          ...prev.pet,
          unlockedSpecies: [...prev.pet.unlockedSpecies, id],
          species: id,
        },
      };
    });
    showNotice(`${item.name} теперь с вами!`);
  };

  const handleBuyOrEquipAccessory = (id: PetAccessory) => {
    const item = ACCESSORY_CATALOG.find((a) => a.id === id);
    if (!item) return;
    setState((prev) => {
      const unlocked = prev.pet.unlockedAccessories.includes(id);
      if (!unlocked) {
        if (prev.yarnCoins < item.cost) return prev;
        return {
          ...prev,
          yarnCoins: prev.yarnCoins - item.cost,
          pet: {
            ...prev.pet,
            unlockedAccessories: [...prev.pet.unlockedAccessories, id],
            equippedAccessories: [...prev.pet.equippedAccessories, id],
          },
        };
      }
      const equipped = prev.pet.equippedAccessories.includes(id);
      return {
        ...prev,
        pet: {
          ...prev.pet,
          equippedAccessories: equipped
            ? prev.pet.equippedAccessories.filter((x) => x !== id)
            : [...prev.pet.equippedAccessories, id],
        },
      };
    });
  };

  const handleBuyOrEquipCostume = (id: PetCostume) => {
    const item = COSTUME_CATALOG.find((c) => c.id === id);
    if (!item) return;
    setState((prev) => {
      const unlocked =
        item.cost === 0 || (prev.pet.unlockedCostumes ?? []).includes(id);
      if (!unlocked) {
        if (prev.yarnCoins < item.cost) return prev;
        return {
          ...prev,
          yarnCoins: prev.yarnCoins - item.cost,
          pet: {
            ...prev.pet,
            unlockedCostumes: [...(prev.pet.unlockedCostumes ?? ['none']), id],
            equippedCostume: id,
          },
        };
      }
      return {
        ...prev,
        pet: {
          ...prev.pet,
          equippedCostume: id,
        },
      };
    });
    if (id !== 'none') {
      showNotice(`Костюм «${item.name}» надет!`);
    }
  };

  const handleUpdateRoom = (updater: (prev: RoomState) => RoomState) => {
    setState((prev) => ({
      ...prev,
      room: updater(prev.room ?? createDefaultRoomState()),
    }));
  };

  const handleResetRoom = () => {
    setState((prev) => ({
      ...prev,
      room: createDefaultRoomState(),
    }));
    showNotice('Комната возвращена к уютной стартовой расстановке');
  };

  const handleBuyOrSelectFrame = (id: WallFrame) => {
    const frame = FRAME_CATALOG.find((f) => f.id === id);
    if (!frame) return;
    setState((prev) => {
      const unlocked = prev.pet.unlockedFrames.includes(id);
      if (!unlocked) {
        if (prev.yarnCoins < frame.cost) return prev;
        return {
          ...prev,
          yarnCoins: prev.yarnCoins - frame.cost,
          pet: {
            ...prev.pet,
            unlockedFrames: [...prev.pet.unlockedFrames, id],
            activeFrame: id,
          },
        };
      }
      return {
        ...prev,
        pet: { ...prev.pet, activeFrame: id },
      };
    });
  };

  const handleSaveProject = (project: Project, isNew: boolean) => {
    const currentLevel = getPetLevelInfo(state.totalRowsAllTime).level;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        projects: isNew
          ? [{ ...project, startPetLevel: currentLevel }, ...prev.projects]
          : prev.projects.map((p) =>
              p.id === project.id
                ? {
                    ...project,
                    endPetLevel: project.status === 'done' ? currentLevel : project.endPetLevel,
                    finishedDate:
                      project.status === 'done' && !project.finishedDate
                        ? formatDateKey()
                        : project.finishedDate,
                  }
                : p
            ),
        activeProjectId: isNew ? project.id : prev.activeProjectId,
      };
      if (!isNew && project.notes.trim()) {
        advanceChallenge(next, 'note', 1);
      }
      return next;
    });
    showNotice(isNew ? 'Проект создан' : 'Проект обновлён');
  };

  const handleDeleteProject = (id: string) => {
    setState((prev) => {
      const remaining = prev.projects.filter((p) => p.id !== id);
      return {
        ...prev,
        projects: remaining,
        activeProjectId:
          prev.activeProjectId === id ? (remaining[0]?.id ?? null) : prev.activeProjectId,
      };
    });
    showNotice('Проект удалён');
  };

  const handleSetProjectStatus = (
    id: string,
    status: ProjectStatus,
    deduction?: { stashItemId?: string; skeins?: number; returnToStash?: boolean }
  ) => {
    const lvl = getPetLevelInfo(state.totalRowsAllTime).level;
    let noticeMsg: string | null = null;

    setState((prev) => {
      const target = prev.projects.find((p) => p.id === id);
      if (!target) return prev;

      let nextStash = [...(prev.yarnStash ?? [])];
      let nextProjectPatch: Partial<Project> = {
        status,
        finishedDate: status === 'done' ? formatDateKey() : undefined,
        endPetLevel: status === 'done' ? lvl : target.endPetLevel,
      };

      if (status === 'done' && deduction?.stashItemId && (deduction.skeins ?? 0) > 0) {
        const idx = nextStash.findIndex((y) => y.id === deduction.stashItemId);
        if (idx !== -1) {
          const yarn = nextStash[idx];
          const available = Math.max(0, Math.round((yarn.skeinsTotal - yarn.skeinsUsed) * 10) / 10);
          const applied = Math.round(Math.min(available, Math.max(0, deduction.skeins ?? 0)) * 10) / 10;
          if (applied > 0) {
            nextStash[idx] = {
              ...yarn,
              skeinsUsed: Math.round(Math.min(yarn.skeinsTotal, yarn.skeinsUsed + applied) * 10) / 10,
            };
            nextProjectPatch = {
              ...nextProjectPatch,
              stashItemId: yarn.id,
              yarnDeducted: true,
              deductedSkeins: applied,
            };
            noticeMsg = `Проект завершён! Списано ${applied} мот. («${yarn.brand}»).`;
          } else {
            noticeMsg = 'Проект завершён и добавлен на стену работ! На складе не осталось доступных мотков.';
          }
        }
      } else if (status !== 'done' && deduction?.returnToStash && target.yarnDeducted && target.stashItemId && (target.deductedSkeins ?? 0) > 0) {
        const idx = nextStash.findIndex((y) => y.id === target.stashItemId);
        if (idx !== -1) {
          const yarn = nextStash[idx];
          const returned = Math.round(Math.min(yarn.skeinsUsed, target.deductedSkeins ?? 0) * 10) / 10;
          nextStash[idx] = {
            ...yarn,
            skeinsUsed: Math.round(Math.max(0, yarn.skeinsUsed - returned) * 10) / 10,
          };
          nextProjectPatch = {
            ...nextProjectPatch,
            yarnDeducted: false,
            deductedSkeins: 0,
          };
          noticeMsg = `Проект снова в работе. Возвращено на склад: ${returned} мот.`;
        }
      }

      if (!noticeMsg && status === 'done') {
        noticeMsg = 'Проект завершён и добавлен на стену работ!';
      }

      return {
        ...prev,
        yarnStash: nextStash,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...nextProjectPatch } : p)),
      };
    });

    if (noticeMsg) {
      showNotice(noticeMsg);
    }
  };

  const handleApplyYarnEstimate = (projectId: string, grams: number, meters: number) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, estimatedGrams: grams, estimatedMeters: meters } : p
      ),
    }));
  };

  const handleSaveYarn = (item: YarnStashItem, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      yarnStash: isNew
        ? [item, ...(prev.yarnStash ?? [])]
        : (prev.yarnStash ?? []).map((y) => (y.id === item.id ? item : y)),
    }));
    showNotice(isNew ? 'Пряжа добавлена на склад' : 'Карточка пряжи обновлена');
  };

  const handleDeleteYarn = (id: string) => {
    setState((prev) => ({
      ...prev,
      yarnStash: (prev.yarnStash ?? []).filter((y) => y.id !== id),
    }));
    showNotice('Пряжа удалена со склада');
  };

  const handleAdjustYarnUsed = (id: string, deltaUsed: number) => {
    setState((prev) => ({
      ...prev,
      yarnStash: (prev.yarnStash ?? []).map((y) => {
        if (y.id !== id) return y;
        const nextUsed = Math.round(Math.min(y.skeinsTotal, Math.max(0, y.skeinsUsed + deltaUsed)) * 10) / 10;
        return { ...y, skeinsUsed: nextUsed };
      }),
    }));
  };

  const handleApplyYarnToProject = (item: YarnStashItem) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              stashItemId: item.id,
              yarnBrand: item.brand,
              yarnColor: item.colorName,
            }
          : p
      ),
    }));
    showNotice(`Пряжа «${item.brand}» привязана к проекту «${activeProject.name}»`);
  };

  const handleFinishYarnGame = useCallback(
    (score: number, coinsEarned: number) => {
      const today = formatDateKey();
      setState((prev) => {
        const usedToday = prev.yarnGame?.date === today ? prev.yarnGame.bonusCoinsToday : 0;
        const safeCoins = Math.max(0, Math.min(10 - usedToday, coinsEarned));
        return {
          ...prev,
          yarnCoins: prev.yarnCoins + safeCoins,
          yarnGame: {
            date: today,
            bonusCoinsToday: usedToday + safeCoins,
            bestScore: Math.max(prev.yarnGame?.bestScore ?? 0, score),
          },
        };
      });
      if (coinsEarned > 0) {
        showNotice(`Отличная игра! +${coinsEarned} бонусн. кл.`);
      }
    },
    [showNotice]
  );

  const handleAddPdfMeta = (meta: PdfMeta) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: [meta, ...prev.pdfMetas],
      activePatternId: meta.id,
    }));
  };

  const handleUpdatePdfMeta = (meta: PdfMeta) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: prev.pdfMetas.map((m) => (m.id === meta.id ? meta : m)),
    }));
  };

  const handleDeletePdfMeta = (id: string) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: prev.pdfMetas.filter((m) => m.id !== id),
      activePatternId: prev.activePatternId === id ? null : prev.activePatternId,
    }));
  };

  const handleSaveCustomChart = (chart: CustomChart) => {
    setState((prev) => {
      const exists = prev.customCharts.some((c) => c.id === chart.id);
      return {
        ...prev,
        customCharts: exists
          ? prev.customCharts.map((c) => (c.id === chart.id ? chart : c))
          : [chart, ...prev.customCharts],
      };
    });
  };

  const handleDeleteCustomChart = (id: string) => {
    setState((prev) => ({
      ...prev,
      customCharts: prev.customCharts.filter((c) => c.id !== id),
      activePatternId: prev.activePatternId === id ? null : prev.activePatternId,
    }));
    showNotice('Схема удалена');
  };

  const handleClaimChallenge = () => {
    setState((prev) => {
      if (!prev.dailyChallenge.completed || prev.dailyChallenge.claimed) return prev;
      return {
        ...prev,
        yarnCoins: prev.yarnCoins + prev.dailyChallenge.rewardCoins,
        dailyChallenge: { ...prev.dailyChallenge, claimed: true },
      };
    });
    showNotice('Награда получена!');
  };

  const handleImportJson = (text: string) => {
    const parsed = parseImportedJson(text);
    if (!parsed) {
      showNotice('Не удалось прочитать файл резервной копии');
      return;
    }
    setState(parsed);
    showNotice('Резервная копия успешно восстановлена');
  };

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showNotice('Браузер не поддерживает уведомления');
      return;
    }
    const perm = await Notification.requestPermission();
    setState((prev) => ({ ...prev, notificationsEnabled: perm === 'granted' }));
    showNotice(perm === 'granted' ? 'Уведомления включены' : 'Уведомления не разрешены');
  };

  const handleRegisterProfile = async (name: string, password: string) => {
    const profile = await registerLocalProfile(name, password);
    const initialProfileState = createResetState();
    saveProfileState(profile.id, initialProfileState);
    setState(initialProfileState);
    setActiveProfile(profile);
    setActiveTab('home');
    showNotice(`Профиль «${profile.name}» создан`);
  };

  const handleLoginProfile = async (name: string, password: string) => {
    const profile = await loginLocalProfile(name, password);
    setState(loadProfileState(profile.id));
    setActiveProfile(profile);
    setActiveTab('home');
    showNotice(`Вход выполнен: ${profile.name}`);
  };

  const handleLogoutProfile = () => {
    logoutLocalProfile();
    setActiveProfile(null);
    setState(createResetState());
    setActiveTab('home');
    showNotice('Вы вышли из профиля');
  };

  /** Сбрасывает все локальные данные к начальному состоянию приложения. */
  const handleResetAllData = useCallback(() => {
    setState(createResetState());
    setActiveTab('home');
    void clearAllMedia().then(
      () => showNotice('Профиль и все локальные данные сброшены'),
      () => showNotice('Профиль сброшен, но не удалось очистить вложения')
    );
  }, [showNotice]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const isDark = state.theme === 'dark';

  if (!activeProfile) {
    return (
      <ProfileAuthView
        profileNames={getProfileNames()}
        onRegister={handleRegisterProfile}
        onLogin={handleLoginProfile}
      />
    );
  }

  return (
    <>
      <div className="kp-no-print min-h-screen bg-md-surface text-ink flex flex-col transition-colors duration-200">
        <TopAppBar
          activeTab={activeTab}
          desktopItems={DESKTOP_NAV_ITEMS}
          isDark={isDark}
          onSelectTab={setActiveTab}
          onCreateProject={() => {
            setActiveTab('projects');
            setCreateProjectSignal((s) => s + 1);
          }}
          onToggleTheme={handleToggleTheme}
        />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:py-7">
        {!state.pet.hasChosenStarter && (activeTab === 'home' || activeTab === 'counter') && (
          <div className="mb-5 rounded-2xl border border-hairline bg-surface p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Выберите первого спутника
              </h2>
              <p className="text-xs text-ink-muted">
                Котёнок, Сова или Дракончик будут расти вместе с вашими рядами — без наказаний и потерь.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {PET_CATALOG.filter((p) => p.starter).map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => handleSelectSpecies(pet.id)}
                  className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-xl border border-hairline bg-surface-alt hover:border-sage hover:bg-sage-soft transition-colors cursor-pointer"
                >
                  <PetPortrait
                    species={pet.id}
                    equippedAccessories={[]}
                    size="sm"
                    className="!w-10 !h-10 !rounded-lg"
                  />
                  <span className="text-sm font-medium text-ink whitespace-nowrap">{pet.name}</span>
                </button>
              ))}
              <PWAInstallButton compact />
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            state={state}
            activeProject={activeProject}
            onNavigate={setActiveTab}
            onQuickAddRow={() => handleChangeCounter('rows', 1)}
            onCreateProject={() => {
              setActiveTab('projects');
              setCreateProjectSignal((s) => s + 1);
            }}
            onClaimChallenge={handleClaimChallenge}
          />
        )}

        {activeTab === 'counter' && (
          <CounterView
            state={state}
            activeProject={activeProject}
            elapsedMs={elapsedMs}
            onChangeCounter={handleChangeCounter}
            onResetCounter={handleResetCounter}
            onUpdateLabels={handleUpdateLabels}
            onUpdateCycleRule={handleUpdateCycleRule}
            onAddReminder={handleAddReminder}
            onDeleteReminder={handleDeleteReminder}
            onSelectProject={(id) => setState((prev) => ({ ...prev, activeProjectId: id }))}
            onToggleTimer={handleToggleTimer}
            onStopTimer={handleStopTimer}
            onSetBreakInterval={handleSetBreakInterval}
            onTakeBreak={handleTakeBreak}
            onOpenPetTab={() => setActiveTab('pet')}
            onOpenPatternsTab={() => setActiveTab('patterns')}
            onCreateProjectClick={() => {
              setActiveTab('projects');
              setCreateProjectSignal((s) => s + 1);
            }}
            onSetProjectStatus={handleSetProjectStatus}
          />
        )}

        {activeTab === 'pet' && (
          <PetView
            state={state}
            onSelectSpecies={handleSelectSpecies}
            onRenamePet={(name) => setState((prev) => ({ ...prev, pet: { ...prev.pet, name } }))}
            onBuyOrEquipAccessory={handleBuyOrEquipAccessory}
            onBuyOrEquipCostume={handleBuyOrEquipCostume}
            onBuyOrSelectFrame={handleBuyOrSelectFrame}
            onBuySpecies={handleBuySpecies}
            onTakeBreak={handleTakeBreak}
            onUpdateRoom={handleUpdateRoom}
            onResetRoom={handleResetRoom}
            onFinishYarnGame={handleFinishYarnGame}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            state={state}
            activeProject={activeProject}
            openCreateModalSignal={createProjectSignal}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
            onSelectProjectAndCount={(id) => {
              setState((prev) => ({ ...prev, activeProjectId: id }));
              setActiveTab('counter');
            }}
            onSetProjectStatus={handleSetProjectStatus}
            onApplyYarnEstimate={handleApplyYarnEstimate}
            onSaveYarn={handleSaveYarn}
            onDeleteYarn={handleDeleteYarn}
            onAdjustYarnUsed={handleAdjustYarnUsed}
            onApplyYarnToProject={handleApplyYarnToProject}
            onPrintProject={(project) => triggerPrint({ kind: 'project', project })}
            onPrintStash={() => triggerPrint({ kind: 'stash' })}
            onNotify={showNotice}
          />
        )}

        {activeTab === 'patterns' && (
          <PatternsView
            state={state}
            activeProject={activeProject}
            onChangeCounter={handleChangeCounter}
            onAddPdfMeta={handleAddPdfMeta}
            onUpdatePdfMeta={handleUpdatePdfMeta}
            onDeletePdfMeta={handleDeletePdfMeta}
            onSaveCustomChart={handleSaveCustomChart}
            onDeleteCustomChart={handleDeleteCustomChart}
            onSelectPattern={(id) => setState((prev) => ({ ...prev, activePatternId: id }))}
            onNotify={showNotice}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            state={state}
            onClaimChallenge={handleClaimChallenge}
            onExportJson={() => {
              exportStateAsJson(state);
              showNotice('JSON-копия сохранена');
            }}
            onImportJson={handleImportJson}
            onToggleHaptics={() =>
              setState((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }))
            }
            onToggleTheme={handleToggleTheme}
            onRequestNotifications={handleRequestNotifications}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            profileName={activeProfile.name}
            onLogoutProfile={handleLogoutProfile}
            onToggleTheme={handleToggleTheme}
            onToggleHaptics={() =>
              setState((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }))
            }
            onRequestNotifications={handleRequestNotifications}
            onSetBreakInterval={handleSetBreakInterval}
            onExportJson={() => {
              exportStateAsJson(state);
              showNotice('JSON-копия сохранена');
            }}
            onImportJson={handleImportJson}
            onResetAllData={handleResetAllData}
            onOpenAbout={() => setActiveTab('about')}
          />
        )}

        {activeTab === 'about' && (
          <AboutView state={state} onNavigate={setActiveTab} />
        )}
      </main>

      <BottomNavBar
        activeTab={activeTab}
        items={BOTTOM_NAV_ITEMS}
        onSelectTab={setActiveTab}
      />

      {showBreakModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-hairline bg-surface p-6 text-center shadow-xl">
            <div className="mx-auto w-12 h-12 rounded-full bg-amber-soft flex items-center justify-center text-amber">
              <Coffee className="w-6 h-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-ink">Время разминки</h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Встань и разомнись на 5 минут, твой питомец тоже потягивается.
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Пропущено подряд: {state.timer.skippedBreaksStreak} из 3
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleTakeBreak}
                className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover cursor-pointer"
              >
                Размяться 5 минут
              </button>
              <button
                type="button"
                onClick={handleSkipBreak}
                className="w-full min-h-[42px] rounded-xl border border-hairline text-xs font-medium text-ink-muted hover:bg-surface-muted cursor-pointer"
              >
                Пропустить на этот раз
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-24 lg:bottom-6 right-4 z-50 max-w-xs rounded-2xl bg-ink text-canvas px-4 py-3 text-xs sm:text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
      </div>
      <PrintSheet target={printTarget} state={state} />
    </>
  );
}
