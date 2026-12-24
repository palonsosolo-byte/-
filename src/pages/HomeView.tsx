import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  FolderKanban,
  Hash,
  Info,
  Plus,
  Settings,
  Sparkles,
} from 'lucide-react';
import { getPetLevelInfo, PET_CATALOG, PROJECT_TYPES } from '../data/catalog';
import { isPetDrowsy } from '../storage/storage';
import { AppState, Project, TabId } from '../types/knitpet';
import { PetPortrait } from '../components/PetPortrait';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface HomeViewProps {
  state: AppState;
  activeProject: Project | null;
  onNavigate: (tab: TabId) => void;
  onQuickAddRow: () => void;
  onCreateProject: () => void;
  onClaimChallenge: () => void;
}

/**
 * Главная страница приложения в стиле Material Design 3.
 * Показывает сводку по текущему проекту с быстрым добавлением ряда,
 * состояние питомца, ежедневный вызов и быстрый переход ко всем разделам.
 */
export function HomeView({
  state,
  activeProject,
  onNavigate,
  onQuickAddRow,
  onCreateProject,
  onClaimChallenge,
}: HomeViewProps) {
  const levelInfo = getPetLevelInfo(state.totalRowsAllTime);
  const drowsy = isPetDrowsy(state.pet.lastKnitAt);
  const petMeta = PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];

  const rowProgress =
    activeProject && activeProject.targetRows > 0
      ? Math.min(100, Math.round((activeProject.rows / activeProject.targetRows) * 100))
      : 0;

  const totalStashSkeins = Math.round(
    (state.yarnStash ?? []).reduce((sum, y) => sum + Math.max(0, y.skeinsTotal - y.skeinsUsed), 0) * 10
  ) / 10;

  const challenge = state.dailyChallenge;
  const challengePct = Math.min(
    100,
    Math.round((challenge.progress / Math.max(1, challenge.target)) * 100)
  );

  // Карточки быстрого доступа к основным модулям приложения
  const quickModules: {
    tab: TabId;
    title: string;
    subtitle: string;
    icon: typeof Hash;
    accent: string;
  }[] = [
    {
      tab: 'counter',
      title: 'Счётчик рядов',
      subtitle: '3 счётчика, клубок и таймер',
      icon: Hash,
      accent: 'bg-md-primary-container text-md-on-primary-container',
    },
    {
      tab: 'projects',
      title: 'Проекты и склад',
      subtitle: `${state.projects.length} проектов · ${totalStashSkeins} мот.`,
      icon: FolderKanban,
      accent: 'bg-amber-soft text-amber-ink',
    },
    {
      tab: 'patterns',
      title: 'Схемы и редактор',
      subtitle: 'PDF-компаньон и сетка узоров',
      icon: BookOpen,
      accent: 'bg-md-secondary-container text-md-on-secondary-container',
    },
    {
      tab: 'stats',
      title: 'Статистика',
      subtitle: 'Одеяло активности и сессии',
      icon: BarChart3,
      accent: 'bg-md-container-high text-ink',
    },
    {
      tab: 'settings',
      title: 'Настройки',
      subtitle: 'Тема, вибрация и резервная копия',
      icon: Settings,
      accent: 'bg-md-container-high text-ink',
    },
    {
      tab: 'about',
      title: 'О приложении',
      subtitle: 'Версия, Android и офлайн-режим',
      icon: Info,
      accent: 'bg-md-primary-container text-md-on-primary-container',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Приветственный заголовок и кнопка установки PWA */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sage">
            Главная · YarnMate
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-ink">
            Уютного вязания
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Единое приложение для Android и браузера — все данные хранятся прямо на устройстве.
          </p>
        </div>
        <PWAInstallButton />
      </section>

      {/* Верхняя сетка M3: активный проект + питомец */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Карточка текущего проекта */}
        <div className="lg:col-span-7 rounded-[28px] bg-md-container-low border border-md-outline-variant/60 p-6 flex flex-col justify-between gap-6">
          {activeProject ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-md-secondary-container text-md-on-secondary-container text-xs font-semibold">
                    {activeProject.status === 'done' ? 'Завершён' : 'В работе'}
                  </span>
                  <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-ink leading-tight">
                    {activeProject.name}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                    {PROJECT_TYPES[activeProject.type].label} · Спицы {activeProject.needleSize} мм
                    {activeProject.yarnBrand ? ` · ${activeProject.yarnBrand}` : ''}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="block font-mono text-4xl sm:text-5xl font-bold text-ink tabular-nums leading-none">
                    {activeProject.rows}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted tabular-nums">
                    {activeProject.targetRows > 0
                      ? `из ${activeProject.targetRows} рядов`
                      : 'рядов связано'}
                  </span>
                </div>
              </div>

              {activeProject.targetRows > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-ink-muted font-medium">Прогресс изделия</span>
                    <span className="font-mono font-semibold text-sage tabular-nums">
                      {rowProgress}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-md-container-highest overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sage transition-all duration-300"
                      style={{ width: `${rowProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onQuickAddRow}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  +1 ряд
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('counter')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full bg-md-container-high text-ink text-sm font-semibold hover:bg-md-container-highest transition-colors cursor-pointer"
                >
                  Открыть счётчик
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="py-6 text-center space-y-3">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Создайте первый проект
              </h2>
              <p className="text-sm text-ink-muted">
                Отслеживайте ряды, расход пряжи и рост вашего питомца-компаньона.
              </p>
              <button
                type="button"
                onClick={onCreateProject}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Новый проект
              </button>
            </div>
          )}
        </div>

        {/* Карточка питомца-компаньона */}
        <button
          type="button"
          onClick={() => onNavigate('pet')}
          className="lg:col-span-5 text-left rounded-[28px] bg-md-container-low border border-md-outline-variant/60 p-6 flex items-center gap-5 hover:bg-md-container transition-colors cursor-pointer"
        >
          <div className="w-28 sm:w-32 aspect-square shrink-0">
            <PetPortrait
              species={state.pet.species}
              equippedAccessories={state.pet.equippedAccessories}
              equippedCostume={state.pet.equippedCostume}
              isKnitting={state.timer.isRunning}
              isDrowsy={drowsy}
              isTurtle={state.timer.turtleMode}
              reactKey={state.totalRowsAllTime}
              bare
              size="md"
              className="!w-full !h-full"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink truncate">
                {state.pet.name}
              </h2>
              <p className="text-xs text-ink-muted">
                {petMeta.name} · Уровень {levelInfo.level}
              </p>
            </div>

            <div className="h-2 rounded-full bg-md-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums">
              <span>{state.totalRowsAllTime} всего рядов</span>
              <span className="font-semibold text-amber">{state.yarnCoins} кл.</span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage">
              Комната и мини-игра
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>
      </section>

      {/* Ежедневный вызов в стиле M3 Tonal Card */}
      <section className="rounded-[24px] bg-amber-soft/70 border border-amber/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-ink">
            <Award className="w-4 h-4 shrink-0" />
            <span>Вызов дня · +{challenge.rewardCoins} клубка</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-ink">{challenge.title}</h3>
          <div className="w-full max-w-sm h-2 rounded-full bg-surface/70 overflow-hidden mt-2">
            <div
              className="h-full rounded-full bg-amber transition-all duration-300"
              style={{ width: `${challengePct}%` }}
            />
          </div>
        </div>

        <div className="shrink-0">
          {challenge.claimed ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
              <Sparkles className="w-4 h-4" />
              Награда получена
            </span>
          ) : challenge.completed ? (
            <button
              type="button"
              onClick={onClaimChallenge}
              className="min-h-[44px] px-5 rounded-full bg-amber text-white text-xs sm:text-sm font-semibold hover:opacity-90 cursor-pointer"
            >
              Забрать награду
            </button>
          ) : (
            <span className="font-mono text-sm font-semibold text-amber-ink tabular-nums">
              {Math.min(challenge.progress, challenge.target)} / {challenge.target}
            </span>
          )}
        </div>
      </section>

      {/* Быстрый переход ко всем разделам приложения */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-ink">Разделы приложения</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onNavigate(mod.tab)}
                className="text-left rounded-[22px] bg-md-container-low border border-md-outline-variant/55 p-4 flex items-center gap-3.5 hover:bg-md-container transition-colors cursor-pointer"
              >
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${mod.accent}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink truncate">
                    {mod.title}
                  </span>
                  <span className="block text-xs text-ink-muted truncate mt-0.5">
                    {mod.subtitle}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-muted shrink-0" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
