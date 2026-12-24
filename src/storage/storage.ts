import { DAILY_CHALLENGE_POOL, getPetLevelInfo } from '../data/catalog';
import {
  AppState,
  ChartCell,
  CustomChart,
  DailyChallengeRecord,
  RoomState,
  YarnStashItem,
} from '../types/knitpet';

export const STORAGE_KEY = 'knitpet_state_v1';

export function getProfileStateKey(profileId: string): string {
  return `knitpet_state_profile_v1:${profileId}`;
}

export function loadProfileState(profileId: string): AppState {
  try {
    const raw = localStorage.getItem(getProfileStateKey(profileId));
    if (!raw) return createResetState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects)) return createResetState();
    return { ...createResetState(), ...parsed };
  } catch {
    return createResetState();
  }
}

export function saveProfileState(profileId: string, state: AppState): void {
  try {
    localStorage.setItem(getProfileStateKey(profileId), JSON.stringify(state));
  } catch {
    // Storage quota exceeded — ignore gracefully
  }
}

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysSince(epochMs: number): number {
  const diff = Date.now() - epochMs;
  return Math.max(0, diff / (1000 * 60 * 60 * 24));
}

export function isPetDrowsy(lastKnitAt: number): boolean {
  return getDaysSince(lastKnitAt) > 3;
}

export function createDefaultRoomState(): RoomState {
  return {
    wallPreset: 'cream',
    floorPreset: 'oak',
    lighting: 'day',
    petX: 48,
    petY: 73,
    items: [
      { id: 'furn-win-1', kind: 'window', x: 50, y: 29, scale: 1.15, flipX: false, color: '#FFFFFF', zIndex: 1 },
      { id: 'furn-art-1', kind: 'wall_art', x: 19, y: 31, scale: 0.95, flipX: false, color: '#2D6A56', zIndex: 2 },
      { id: 'furn-rug-1', kind: 'rug', x: 50, y: 81, scale: 1.35, flipX: false, color: '#BFD4C8', zIndex: 3 },
      { id: 'furn-shelf-1', kind: 'bookshelf', x: 84, y: 45, scale: 1.0, flipX: false, color: '#A67C58', zIndex: 4 },
      { id: 'furn-lamp-1', kind: 'floor_lamp', x: 14, y: 58, scale: 1.08, flipX: false, color: '#E8CFA2', zIndex: 5 },
      { id: 'furn-chair-1', kind: 'armchair', x: 30, y: 69, scale: 1.04, flipX: false, color: '#7EA894', zIndex: 6 },
      { id: 'furn-table-1', kind: 'coffee_table', x: 70, y: 72, scale: 0.92, flipX: false, color: '#B58963', zIndex: 7 },
      { id: 'furn-basket-1', kind: 'yarn_basket', x: 64, y: 83, scale: 0.88, flipX: false, color: '#C79A66', zIndex: 8 },
      { id: 'furn-plant-1', kind: 'plant', x: 89, y: 76, scale: 1.02, flipX: false, color: '#5C9172', zIndex: 9 },
    ],
  };
}

export function createSampleYarnStash(): YarnStashItem[] {
  const now = Date.now();
  return [
    {
      id: 'yarn-1',
      brand: 'Drops Merino Extra Fine',
      colorName: 'Шалфейный (43)',
      colorHex: '#6F9986',
      composition: '100% мериносовая шерсть',
      weight: 'dk',
      dyeLot: '4821',
      skeinsTotal: 8,
      skeinsUsed: 2,
      gramsPerSkein: 50,
      metersPerSkein: 105,
      location: 'Верхняя полка комода',
      notes: 'Мягкая, хорошо держит косы и резинку.',
      createdAt: now - 86400000 * 10,
    },
    {
      id: 'yarn-2',
      brand: 'Alize Superwash Artisan',
      colorName: 'Тёплый янтарь (56)',
      colorHex: '#D3984B',
      composition: '75% шерсть, 25% полиамид',
      weight: 'fingering',
      dyeLot: '1093',
      skeinsTotal: 3,
      skeinsUsed: 1,
      gramsPerSkein: 100,
      metersPerSkein: 420,
      location: 'Корзина у кресла',
      notes: 'Идеально для уютных зимних носков.',
      createdAt: now - 86400000 * 5,
    },
    {
      id: 'yarn-3',
      brand: 'Lana Grossa Cool Wool',
      colorName: 'Пыльная роза (118)',
      colorHex: '#D48C9E',
      composition: '100% шерсть мерино',
      weight: 'dk',
      dyeLot: '774',
      skeinsTotal: 5,
      skeinsUsed: 0,
      gramsPerSkein: 50,
      metersPerSkein: 160,
      location: 'Коробка в шкафу',
      notes: 'Оставлена на шаль или весеннюю шапку.',
      createdAt: now - 86400000 * 2,
    },
  ];
}

export function calculateStreak(
  dailyRowsMap: Record<string, number>,
  dailyMinutesMap: Record<string, number>
): number {
  let streak = 0;
  const cursor = new Date();
  const todayKey = formatDateKey(cursor);
  const todayActive = (dailyRowsMap[todayKey] ?? 0) > 0 || (dailyMinutesMap[todayKey] ?? 0) > 0;
  if (!todayActive) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 366; i++) {
    const key = formatDateKey(cursor);
    const active = (dailyRowsMap[key] ?? 0) > 0 || (dailyMinutesMap[key] ?? 0) > 0;
    if (active) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function pickDailyChallenge(dateKey: string): DailyChallengeRecord {
  const hash = dateKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const item = DAILY_CHALLENGE_POOL[hash % DAILY_CHALLENGE_POOL.length];
  return {
    date: dateKey,
    challengeId: item.id,
    title: item.title,
    description: item.description,
    target: item.target,
    progress: 0,
    rewardCoins: item.rewardCoins,
    completed: false,
    claimed: false,
    kind: item.kind,
  };
}

export function createSampleCustomChart(projectId: string | null): CustomChart {
  const width = 12;
  const height = 12;
  const bg = '#F7F6F3';
  const sage = '#2D6A56';
  const amber = '#B87A2D';
  const cells: ChartCell[] = [];

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const cx = Math.abs(c - 5.5);
      const cy = Math.abs(r - 5.5);
      const dist = cx + cy;
      let color = bg;
      let symbol: ChartCell['symbol'] = 'none';
      if (Math.abs(dist - 4.5) < 0.7 || Math.abs(dist - 1.5) < 0.7) {
        color = sage;
        symbol = 'knit';
      } else if (dist < 0.8 || (r === 0 && (c === 0 || c === 11)) || (r === 11 && (c === 0 || c === 11))) {
        color = amber;
        symbol = 'purl';
      }
      cells.push({ color, symbol });
    }
  }

  return {
    id: 'chart-sample-diamond',
    projectId,
    name: 'Жаккардовый ромб',
    width,
    height,
    cells,
    updatedAt: Date.now(),
  };
}

export function createInitialState(): AppState {
  const today = new Date();
  const todayKey = formatDateKey(today);
  const d1 = new Date(today);
  d1.setDate(today.getDate() - 1);
  const d2 = new Date(today);
  d2.setDate(today.getDate() - 2);
  const d3 = new Date(today);
  d3.setDate(today.getDate() - 4);
  const d5 = new Date(today);
  d5.setDate(today.getDate() - 6);
  const d8 = new Date(today);
  d8.setDate(today.getDate() - 10);

  const starterRows = 92;
  const starterProjectId = 'proj-starter-sweater';
  const finishedProjectId = 'proj-starter-scarf';

  const dailyRowsMap: Record<string, number> = {
    [formatDateKey(d8)]: 18,
    [formatDateKey(d5)]: 26,
    [formatDateKey(d3)]: 14,
    [formatDateKey(d2)]: 16,
    [formatDateKey(d1)]: 18,
  };
  const dailyMinutesMap: Record<string, number> = {
    [formatDateKey(d8)]: 32,
    [formatDateKey(d5)]: 48,
    [formatDateKey(d3)]: 25,
    [formatDateKey(d2)]: 30,
    [formatDateKey(d1)]: 35,
  };

  const levelInfo = getPetLevelInfo(starterRows);

  return {
    version: 2,
    activeProjectId: starterProjectId,
    projects: [
      {
        id: starterProjectId,
        name: 'Свитер с косами «Северный лес»',
        type: 'sweater',
        status: 'active',
        startDate: formatDateKey(d8),
        targetRows: 120,
        needleSize: 4.0,
        yarnBrand: 'Drops Merino Extra Fine',
        yarnColor: 'Шалфейный (43)',
        stashItemId: 'yarn-1',
        plannedSkeins: 6,
        estimatedGrams: 550,
        estimatedMeters: 1150,
        actualGrams: 180,
        actualMeters: 378,
        notes:
          '**Плотность:** 21 п. × 28 р. = 10 см\n- Резинка 2×2: 14 рядов\n- На 48-м ряду проверить длину до пройм\n- *Нить мягкая, не затягивать перекрещения*',
        rows: 34,
        sections: 3,
        repeats: 5,
        sectionLabel: 'Секция косы',
        repeatLabel: 'Повтор раппорта',
        cycleRule: {
          enabled: true,
          rowsPerRepeat: 8,
          repeatsPerSection: 0,
        },
        story: {
          recipient: 'Для себя',
          occasion: 'Зимние прогулки',
          soundtrack: 'Скандинавский фолк',
          memory: '',
        },
        reminders: [
          {
            id: 'rem-40',
            targetRow: 40,
            message: 'Ряд 40 — подготовить маркеры для проймы',
            triggered: false,
          },
          {
            id: 'rem-47',
            targetRow: 47,
            message: 'Ряд 47 — начать убавки на горловину',
            triggered: false,
          },
        ],
        photoIds: [],
        startPetLevel: 2,
        wallFrameId: 'classic',
        pdfIds: [],
        createdAt: d8.getTime(),
      },
      {
        id: finishedProjectId,
        name: 'Шарф платочной вязкой',
        type: 'scarf',
        status: 'done',
        startDate: formatDateKey(d8),
        finishedDate: formatDateKey(d2),
        targetRows: 58,
        needleSize: 4.5,
        yarnBrand: 'Alize Lana Gold',
        yarnColor: 'Овсянка (152)',
        estimatedGrams: 220,
        estimatedMeters: 520,
        actualGrams: 200,
        actualMeters: 480,
        notes: 'Лёгкий базовый шарф в подарок. Кромку вязала аккуратным шнуром.',
        rows: 58,
        sections: 2,
        repeats: 8,
        sectionLabel: 'Полоса',
        repeatLabel: 'Повтор',
        story: {
          recipient: 'Для мамы',
          occasion: 'К первому снегу',
          soundtrack: 'Уютный джаз и шум дождя',
          memory: 'Связался на одном дыхании с горячим травяным чаем.',
        },
        reminders: [],
        photoIds: [],
        startPetLevel: 1,
        endPetLevel: levelInfo.level,
        wallFrameId: 'botanical',
        pdfIds: [],
        createdAt: d8.getTime() - 86400000 * 4,
      },
    ],
    sessions: [
      {
        id: 'sess-1',
        projectId: starterProjectId,
        projectName: 'Свитер с косами «Северный лес»',
        startedAt: d1.getTime() - 35 * 60 * 1000,
        endedAt: d1.getTime(),
        durationMs: 35 * 60 * 1000,
        rowsAdded: 18,
        yarnCoinsEarned: 3,
        note: 'Связала центральную косу',
      },
      {
        id: 'sess-2',
        projectId: finishedProjectId,
        projectName: 'Шарф платочной вязкой',
        startedAt: d2.getTime() - 30 * 60 * 1000,
        endedAt: d2.getTime(),
        durationMs: 30 * 60 * 1000,
        rowsAdded: 16,
        yarnCoinsEarned: 3,
        note: 'Закрыла петли и заправила кончики',
      },
      {
        id: 'sess-3',
        projectId: finishedProjectId,
        projectName: 'Шарф платочной вязкой',
        startedAt: d5.getTime() - 48 * 60 * 1000,
        endedAt: d5.getTime(),
        durationMs: 48 * 60 * 1000,
        rowsAdded: 24,
        yarnCoinsEarned: 4,
        note: 'Спокойный вечер под фильм',
      },
    ],
    pet: {
      species: 'kitten',
      name: 'Тёплая Лапка',
      hasChosenStarter: false,
      unlockedSpecies: ['kitten', 'owl', 'dragon', 'ninja_cat'],
      unlockedAccessories: ['bow'],
      equippedAccessories: [],
      unlockedCostumes: ['none', 'knit_sweater', 'raincoat'],
      equippedCostume: 'none',
      unlockedFrames: ['classic', 'botanical'],
      activeFrame: 'botanical',
      lastKnitAt: d1.getTime(),
    },
    room: createDefaultRoomState(),
    yarnGame: {
      date: todayKey,
      bonusCoinsToday: 0,
      bestScore: 0,
    },
    yarnCoins: 18,
    totalRowsAllTime: starterRows,
    totalSecondsAllTime: 170 * 60,
    dailyRowsMap,
    dailyMinutesMap,
    rowsAwardedCoinRemainder: 92,
    secondsAwardedCoinRemainder: 0,
    timer: {
      isRunning: false,
      startedAt: null,
      accumulatedMs: 0,
      projectId: starterProjectId,
      sessionRowsStart: 34,
      breakIntervalMin: 45,
      nextBreakAtMs: 45 * 60 * 1000,
      skippedBreaksStreak: 0,
      turtleMode: false,
    },
    dailyChallenge: pickDailyChallenge(todayKey),
    pdfMetas: [],
    customCharts: [createSampleCustomChart(starterProjectId)],
    yarnStash: createSampleYarnStash(),
    activePatternId: null,
    hapticsEnabled: true,
    notificationsEnabled: false,
    theme: 'light',
  };
}

export function createResetState(): AppState {
  const today = formatDateKey();
  return {
    version: 2,
    activeProjectId: null,
    projects: [],
    sessions: [],
    pet: {
      species: 'kitten',
      name: 'Тёплая Лапка',
      hasChosenStarter: false,
      unlockedSpecies: ['kitten'],
      unlockedAccessories: [],
      equippedAccessories: [],
      unlockedCostumes: ['none'],
      equippedCostume: 'none',
      unlockedFrames: ['classic'],
      activeFrame: 'classic',
      lastKnitAt: 0,
    },
    room: createDefaultRoomState(),
    yarnGame: {
      date: today,
      bonusCoinsToday: 0,
      bestScore: 0,
    },
    yarnCoins: 0,
    totalRowsAllTime: 0,
    totalSecondsAllTime: 0,
    dailyRowsMap: {},
    dailyMinutesMap: {},
    rowsAwardedCoinRemainder: 0,
    secondsAwardedCoinRemainder: 0,
    timer: {
      isRunning: false,
      startedAt: null,
      accumulatedMs: 0,
      projectId: null,
      sessionRowsStart: 0,
      breakIntervalMin: 45,
      nextBreakAtMs: 45 * 60 * 1000,
      skippedBreaksStreak: 0,
      turtleMode: false,
    },
    dailyChallenge: pickDailyChallenge(today),
    pdfMetas: [],
    customCharts: [],
    yarnStash: [],
    activePatternId: null,
    hapticsEnabled: true,
    notificationsEnabled: false,
    theme: 'light',
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects)) {
      return createInitialState();
    }
    const fallback = createInitialState();
    const todayKey = formatDateKey();
    const dailyChallenge =
      parsed.dailyChallenge && parsed.dailyChallenge.date === todayKey
        ? parsed.dailyChallenge
        : pickDailyChallenge(todayKey);

    const mergedPet = { ...fallback.pet, ...(parsed.pet ?? {}) };
    const unlockedSet = new Set(mergedPet.unlockedSpecies);
    unlockedSet.add('ninja_cat');
    const unlockedAccSet = new Set(mergedPet.unlockedAccessories ?? []);
    unlockedAccSet.add('bow');
    const unlockedCostumesSet = new Set(mergedPet.unlockedCostumes ?? []);
    unlockedCostumesSet.add('none');
    unlockedCostumesSet.add('knit_sweater');
    unlockedCostumesSet.add('raincoat');

    const room: RoomState =
      parsed.room && Array.isArray(parsed.room.items)
        ? { ...createDefaultRoomState(), ...parsed.room }
        : createDefaultRoomState();

    const yarnGame =
      parsed.yarnGame && typeof parsed.yarnGame.bestScore === 'number'
        ? {
            date: todayKey,
            bonusCoinsToday:
              parsed.yarnGame.date === todayKey
                ? Math.max(0, parsed.yarnGame.bonusCoinsToday || 0)
                : 0,
            bestScore: Math.max(0, parsed.yarnGame.bestScore || 0),
          }
        : { date: todayKey, bonusCoinsToday: 0, bestScore: 0 };

    return {
      ...fallback,
      ...parsed,
      pet: {
        ...mergedPet,
        unlockedSpecies: Array.from(unlockedSet),
        unlockedAccessories: Array.from(unlockedAccSet),
        unlockedCostumes: Array.from(unlockedCostumesSet),
        equippedCostume: mergedPet.equippedCostume ?? 'none',
      },
      room,
      yarnGame,
      timer: { ...fallback.timer, ...(parsed.timer ?? {}) },
      customCharts:
        Array.isArray(parsed.customCharts) && parsed.customCharts.length > 0
          ? parsed.customCharts
          : fallback.customCharts,
      yarnStash: Array.isArray(parsed.yarnStash)
        ? parsed.yarnStash
        : fallback.yarnStash,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      dailyChallenge,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded — ignore gracefully; media lives in IndexedDB
  }
}

export function exportStateAsJson(state: AppState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yarnmate-backup-${formatDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedJson(text: string): AppState | null {
  try {
    const parsed = JSON.parse(text) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects) || !parsed.pet) {
      return null;
    }
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      pet: { ...fallback.pet, ...parsed.pet },
      timer: { ...fallback.timer, ...(parsed.timer ?? {}), isRunning: false, startedAt: null },
      customCharts: Array.isArray(parsed.customCharts) ? parsed.customCharts : fallback.customCharts,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      dailyChallenge:
        parsed.dailyChallenge?.date === formatDateKey()
          ? parsed.dailyChallenge
          : pickDailyChallenge(formatDateKey()),
    };
  } catch {
    return null;
  }
}
