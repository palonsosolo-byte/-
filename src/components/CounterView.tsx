import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Coffee,
  Link2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { getPetLevelInfo, PET_CATALOG, PROJECT_TYPES } from '../data/catalog';
import { isPetDrowsy } from '../storage/storage';
import { AppState, CounterKind, LinkedCycleRule, Project, ProjectStatus } from '../types/knitpet';
import { PetPortrait } from './PetPortrait';
import { YarnBallTracker } from './YarnBallTracker';

interface CounterViewProps {
  state: AppState;
  activeProject: Project | null;
  elapsedMs: number;
  onChangeCounter: (kind: CounterKind, delta: number) => void;
  onResetCounter: (kind: CounterKind) => void;
  onUpdateLabels: (sectionLabel: string, repeatLabel: string) => void;
  onUpdateCycleRule: (rule: LinkedCycleRule) => void;
  onAddReminder: (targetRow: number, message: string) => void;
  onDeleteReminder: (id: string) => void;
  onSelectProject: (projectId: string) => void;
  onToggleTimer: () => void;
  onStopTimer: (note: string) => void;
  onSetBreakInterval: (min: 30 | 45 | 60) => void;
  onTakeBreak: () => void;
  onOpenPetTab: () => void;
  onOpenPatternsTab: () => void;
  onCreateProjectClick: () => void;
  onSetProjectStatus: (
    id: string,
    status: ProjectStatus,
    deduction?: { stashItemId?: string; skeins?: number; returnToStash?: boolean }
  ) => void;
}

export function formatClock(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface TactileCounterCardProps {
  kind: CounterKind;
  label: string;
  value: number;
  subText?: string;
  cycleBadge?: string | null;
  isPrimary?: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onDelta: (delta: number) => void;
  onReset: () => void;
}

function TactileCounterCard({
  kind,
  label,
  value,
  subText,
  cycleBadge,
  isPrimary = false,
  isSelected,
  onSelect,
  onDelta,
  onReset,
}: TactileCounterCardProps) {
  const pressTimerRef = useRef<number | null>(null);
  const didLongPressRef = useRef(false);
  const [holding, setHolding] = useState(false);
  const [popKey, setPopKey] = useState(0);

  const clearPress = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    setHolding(false);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    onSelect();
    didLongPressRef.current = false;
    setHolding(true);
    pressTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      setHolding(false);
      onDelta(-1);
      setPopKey((k) => k + 1);
    }, 480);
  };

  const handlePointerUp = () => {
    const wasLong = didLongPressRef.current;
    clearPress();
    if (!wasLong) {
      onDelta(1);
      setPopKey((k) => k + 1);
    }
  };

  return (
    <div
      className={`relative flex flex-col justify-between rounded-2xl border transition-colors bg-surface ${
        isPrimary ? 'border-sage/40' : 'border-hairline'
      } ${isSelected ? 'ring-2 ring-sage/35' : ''} p-4 sm:p-6`}
    >
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onSelect} className="text-left min-w-0 cursor-pointer">
          <span className="block text-sm font-semibold text-ink truncate">{label}</span>
          {subText && (
            <span className="block text-xs text-ink-muted truncate mt-0.5">{subText}</span>
          )}
        </button>
        <button
          type="button"
          onClick={onReset}
          title="Сбросить счётчик"
          aria-label={`Сбросить ${label}`}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={clearPress}
        onPointerCancel={clearPress}
        onContextMenu={(e) => e.preventDefault()}
        className={`mt-4 w-full flex flex-col items-center justify-center rounded-xl select-none touch-manipulation transition-transform duration-150 cursor-pointer ${
          isPrimary
            ? 'py-9 sm:py-12 bg-sage-soft hover:brightness-95'
            : 'py-7 sm:py-9 bg-surface-alt hover:bg-surface-muted'
        } ${holding ? 'scale-[0.97] bg-amber-soft' : 'active:scale-[0.98]'}`}
        aria-label={`${label}: ${value}. Нажмите для +1, удерживайте для −1`}
      >
        <span
          key={popKey}
          className={`font-sans font-bold tabular-nums leading-none tracking-tight text-ink animate-counter-pop ${
            isPrimary ? 'text-7xl sm:text-8xl lg:text-[96px]' : 'text-5xl sm:text-6xl'
          }`}
        >
          {value}
        </span>
        {cycleBadge && (
          <span className="mt-2 font-mono text-xs font-medium text-sage tabular-nums">
            {cycleBadge}
          </span>
        )}
        <span className="mt-2 text-xs text-ink-muted">
          {holding ? 'Отпустите для −1' : 'Тап +1 · удержание −1'}
        </span>
      </button>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            onSelect();
            onDelta(-1);
            setPopKey((k) => k + 1);
          }}
          disabled={value <= 0}
          className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface text-sm font-semibold text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-[0.98]"
          aria-label={`${kind}: минус 1`}
        >
          <Minus className="w-4 h-4" />1
        </button>
        <button
          type="button"
          onClick={() => {
            onSelect();
            onDelta(1);
            setPopKey((k) => k + 1);
          }}
          className={`min-h-[48px] flex items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer active:scale-[0.98] ${
            isPrimary
              ? 'bg-sage text-white hover:bg-sage-hover'
              : 'bg-ink text-canvas hover:opacity-90'
          }`}
          aria-label={`${kind}: плюс 1`}
        >
          <Plus className="w-4 h-4" />1
        </button>
      </div>
    </div>
  );
}

export function CounterView({
  state,
  activeProject,
  elapsedMs,
  onChangeCounter,
  onResetCounter,
  onUpdateLabels,
  onUpdateCycleRule,
  onAddReminder,
  onDeleteReminder,
  onSelectProject,
  onToggleTimer,
  onStopTimer,
  onSetBreakInterval,
  onTakeBreak,
  onOpenPetTab,
  onOpenPatternsTab,
  onCreateProjectClick,
  onSetProjectStatus,
}: CounterViewProps) {
  const [selectedKind, setSelectedKind] = useState<CounterKind>('rows');
  const [remRow, setRemRow] = useState('');
  const [remMsg, setRemMsg] = useState('');
  const [showStopModal, setShowStopModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [deductEnabled, setDeductEnabled] = useState(false);
  const [deductYarnId, setDeductYarnId] = useState('');
  const [deductSkeins, setDeductSkeins] = useState('1');
  const [sessionNote, setSessionNote] = useState('');
  const [editingLabels, setEditingLabels] = useState(false);
  const [secLabelDraft, setSecLabelDraft] = useState(activeProject?.sectionLabel ?? 'Секция');
  const [repLabelDraft, setRepLabelDraft] = useState(activeProject?.repeatLabel ?? 'Повтор');
  const [showCyclePanel, setShowCyclePanel] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setSecLabelDraft(activeProject?.sectionLabel ?? 'Секция');
    setRepLabelDraft(activeProject?.repeatLabel ?? 'Повтор');
  }, [activeProject?.id, activeProject?.sectionLabel, activeProject?.repeatLabel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showFinishModal || showStopModal || showReopenModal) {
        if (e.key === 'Escape') {
          setShowFinishModal(false);
          setShowStopModal(false);
          setShowReopenModal(false);
        }
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        const order: CounterKind[] = ['rows', 'sections', 'repeats'];
        setSelectedKind((prev) => order[(order.indexOf(prev) + 1) % 3]);
      } else if (e.key === 'ArrowLeft') {
        const order: CounterKind[] = ['rows', 'sections', 'repeats'];
        setSelectedKind((prev) => order[(order.indexOf(prev) + 2) % 3]);
      } else if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        onChangeCounter(selectedKind, 1);
      } else if (e.key === 'ArrowDown' || e.key === 'Backspace') {
        e.preventDefault();
        onChangeCounter(selectedKind, -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedKind, onChangeCounter, showFinishModal, showStopModal, showReopenModal]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 55) return;
    const order: CounterKind[] = ['rows', 'sections', 'repeats'];
    const idx = order.indexOf(selectedKind);
    if (dx < 0) setSelectedKind(order[(idx + 1) % 3]);
    else setSelectedKind(order[(idx + 2) % 3]);
  };

  if (!activeProject) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Добавьте первый проект
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Счётчики рядов, напоминания и рост питомца привязаны к выбранному изделию.
        </p>
        <button
          type="button"
          onClick={onCreateProjectClick}
          className="mt-5 px-5 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover transition-colors cursor-pointer"
        >
          Создать проект
        </button>
      </div>
    );
  }

  const levelInfo = getPetLevelInfo(state.totalRowsAllTime);
  const drowsy = isPetDrowsy(state.pet.lastKnitAt);
  const petMeta = PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];
  const rowProgress =
    activeProject.targetRows > 0
      ? Math.min(100, Math.round((activeProject.rows / activeProject.targetRows) * 100))
      : 0;

  const cycleRule: LinkedCycleRule = activeProject.cycleRule ?? {
    enabled: false,
    rowsPerRepeat: 8,
    repeatsPerSection: 0,
  };
  const cycleRowPos =
    cycleRule.enabled && cycleRule.rowsPerRepeat > 0
      ? activeProject.rows === 0
        ? 0
        : ((activeProject.rows - 1) % cycleRule.rowsPerRepeat) + 1
      : null;

  const activeProjectsList = state.projects.filter((p) => p.status !== 'done');
  const nextReminders = [...activeProject.reminders].sort((a, b) => a.targetRow - b.targetRow);

  const handleAddReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(remRow, 10);
    if (!Number.isFinite(num) || num <= 0 || !remMsg.trim()) return;
    onAddReminder(num, remMsg.trim());
    setRemRow('');
    setRemMsg('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div className="min-w-0">
            <select
              value={activeProject.id}
              onChange={(e) => onSelectProject(e.target.value)}
              aria-label="Активный проект"
              className="font-display text-2xl sm:text-[26px] font-semibold text-ink bg-transparent pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 rounded-md cursor-pointer max-w-full truncate"
            >
              {activeProjectsList.length > 0 ? (
                activeProjectsList.map((p) => (
                  <option key={p.id} value={p.id} className="bg-surface text-ink">
                    {p.name}
                  </option>
                ))
              ) : (
                <option value={activeProject.id} className="bg-surface text-ink">
                  {activeProject.name}
                </option>
              )}
              {activeProjectsList.length > 0 && activeProject.status === 'done' && (
                <option value={activeProject.id} className="bg-surface text-ink">
                  {activeProject.name}
                </option>
              )}
            </select>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
              {activeProject.status === 'done' && (
                <>
                  <span className="inline-flex items-center gap-1 font-semibold text-sage">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Завершён
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{PROJECT_TYPES[activeProject.type].label}</span>
              <span aria-hidden="true">·</span>
              <span>Спицы {activeProject.needleSize} мм</span>
              {activeProject.yarnBrand && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[220px]">{activeProject.yarnBrand}</span>
                </>
              )}
              {activeProject.targetRows > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-medium text-sage">
                    {activeProject.rows} / {activeProject.targetRows} р. ({rowProgress}%)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={onOpenPatternsTab}
              className="px-3.5 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Открыть схему PDF
            </button>
            {activeProject.status === 'done' ? (
              <button
                type="button"
                onClick={() => {
                  if (activeProject.yarnDeducted && (activeProject.deductedSkeins ?? 0) > 0) {
                    setShowReopenModal(true);
                  } else {
                    onSetProjectStatus(activeProject.id, 'active');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Вернуть в работу
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const stash = state.yarnStash ?? [];
                  const linked = activeProject.stashItemId
                    ? stash.find((y) => y.id === activeProject.stashItemId)
                    : undefined;
                  const fallback = linked ?? stash.find((y) => y.skeinsTotal - y.skeinsUsed > 0) ?? stash[0];
                  setDeductEnabled(Boolean(linked && !activeProject.yarnDeducted));
                  setDeductYarnId(fallback?.id ?? '');
                  setDeductSkeins(String(activeProject.plannedSkeins ?? 1));
                  setShowFinishModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sage/35 bg-sage-soft text-xs font-semibold text-sage hover:brightness-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Завершить
              </button>
            )}
          </div>
        </div>

        {activeProject.targetRows > 0 && (
          <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden -mt-2">
            <div
              className="h-full bg-sage transition-all duration-300"
              style={{ width: `${rowProgress}%` }}
            />
          </div>
        )}

        <YarnBallTracker
          rows={activeProject.rows}
          targetRows={activeProject.targetRows}
          projectId={activeProject.id}
        />

        <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} className="space-y-3">
          <div className="flex sm:hidden items-center gap-1 p-1 bg-surface-muted rounded-xl">
            {([
              ['rows', 'Ряды'],
              ['sections', activeProject.sectionLabel || 'Секции'],
              ['repeats', activeProject.repeatLabel || 'Повторы'],
            ] as [CounterKind, string][]).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedKind(k)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors truncate px-2 cursor-pointer ${
                  selectedKind === k ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <TactileCounterCard
                kind="rows"
                label="Ряды"
                subText={
                  activeProject.targetRows > 0
                    ? `Цель: ${activeProject.targetRows}`
                    : 'Основной счётчик'
                }
                cycleBadge={
                  cycleRule.enabled && cycleRowPos !== null
                    ? `Ряд в раппорте: ${cycleRowPos} / ${cycleRule.rowsPerRepeat}`
                    : null
                }
                value={activeProject.rows}
                isPrimary
                isSelected={selectedKind === 'rows'}
                onSelect={() => setSelectedKind('rows')}
                onDelta={(d) => onChangeCounter('rows', d)}
                onReset={() => onResetCounter('rows')}
              />
            </div>

            <div className="md:col-span-6 grid grid-cols-2 md:grid-cols-1 gap-4">
              <TactileCounterCard
                kind="sections"
                label={activeProject.sectionLabel || 'Секции'}
                subText={
                  cycleRule.enabled && cycleRule.repeatsPerSection > 0
                    ? `Авто: каждые ${cycleRule.repeatsPerSection} повт.`
                    : 'Секция узора'
                }
                value={activeProject.sections}
                isSelected={selectedKind === 'sections'}
                onSelect={() => setSelectedKind('sections')}
                onDelta={(d) => onChangeCounter('sections', d)}
                onReset={() => onResetCounter('sections')}
              />
              <TactileCounterCard
                kind="repeats"
                label={activeProject.repeatLabel || 'Повторы'}
                subText={
                  cycleRule.enabled
                    ? `Авто: каждые ${cycleRule.rowsPerRepeat} р.`
                    : 'Повтор раппорта'
                }
                value={activeProject.repeats}
                isSelected={selectedKind === 'repeats'}
                onSelect={() => setSelectedKind('repeats')}
                onDelta={(d) => onChangeCounter('repeats', d)}
                onReset={() => onResetCounter('repeats')}
              />
            </div>
          </div>

          {/* Utility Row: Keyboard hints + Linked cycle toggle + Rename labels */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-1">
            <button
              type="button"
              onClick={() => setShowCyclePanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                cycleRule.enabled ? 'text-sage' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              {cycleRule.enabled
                ? `Связь раппорта вкл. (${cycleRule.rowsPerRepeat} р. → +1 повт.)`
                : 'Связать счётчики для раппорта'}
            </button>

            {!editingLabels ? (
              <button
                type="button"
                onClick={() => setEditingLabels(true)}
                className="underline decoration-hairline underline-offset-4 hover:text-ink cursor-pointer"
              >
                Переименовать секции и повторы
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateLabels(
                    secLabelDraft.trim() || 'Секции',
                    repLabelDraft.trim() || 'Повторы'
                  );
                  setEditingLabels(false);
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  value={secLabelDraft}
                  onChange={(e) => setSecLabelDraft(e.target.value)}
                  placeholder="Секция"
                  className="px-2.5 py-1 rounded-md border border-hairline bg-surface text-ink w-32 focus:outline-none focus:ring-2 focus:ring-sage/30"
                />
                <input
                  value={repLabelDraft}
                  onChange={(e) => setRepLabelDraft(e.target.value)}
                  placeholder="Повтор"
                  className="px-2.5 py-1 rounded-md border border-hairline bg-surface text-ink w-32 focus:outline-none focus:ring-2 focus:ring-sage/30"
                />
                <button
                  type="submit"
                  className="px-3 py-1 rounded-md bg-sage text-white font-medium cursor-pointer"
                >
                  Сохранить
                </button>
              </form>
            )}
          </div>

          {/* Linked Repeat Cycle Settings Panel */}
          {showCyclePanel && (
            <div className="rounded-2xl border border-hairline bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={cycleRule.enabled}
                  onChange={(e) =>
                    onUpdateCycleRule({ ...cycleRule, enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-sage"
                />
                <span>Автоматически считать повторы и секции</span>
              </label>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <label className="inline-flex items-center gap-2">
                  <span>Рядов в раппорте</span>
                  <input
                    type="number"
                    min={2}
                    max={200}
                    value={cycleRule.rowsPerRepeat}
                    onChange={(e) =>
                      onUpdateCycleRule({
                        ...cycleRule,
                        rowsPerRepeat: Math.max(2, Number(e.target.value) || 2),
                      })
                    }
                    className="w-16 px-2 py-1.5 rounded-lg border border-hairline bg-surface-alt text-ink text-center tabular-nums"
                  />
                </label>

                <label className="inline-flex items-center gap-2">
                  <span>Повторов в секции (0 — выкл.)</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={cycleRule.repeatsPerSection}
                    onChange={(e) =>
                      onUpdateCycleRule({
                        ...cycleRule,
                        repeatsPerSection: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-16 px-2 py-1.5 rounded-lg border border-hairline bg-surface-alt text-ink text-center tabular-nums"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Row Reminders */}
        <section className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber" />
              Напоминания на ряду
            </h3>
            <span className="text-xs text-ink-muted tabular-nums">
              {nextReminders.filter((r) => !r.triggered).length} активных
            </span>
          </div>

          <form onSubmit={handleAddReminderSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="number"
              min={1}
              value={remRow}
              onChange={(e) => setRemRow(e.target.value)}
              placeholder={`Ряд (сейчас ${activeProject.rows})`}
              className="sm:w-40 min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
            <input
              type="text"
              value={remMsg}
              onChange={(e) => setRemMsg(e.target.value)}
              placeholder="Например: начать убавки на горловину"
              className="flex-1 min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-ink text-canvas text-sm font-medium hover:opacity-90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Добавить
            </button>
          </form>

          {nextReminders.length > 0 ? (
            <ul className="mt-4 divide-y divide-hairline">
              {nextReminders.map((rem) => (
                <li key={rem.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`text-sm font-semibold tabular-nums mr-2 ${
                        rem.triggered ? 'text-ink-muted line-through' : 'text-sage'
                      }`}
                    >
                      Ряд {rem.targetRow}
                    </span>
                    <span
                      className={`text-sm ${
                        rem.triggered ? 'text-ink-muted line-through' : 'text-ink'
                      }`}
                    >
                      {rem.message}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rem.id)}
                    aria-label="Удалить напоминание"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-rust cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-ink-muted">
              Поставьте пометку на нужный ряд — приложение мягко напомнит с вибрацией.
            </p>
          )}
        </section>
      </div>

      {/* Right Rail: Companion Pet + Live Timer */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">{state.pet.name}</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                {petMeta.name} · Уровень {levelInfo.level} · {levelInfo.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPetTab}
              className="text-xs font-medium text-sage hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              К питомцу
            </button>
          </div>

          <div className="mt-4 flex flex-col items-center">
            <PetPortrait
              species={state.pet.species}
              equippedAccessories={state.pet.equippedAccessories}
              equippedCostume={state.pet.equippedCostume}
              isKnitting={state.timer.isRunning}
              isDrowsy={drowsy}
              isTurtle={state.timer.turtleMode}
              interactive
              reactKey={state.totalRowsAllTime}
              size="lg"
              className="w-full max-w-[230px] aspect-square"
            />
            <p className="mt-3 text-center text-xs text-ink-muted leading-relaxed">
              {state.timer.turtleMode
                ? 'Вы пропустили 3 разминки — питомец в шутку надел панцирь черепашки.'
                : drowsy
                  ? 'Питомец тихо дремлет. Свяжите один ряд, и он радостно проснётся.'
                  : state.timer.isRunning
                    ? 'Вяжет вместе с вами — каждый ряд приближает новый уровень.'
                    : 'Готов составить компанию. Нажмите «Старт», чтобы вязать вместе.'}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-hairline">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-ink-muted">
                {levelInfo.isMax
                  ? 'Максимальный уровень легенды'
                  : `До «${levelInfo.nextTitle}»`}
              </span>
              <span className="font-mono font-medium text-ink tabular-nums">
                {levelInfo.isMax ? `${state.totalRowsAllTime} р.` : `${levelInfo.rowsRemaining} р.`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
              <div
                className="h-full bg-sage transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-ink-muted">Всего рядов</span>
              <span className="font-semibold text-ink tabular-nums">{state.totalRowsAllTime}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-ink-muted">Клубки</span>
              <span className="font-semibold text-amber tabular-nums">{state.yarnCoins}</span>
            </div>
          </div>

          {state.timer.turtleMode && (
            <button
              type="button"
              onClick={onTakeBreak}
              className="mt-3 w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-soft text-amber-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              Сделать разминку и снять панцирь
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">Таймер сессии</h3>
            <span className="text-xs text-ink-muted">
              {state.timer.isRunning ? 'Идёт' : elapsedMs > 0 ? 'Пауза' : 'Готов'}
            </span>
          </div>

          <div className="my-4 py-4 text-center rounded-xl bg-surface-alt">
            <div className="font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {formatClock(elapsedMs)}
            </div>
            <div className="mt-1 text-xs text-ink-muted">
              10 минут = +1 клубок · работает и после закрытия
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onToggleTimer}
              className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                state.timer.isRunning
                  ? 'bg-amber text-white hover:opacity-90'
                  : 'bg-sage text-white hover:bg-sage-hover'
              }`}
            >
              {state.timer.isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  Пауза
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  {elapsedMs > 0 ? 'Продолжить' : 'Старт'}
                </>
              )}
            </button>

            {elapsedMs > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSessionNote('');
                  setShowStopModal(true);
                }}
                aria-label="Завершить сессию"
                className="min-h-[48px] px-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface text-sm font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4" />
                Стоп
              </button>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-hairline flex items-center justify-between gap-2">
            <span className="text-xs text-ink-muted">Напоминать о перерыве</span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface-muted">
              {([30, 45, 60] as const).map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onSetBreakInterval(min)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors cursor-pointer ${
                    state.timer.breakIntervalMin === min
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {min}м
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {showStopModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl">
            <h3 className="font-display text-xl font-semibold text-ink">Сохранить сессию?</h3>
            <p className="mt-1 text-sm text-ink-muted tabular-nums">
              Длительность: <strong className="text-ink">{formatClock(elapsedMs)}</strong> ·{' '}
              {activeProject.name}
            </p>
            <textarea
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              rows={3}
              placeholder="Короткая заметка: что успели связать…"
              className="mt-4 w-full rounded-xl border border-hairline bg-surface-alt p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
            <div className="mt-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowStopModal(false)}
                className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  onStopTimer(sessionNote.trim());
                  setShowStopModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Записать
              </button>
            </div>
          </div>
        </div>
      )}
      {showFinishModal && (() => {
        const stash = state.yarnStash ?? [];
        const selectedYarn = stash.find((y) => y.id === deductYarnId);
        const available = selectedYarn
          ? Math.max(0, Math.round((selectedYarn.skeinsTotal - selectedYarn.skeinsUsed) * 10) / 10)
          : 0;
        const parsedSkeins = Math.max(0, parseFloat(deductSkeins) || 0);
        const willClamp = deductEnabled && selectedYarn && parsedSkeins > available;

        return (
          <div
            onClick={() => setShowFinishModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-sage-soft flex items-center justify-center text-sage shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold text-ink">
                    Завершить проект?
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                    «{activeProject.name}» ({activeProject.rows}
                    {activeProject.targetRows > 0 ? ` из ${activeProject.targetRows}` : ''} р.) перейдёт на Стену работ со статусом «Готово».
                  </p>
                </div>
              </div>

              {stash.length > 0 && !activeProject.yarnDeducted && (
                <div className="mt-4 pt-4 border-t border-hairline space-y-3">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deductEnabled}
                      onChange={(e) => setDeductEnabled(e.target.checked)}
                      className="w-4 h-4 accent-sage"
                    />
                    <span>Списать мотки со склада</span>
                  </label>

                  {deductEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={deductYarnId}
                        onChange={(e) => setDeductYarnId(e.target.value)}
                        aria-label="Пряжа со склада"
                        className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-xs text-ink"
                      >
                        {stash.map((y) => {
                          const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                          return (
                            <option key={y.id} value={y.id}>
                              {y.brand} ({left} мот.)
                            </option>
                          );
                        })}
                      </select>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={deductSkeins}
                        onChange={(e) => setDeductSkeins(e.target.value)}
                        aria-label="Количество мотков"
                        className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-xs text-ink tabular-nums"
                      />
                      <p className="sm:col-span-3 text-[11px] text-ink-muted tabular-nums">
                        {selectedYarn
                          ? `В наличии: ${available} мот.${willClamp ? ` · спишется максимум ${available} мот.` : ''}`
                          : ''}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowFinishModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetProjectStatus(
                      activeProject.id,
                      'done',
                      deductEnabled && deductYarnId && parsedSkeins > 0
                        ? { stashItemId: deductYarnId, skeins: parsedSkeins }
                        : undefined
                    );
                    setShowFinishModal(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
                >
                  Завершить проект
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showReopenModal && (
        <div
          onClick={() => setShowReopenModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
          >
            <h3 className="font-display text-xl font-semibold text-ink">
              Вернуть проект в работу?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              При завершении было списано{' '}
              <strong className="text-ink tabular-nums">
                {activeProject.deductedSkeins} мот.
              </strong>{' '}
              со склада пряжи. Вернуть их в остаток?
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(activeProject.id, 'active', { returnToStash: true });
                  setShowReopenModal(false);
                }}
                className="w-full min-h-[44px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Вернуть в работу и вернуть {activeProject.deductedSkeins} мот.
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(activeProject.id, 'active');
                  setShowReopenModal(false);
                }}
                className="w-full min-h-[42px] rounded-xl border border-hairline text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Просто вернуть в работу (не менять склад)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
