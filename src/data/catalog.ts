import {
  FurnitureKind,
  GarmentSize,
  PetAccessory,
  PetCostume,
  PetSpecies,
  ProjectType,
  RoomFloorPreset,
  RoomWallPreset,
  WallFrame,
  YarnWeight,
} from '../types/knitpet';

const petImage = (fileName: string) =>
  `${import.meta.env.BASE_URL}src/assets/images/${fileName}`;

export interface PetCatalogItem {
  id: PetSpecies;
  name: string;
  description: string;
  starter: boolean;
  cost: number;
  image: string;
  accentHex: string;
}

export const PET_CATALOG: PetCatalogItem[] = [
  {
    id: 'kitten',
    name: 'Котёнок',
    description: 'Классический уютный компаньон — любит ровную лицевую гладь и тёплые клубки.',
    starter: true,
    cost: 0,
    image: petImage('mochi_kitten_1798108969014.jpg'),
    accentHex: '#C57B4A',
  },
  {
    id: 'owl',
    name: 'Сова',
    description: 'Внимательный хранитель схем — идеально подходит для вечернего вязания.',
    starter: true,
    cost: 0,
    image: petImage('chibi_owl_1798109313811.jpg'),
    accentHex: '#B87A2D',
  },
  {
    id: 'dragon',
    name: 'Дракончик',
    description: 'Терпеливый мечтатель — с удовольствием вяжет длинные шарфы и сложные косы.',
    starter: true,
    cost: 0,
    image: petImage('chibi_dragon_1798109314060.jpg'),
    accentHex: '#2D6A56',
  },
  {
    id: 'bunny',
    name: 'Кролик',
    description: 'Мягкий и неспешный — обожает мохер, пледы и пушистые шапки.',
    starter: false,
    cost: 25,
    image: petImage('chibi_bunny_1798109315514.jpg'),
    accentHex: '#8C7A6B',
  },
  {
    id: 'hippo',
    name: 'Бегемот',
    description: 'Добродушный уютный толстячок — обожает крупную вязку и объёмные свитера.',
    starter: false,
    cost: 40,
    image: petImage('chibi_hippo_1798109316781.jpg'),
    accentHex: '#6E7FBF',
  },
  {
    id: 'mouse',
    name: 'Мышонок',
    description: 'Мастер мелких петель — помогает с носками, варежками и тонкими узорами.',
    starter: false,
    cost: 60,
    image: petImage('chibi_mouse_1798109316109.jpg'),
    accentHex: '#7D634C',
  },
  {
    id: 'ninja_cat',
    name: 'Кот-ниндзя',
    description: 'Решительный мастер спиц — ловит каждую убежавшую петлю быстрее тени.',
    starter: false,
    cost: 0,
    image: petImage('ninja_cat_1798109103951.jpg'),
    accentHex: '#2C4D75',
  },
];

export const PET_LEVELS = [
  { level: 1, title: 'Яйцо', minRows: 0, stage: 'egg' },
  { level: 2, title: 'Детёныш', minRows: 25, stage: 'baby' },
  { level: 3, title: 'Детёныш II', minRows: 80, stage: 'baby' },
  { level: 4, title: 'Подмастерье', minRows: 180, stage: 'apprentice' },
  { level: 5, title: 'Подмастерье II', minRows: 340, stage: 'apprentice' },
  { level: 6, title: 'Опытный', minRows: 560, stage: 'experienced' },
  { level: 7, title: 'Опытный II', minRows: 850, stage: 'experienced' },
  { level: 8, title: 'Мастер', minRows: 1200, stage: 'master' },
  { level: 9, title: 'Мастер II', minRows: 1700, stage: 'master' },
  { level: 10, title: 'Легенда', minRows: 2400, stage: 'legend' },
] as const;

export function getPetLevelInfo(totalRows: number) {
  let currentIndex = 0;
  for (let i = 0; i < PET_LEVELS.length; i++) {
    if (totalRows >= PET_LEVELS[i].minRows) {
      currentIndex = i;
    }
  }
  const current = PET_LEVELS[currentIndex];
  const next = PET_LEVELS[currentIndex + 1] ?? null;
  const rowsInLevel = totalRows - current.minRows;
  const rowsNeededForNext = next ? next.minRows - current.minRows : 0;
  const progress = next
    ? Math.min(100, Math.max(0, (rowsInLevel / rowsNeededForNext) * 100))
    : 100;

  return {
    level: current.level,
    title: current.title,
    stage: current.stage,
    minRows: current.minRows,
    nextMinRows: next?.minRows ?? null,
    nextTitle: next?.title ?? null,
    rowsRemaining: next ? Math.max(0, next.minRows - totalRows) : 0,
    progress,
    isMax: !next,
  };
}

export interface AccessoryItem {
  id: PetAccessory;
  name: string;
  description: string;
  cost: number;
}

export const ACCESSORY_CATALOG: AccessoryItem[] = [
  {
    id: 'beanie',
    name: 'Вязаная шапка',
    description: 'Тёплая шапочка из зелёной шерсти с помпоном',
    cost: 12,
  },
  {
    id: 'scarf',
    name: 'Уютный шарфик',
    description: 'Полосатый янтарно-кремовый шарф ручной вязки',
    cost: 15,
  },
  {
    id: 'glasses',
    name: 'Очки мастера',
    description: 'Круглая тонкая оправа для чтения сложных схем',
    cost: 18,
  },
  {
    id: 'bow',
    name: 'Бантик',
    description: 'Милый пастельный бантик для праздничного образа',
    cost: 0,
  },
  {
    id: 'flower_crown',
    name: 'Веночек из ромашек',
    description: 'Лёгкий весенний венок с листочками и цветами',
    cost: 14,
  },
];

export interface CostumeItem {
  id: PetCostume;
  name: string;
  description: string;
  cost: number;
  swatchHex: string;
}

export const COSTUME_CATALOG: CostumeItem[] = [
  {
    id: 'none',
    name: 'Без костюма',
    description: 'Естественный уютный образ питомца',
    cost: 0,
    swatchHex: '#E3E0D8',
  },
  {
    id: 'knit_sweater',
    name: 'Уютный свитер',
    description: 'Мягкий свитерок крупной вязки с пуговками',
    cost: 0,
    swatchHex: '#48947A',
  },
  {
    id: 'raincoat',
    name: 'Солнечный дождевик',
    description: 'Тёплый жёлтый дождевик для дождливых вечеров',
    cost: 0,
    swatchHex: '#E5B24C',
  },
  {
    id: 'kimono',
    name: 'Кимоно сакуры',
    description: 'Пастельное кимоно с поясом-оби и цветком',
    cost: 16,
    swatchHex: '#E89EB0',
  },
  {
    id: 'explorer',
    name: 'Искатель приключений',
    description: 'Панамка путешественника и походный воротник',
    cost: 18,
    swatchHex: '#8FA37E',
  },
  {
    id: 'wizard',
    name: 'Юный волшебник',
    description: 'Звёздная шляпа и накидка с золотой тесьмой',
    cost: 22,
    swatchHex: '#485696',
  },
  {
    id: 'royal',
    name: 'Королевский наряд',
    description: 'Бархатная мантия с мехом и золотая корона',
    cost: 26,
    swatchHex: '#A63A50',
  },
];

export interface FurnitureCatalogItem {
  kind: FurnitureKind;
  name: string;
  category: 'furniture' | 'decor' | 'wall';
  defaultColor: string;
  defaultScale: number;
  colors: string[];
}

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  {
    kind: 'armchair',
    name: 'Кресло',
    category: 'furniture',
    defaultColor: '#7EA894',
    defaultScale: 1.0,
    colors: ['#7EA894', '#D89A72', '#B5A8CF', '#E3B86A', '#8DA2B5'],
  },
  {
    kind: 'sofa',
    name: 'Диванчик',
    category: 'furniture',
    defaultColor: '#D8A28C',
    defaultScale: 1.15,
    colors: ['#D8A28C', '#7EA894', '#8DA2B5', '#C7B8DC', '#C9B290'],
  },
  {
    kind: 'bed',
    name: 'Лежанка',
    category: 'furniture',
    defaultColor: '#E8B8A2',
    defaultScale: 1.0,
    colors: ['#E8B8A2', '#A8C4B4', '#C9C0E0', '#E8CF96', '#B8CBD9'],
  },
  {
    kind: 'cat_tree',
    name: 'Домик-башня',
    category: 'furniture',
    defaultColor: '#CBB89D',
    defaultScale: 1.05,
    colors: ['#CBB89D', '#B6C9BC', '#D9B8B8', '#B8C4D4'],
  },
  {
    kind: 'coffee_table',
    name: 'Столик с чаем',
    category: 'furniture',
    defaultColor: '#B58963',
    defaultScale: 0.95,
    colors: ['#B58963', '#8C6242', '#D4B996', '#7A8C84'],
  },
  {
    kind: 'bookshelf',
    name: 'Книжный стеллаж',
    category: 'furniture',
    defaultColor: '#A67C58',
    defaultScale: 1.05,
    colors: ['#A67C58', '#7C5A3E', '#CEB69A', '#6D857A'],
  },
  {
    kind: 'yarn_basket',
    name: 'Корзина с пряжей',
    category: 'decor',
    defaultColor: '#C79A66',
    defaultScale: 0.92,
    colors: ['#C79A66', '#9E7348', '#D9C3A3', '#8F9B94'],
  },
  {
    kind: 'plant',
    name: 'Растение',
    category: 'decor',
    defaultColor: '#5C9172',
    defaultScale: 1.0,
    colors: ['#5C9172', '#4B7D63', '#7CA672', '#6B8E8A'],
  },
  {
    kind: 'floor_lamp',
    name: 'Торшер',
    category: 'decor',
    defaultColor: '#E8CFA2',
    defaultScale: 1.05,
    colors: ['#E8CFA2', '#E5B8B0', '#B6CFC2', '#C5C0DE'],
  },
  {
    kind: 'rug',
    name: 'Круглый коврик',
    category: 'decor',
    defaultColor: '#DFC7AE',
    defaultScale: 1.25,
    colors: ['#DFC7AE', '#BFD4C8', '#E8C5C5', '#C8C6DE', '#E5D7A8'],
  },
  {
    kind: 'window',
    name: 'Окно',
    category: 'wall',
    defaultColor: '#FFFFFF',
    defaultScale: 1.1,
    colors: ['#FFFFFF', '#E6DCCD', '#DCE6E0', '#E8D8D8'],
  },
  {
    kind: 'wall_art',
    name: 'Картина',
    category: 'wall',
    defaultColor: '#8B6B4E',
    defaultScale: 0.95,
    colors: ['#8B6B4E', '#2D6A56', '#C9907A', '#5C6C8A'],
  },
];

export const ROOM_WALL_PRESETS: Record<RoomWallPreset, { label: string; css: string; trim: string; swatch: string }> = {
  cream: { label: 'Крем', css: 'from-[#FAF6EE] to-[#EFE8DA]', trim: '#DED5C4', swatch: '#F3ECDF' },
  sage: { label: 'Шалфей', css: 'from-[#E8F0EB] to-[#D8E5DD]', trim: '#C3D3C8', swatch: '#DDE9E1' },
  peach: { label: 'Персик', css: 'from-[#FBF0EA] to-[#F1DFD4]', trim: '#E0C9BC', swatch: '#F5E5DC' },
  lavender: { label: 'Лаванда', css: 'from-[#F1EFF8] to-[#E2DDEF]', trim: '#CFC8E0', swatch: '#E7E3F3' },
  evening: { label: 'Ночь', css: 'from-[#283344] to-[#1E2634]', trim: '#344156', swatch: '#283344' },
};

export const ROOM_FLOOR_PRESETS: Record<RoomFloorPreset, { label: string; bg: string; stripe: string; swatch: string }> = {
  oak: { label: 'Дуб', bg: '#C9A47B', stripe: '#B89166', swatch: '#C9A47B' },
  birch: { label: 'Берёза', bg: '#DFC7A7', stripe: '#D0B491', swatch: '#DFC7A7' },
  wool: { label: 'Войлок', bg: '#D6D2CA', stripe: '#C6C1B8', swatch: '#D6D2CA' },
  terracotta: { label: 'Терракота', bg: '#C88D74', stripe: '#B67A60', swatch: '#C88D74' },
};

export interface FrameItem {
  id: WallFrame;
  name: string;
  description: string;
  cost: number;
  borderClass: string;
  canvasStroke: string;
}

export const FRAME_CATALOG: FrameItem[] = [
  {
    id: 'classic',
    name: 'Льняная классика',
    description: 'Чистая тонкая рамка цвета натурального льна',
    cost: 0,
    borderClass: 'border border-hairline bg-surface',
    canvasStroke: '#D5D0C3',
  },
  {
    id: 'botanical',
    name: 'Шалфейный сад',
    description: 'Мягкое двойное обрамление глубокого хвойного оттенка',
    cost: 14,
    borderClass: 'border-2 border-sage bg-surface ring-1 ring-sage/20',
    canvasStroke: '#2D6A56',
  },
  {
    id: 'amber',
    name: 'Янтарный мёд',
    description: 'Тёплая рамка для самых любимых свитеров и пледов',
    cost: 18,
    borderClass: 'border-2 border-amber bg-surface ring-1 ring-amber/20',
    canvasStroke: '#B87A2D',
  },
  {
    id: 'linen',
    name: 'Альбом мастера',
    description: 'Эффект паспарту с широким плотным полем',
    cost: 22,
    borderClass: 'border border-hairline bg-surface-alt ring-1 ring-ink/10',
    canvasStroke: '#6D6555',
  },
];

export const PROJECT_TYPES: Record<ProjectType, { label: string; baseGrams: number; baseMeters: number }> = {
  sweater: { label: 'Свитер', baseGrams: 520, baseMeters: 1250 },
  cardigan: { label: 'Кардиган', baseGrams: 620, baseMeters: 1480 },
  scarf: { label: 'Шарф', baseGrams: 220, baseMeters: 520 },
  hat: { label: 'Шапка', baseGrams: 110, baseMeters: 240 },
  socks: { label: 'Носки', baseGrams: 100, baseMeters: 380 },
  blanket: { label: 'Плед', baseGrams: 950, baseMeters: 2100 },
  shawl: { label: 'Шаль', baseGrams: 260, baseMeters: 780 },
  gloves: { label: 'Перчатки', baseGrams: 95, baseMeters: 260 },
};

export const YARN_WEIGHTS: Record<YarnWeight, { label: string; metersPer100g: number; factor: number }> = {
  lace: { label: 'Тончайшая (Lace)', metersPer100g: 700, factor: 0.72 },
  fingering: { label: 'Тонкая (Fingering)', metersPer100g: 400, factor: 0.85 },
  dk: { label: 'Средняя (DK)', metersPer100g: 260, factor: 1.0 },
  worsted: { label: 'Плотная (Worsted)', metersPer100g: 190, factor: 1.18 },
  bulky: { label: 'Толстая (Bulky)', metersPer100g: 120, factor: 1.38 },
  super_bulky: { label: 'Супертолстая', metersPer100g: 70, factor: 1.65 },
};

export const GARMENT_SIZES: Record<GarmentSize, { label: string; multiplier: number }> = {
  child: { label: 'Детский', multiplier: 0.62 },
  xs: { label: 'XS', multiplier: 0.82 },
  s: { label: 'S', multiplier: 0.92 },
  m: { label: 'M', multiplier: 1.0 },
  l: { label: 'L', multiplier: 1.12 },
  xl: { label: 'XL', multiplier: 1.25 },
  xxl: { label: 'XXL', multiplier: 1.38 },
};

export function estimateYarn(
  type: ProjectType,
  size: GarmentSize,
  needleSize: number,
  weight: YarnWeight
): { grams: number; meters: number; skeins50g: number; skeins100g: number } {
  const base = PROJECT_TYPES[type];
  const sizeMul = GARMENT_SIZES[size].multiplier;
  const yarnInfo = YARN_WEIGHTS[weight];
  // Adjust slightly for needle gauge looseness relative to 4mm reference
  const needleMul = 0.88 + Math.min(Math.max(needleSize, 2), 10) * 0.032;
  const isFixedSizeAccessory = type === 'socks' || type === 'hat' || type === 'gloves';
  const effectiveSizeMul = isFixedSizeAccessory ? 0.88 + sizeMul * 0.14 : sizeMul;

  const grams = Math.round((base.baseGrams * effectiveSizeMul * yarnInfo.factor * needleMul) / 5) * 5;
  const meters = Math.round((grams / 100) * yarnInfo.metersPer100g / 10) * 10;
  return {
    grams,
    meters,
    skeins50g: Math.max(1, Math.ceil(grams / 50)),
    skeins100g: Math.max(1, Math.ceil(grams / 100)),
  };
}

export const DAILY_CHALLENGE_POOL = [
  {
    id: 'rows_20',
    title: 'Свяжи 20 рядов сегодня',
    description: 'Хороший спокойный ритм без спешки.',
    target: 20,
    rewardCoins: 3,
    kind: 'rows' as const,
  },
  {
    id: 'timer_15',
    title: '15 минут с таймером',
    description: 'Провяжи немного вместе со своим питомцем.',
    target: 15,
    rewardCoins: 3,
    kind: 'minutes' as const,
  },
  {
    id: 'rows_12',
    title: 'Утренние или вечерние 12 рядов',
    description: 'Короткий сеанс тоже приносит радость.',
    target: 12,
    rewardCoins: 3,
    kind: 'rows' as const,
  },
  {
    id: 'add_note',
    title: 'Обнови заметку о проекте',
    description: 'Запиши плотность, спицы или наблюдение об узоре.',
    target: 1,
    rewardCoins: 3,
    kind: 'note' as const,
  },
  {
    id: 'add_reminder',
    title: 'Поставь напоминание на ряд',
    description: 'Например, где начать убавки или сменить цвет.',
    target: 1,
    rewardCoins: 3,
    kind: 'reminder' as const,
  },
  {
    id: 'section_step',
    title: 'Перейди к новой секции узора',
    description: 'Отметь +1 на счётчике секций или повторов.',
    target: 1,
    rewardCoins: 3,
    kind: 'section' as const,
  },
  {
    id: 'take_break',
    title: 'Сделай разминку для рук и плеч',
    description: 'Прими паузу во время вязания вместе с питомцем.',
    target: 1,
    rewardCoins: 3,
    kind: 'break' as const,
  },
];

export const BUILTIN_PATTERN_ID = 'builtin-cable-chart';
