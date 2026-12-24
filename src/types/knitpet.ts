/** Идентификаторы основных экранов приложения KnitPet. */
export type TabId =
  | 'home'
  | 'counter'
  | 'pet'
  | 'projects'
  | 'patterns'
  | 'stats'
  | 'settings'
  | 'about';

export type PetSpecies = 'kitten' | 'owl' | 'dragon' | 'bunny' | 'hippo' | 'mouse' | 'ninja_cat';

export type PetAccessory = 'beanie' | 'scarf' | 'glasses' | 'bow' | 'flower_crown';

export type PetCostume =
  | 'none'
  | 'knit_sweater'
  | 'wizard'
  | 'explorer'
  | 'kimono'
  | 'royal'
  | 'raincoat';

export type FurnitureKind =
  | 'armchair'
  | 'sofa'
  | 'yarn_basket'
  | 'bookshelf'
  | 'floor_lamp'
  | 'plant'
  | 'rug'
  | 'coffee_table'
  | 'cat_tree'
  | 'window'
  | 'wall_art'
  | 'bed';

export type RoomWallPreset = 'cream' | 'sage' | 'peach' | 'lavender' | 'evening';
export type RoomFloorPreset = 'oak' | 'birch' | 'wool' | 'terracotta';
export type RoomLighting = 'day' | 'evening';

export interface RoomFurnitureItem {
  id: string;
  kind: FurnitureKind;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number; // 0.6..1.6
  flipX: boolean;
  color: string;
  zIndex: number;
}

export interface RoomState {
  wallPreset: RoomWallPreset;
  floorPreset: RoomFloorPreset;
  lighting: RoomLighting;
  items: RoomFurnitureItem[];
  petX: number; // percentage 0..100
  petY: number; // percentage 0..100
}

export type WallFrame = 'classic' | 'botanical' | 'amber' | 'linen';

export type ProjectType =
  | 'sweater'
  | 'socks'
  | 'scarf'
  | 'hat'
  | 'blanket'
  | 'shawl'
  | 'gloves'
  | 'cardigan';

export type ProjectStatus = 'active' | 'paused' | 'done';

export type YarnWeight = 'lace' | 'fingering' | 'dk' | 'worsted' | 'bulky' | 'super_bulky';

export type GarmentSize = 'child' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';

export type CounterKind = 'rows' | 'sections' | 'repeats';

export interface RowReminder {
  id: string;
  targetRow: number;
  message: string;
  triggered: boolean;
}

export interface PieceStory {
  recipient?: string;
  occasion?: string;
  soundtrack?: string;
  memory?: string;
}

export interface LinkedCycleRule {
  enabled: boolean;
  rowsPerRepeat: number; // e.g., 8 rows => +1 repeat
  repeatsPerSection: number; // 0 = disabled, e.g., 4 repeats => +1 section
}

export type StitchSymbol = 'none' | 'empty' | 'selvedge' | 'knit' | 'purl' | 'yo' | 'k2tog' | 'ssk' | 'cable';

export interface ChartCell {
  color: string;
  symbol: StitchSymbol;
}

export interface CustomChart {
  id: string;
  projectId: string | null;
  name: string;
  width: number;
  height: number;
  cells: ChartCell[]; // flat length width * height, row 0 = top row
  updatedAt: number;
}

export type ThemeMode = 'light' | 'dark';

export interface YarnStashItem {
  id: string;
  brand: string;
  colorName: string;
  colorHex: string;
  composition: string;
  weight: YarnWeight;
  dyeLot: string;
  skeinsTotal: number;
  skeinsUsed: number;
  gramsPerSkein: number;
  metersPerSkein: number;
  location: string;
  notes: string;
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  startDate: string; // YYYY-MM-DD
  finishedDate?: string;
  targetRows: number;
  needleSize: number; // mm
  yarnBrand: string;
  yarnColor: string;
  stashItemId?: string;
  plannedSkeins?: number;
  deductedSkeins?: number;
  yarnDeducted?: boolean;
  estimatedGrams?: number;
  estimatedMeters?: number;
  actualGrams?: number;
  actualMeters?: number;
  notes: string; // Light markdown supported
  rows: number;
  sections: number;
  repeats: number;
  sectionLabel: string;
  repeatLabel: string;
  cycleRule?: LinkedCycleRule;
  story?: PieceStory;
  reminders: RowReminder[];
  photoIds: string[]; // Stored in IndexedDB
  coverPhotoId?: string;
  startPetLevel: number;
  endPetLevel?: number;
  wallFrameId?: WallFrame;
  pdfIds: string[]; // Stored in IndexedDB
  createdAt: number;
}

export interface PdfMeta {
  id: string;
  projectId: string;
  name: string;
  mimeType: string; // 'application/pdf' | 'image/*'
  pageCount: number;
  highlightY: number; // percentage 0..100
  highlightHeight: number; // percentage 2..15
  autoAdvance: boolean;
  addedAt: number;
}

export interface SessionLog {
  id: string;
  projectId: string;
  projectName: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  rowsAdded: number;
  yarnCoinsEarned: number;
  note: string;
}

export interface TimerState {
  isRunning: boolean;
  startedAt: number | null; // epoch ms when current run started
  accumulatedMs: number; // elapsed ms before current run
  projectId: string | null;
  sessionRowsStart: number;
  breakIntervalMin: 30 | 45 | 60;
  nextBreakAtMs: number; // elapsed session ms threshold
  skippedBreaksStreak: number;
  turtleMode: boolean; // playful joke state after 3 skipped breaks
}

export interface PetState {
  species: PetSpecies;
  name: string;
  hasChosenStarter: boolean;
  unlockedSpecies: PetSpecies[];
  unlockedAccessories: PetAccessory[];
  equippedAccessories: PetAccessory[];
  unlockedCostumes: PetCostume[];
  equippedCostume: PetCostume;
  unlockedFrames: WallFrame[];
  activeFrame: WallFrame;
  lastKnitAt: number; // epoch ms
}

export interface DailyChallengeRecord {
  date: string; // YYYY-MM-DD
  challengeId: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  completed: boolean;
  claimed: boolean;
  kind: 'rows' | 'minutes' | 'note' | 'reminder' | 'break' | 'section' | 'photo';
}

export interface YarnGameState {
  date: string; // YYYY-MM-DD
  bonusCoinsToday: number;
  bestScore: number;
}

export interface AppState {
  version: number;
  activeProjectId: string | null;
  projects: Project[];
  sessions: SessionLog[];
  pet: PetState;
  room: RoomState;
  yarnGame: YarnGameState;
  yarnCoins: number;
  totalRowsAllTime: number;
  totalSecondsAllTime: number;
  dailyRowsMap: Record<string, number>; // YYYY-MM-DD -> rows
  dailyMinutesMap: Record<string, number>; // YYYY-MM-DD -> minutes
  rowsAwardedCoinRemainder: number; // track 100 rows = +5 coins
  secondsAwardedCoinRemainder: number; // track 600 sec = +1 coin
  timer: TimerState;
  dailyChallenge: DailyChallengeRecord;
  pdfMetas: PdfMeta[];
  customCharts: CustomChart[];
  yarnStash: YarnStashItem[];
  activePatternId: string | null;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  theme: ThemeMode;
}
