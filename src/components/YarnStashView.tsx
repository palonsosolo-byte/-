import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Edit3,
  FileText,
  MapPin,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { YARN_WEIGHTS } from '../data/catalog';
import { Project, YarnStashItem, YarnWeight } from '../types/knitpet';
import { exportStashPng } from '../utils/exportCards';

interface YarnStashViewProps {
  stash: YarnStashItem[];
  projects: Project[];
  activeProject: Project | null;
  onSaveYarn: (item: YarnStashItem, isNew: boolean) => void;
  onDeleteYarn: (id: string) => void;
  onAdjustUsed: (id: string, deltaUsed: number) => void;
  onApplyToProject: (item: YarnStashItem) => void;
  onPrintStash: () => void;
}

const COLOR_PRESETS = [
  '#6F9986',
  '#2D6A56',
  '#D3984B',
  '#C97C63',
  '#D48C9E',
  '#8E84B8',
  '#5F8FA8',
  '#DFC7A7',
  '#7D6B5D',
  '#3A4046',
];

function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
}

function YarnSkeinIcon({ hex }: { hex: string }) {
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
      <circle cx="32" cy="34" r="21" fill={hex} stroke="#2A2622" strokeWidth="2" strokeOpacity="0.22" />
      <path
        d="M14 28 Q32 16 50 31 M13 38 Q32 25 51 41"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.48"
      />
      <path
        d="M21 17 Q32 34 45 50 M31 14 Q26 35 37 54"
        fill="none"
        stroke="#000000"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.16"
      />
      <path
        d="M46 48 Q56 54 58 46"
        fill="none"
        stroke={hex}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function YarnStashView({
  stash,
  projects,
  activeProject,
  onSaveYarn,
  onDeleteYarn,
  onAdjustUsed,
  onApplyToProject,
  onPrintStash,
}: YarnStashViewProps) {
  const [query, setQuery] = useState('');
  const [weightFilter, setWeightFilter] = useState<'all' | YarnWeight>('all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [editing, setEditing] = useState<YarnStashItem | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Lock body scroll and close on Escape when modal is open
  useEffect(() => {
    if (!editing) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditing(null);
        setSubmitAttempted(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [editing]);

  const openNewModal = () => {
    setIsNewModal(true);
    setSubmitAttempted(false);
    setEditing({
      id: `yarn-${Date.now()}`,
      brand: '',
      colorName: '',
      colorHex: COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)],
      composition: '',
      weight: 'dk',
      dyeLot: '',
      skeinsTotal: 4,
      skeinsUsed: 0,
      gramsPerSkein: 50,
      metersPerSkein: 120,
      location: '',
      notes: '',
      createdAt: Date.now(),
    });
  };

  const summary = useMemo(() => {
    let remainingSkeins = 0;
    let remainingGrams = 0;
    let remainingMeters = 0;
    let inStockCount = 0;

    for (const item of stash) {
      const left = Math.max(0, item.skeinsTotal - item.skeinsUsed);
      if (left > 0) inStockCount += 1;
      remainingSkeins += left;
      remainingGrams += left * item.gramsPerSkein;
      remainingMeters += left * item.metersPerSkein;
    }

    return {
      totalItems: stash.length,
      inStockCount,
      remainingSkeins: Math.round(remainingSkeins * 10) / 10,
      remainingGrams: Math.round(remainingGrams),
      remainingMeters: Math.round(remainingMeters),
    };
  }, [stash]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stash.filter((item) => {
      const left = Math.max(0, item.skeinsTotal - item.skeinsUsed);
      if (onlyInStock && left <= 0) return false;
      if (weightFilter !== 'all' && item.weight !== weightFilter) return false;
      if (!q) return true;
      return (
        item.brand.toLowerCase().includes(q) ||
        item.colorName.toLowerCase().includes(q) ||
        item.composition.toLowerCase().includes(q) ||
        item.dyeLot.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [stash, query, weightFilter, onlyInStock]);

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Позиций на складе</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {summary.totalItems}
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Осталось мотков</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-sage tabular-nums">
            {formatNumber(summary.remainingSkeins)}
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Вес запаса</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {summary.remainingGrams} г
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Общий метраж</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-amber tabular-nums">
            {summary.remainingMeters} м
          </span>
        </div>
      </div>

      {/* Controls: Search, Weight filter, In-stock toggle, Add button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: марка, цвет, состав, лот…"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-hairline bg-surface text-xs sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </div>

          <select
            value={weightFilter}
            onChange={(e) => setWeightFilter(e.target.value as 'all' | YarnWeight)}
            aria-label="Толщина пряжи"
            className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink cursor-pointer"
          >
            <option value="all">Любая толщина</option>
            {(Object.keys(YARN_WEIGHTS) as YarnWeight[]).map((k) => (
              <option key={k} value={k}>
                {YARN_WEIGHTS[k].label}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted cursor-pointer select-none px-2">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="w-4 h-4 accent-sage"
            />
            Только в наличии
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {stash.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportStashPng(stash)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sage" />
                Опись PNG
              </button>
              <button
                type="button"
                onClick={onPrintStash}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber" />
                Каталог PDF
              </button>
            </>
          )}
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-sage text-white text-xs sm:text-sm font-semibold hover:bg-sage-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Добавить пряжу
          </button>
        </div>
      </div>

      {/* Yarn Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline bg-surface p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            {stash.length === 0 ? 'Склад пряжи пока пуст' : 'По вашему фильтру ничего не найдено'}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {stash.length === 0
              ? 'Добавьте свои мотки, чтобы знать остатки, партии окрашивания и где что лежит.'
              : 'Попробуйте сбросить поиск или фильтр толщины.'}
          </p>
          {stash.length === 0 && (
            <button
              type="button"
              onClick={openNewModal}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage text-white text-xs font-semibold hover:bg-sage-hover cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Добавить первый моток
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const left = Math.max(0, Math.round((item.skeinsTotal - item.skeinsUsed) * 10) / 10);
            const pct = item.skeinsTotal > 0 ? Math.min(100, Math.round((left / item.skeinsTotal) * 100)) : 0;
            const leftGrams = Math.round(left * item.gramsPerSkein);
            const leftMeters = Math.round(left * item.metersPerSkein);
            const isDepleted = left <= 0;
            const linkedProjects = projects.filter((p) => p.stashItemId === item.id);

            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-surface p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDepleted ? 'border-hairline opacity-75' : 'border-hairline'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <YarnSkeinIcon hex={item.colorHex} />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display text-lg font-semibold text-ink leading-snug truncate">
                        {item.brand}
                      </h4>
                      <p className="text-xs font-medium text-ink-muted truncate mt-0.5">
                        {item.colorName || 'Без указания цвета'}
                        {item.dyeLot ? ` · лот ${item.dyeLot}` : ''}
                      </p>
                      <p className="text-[11px] text-ink-muted mt-1">
                        {YARN_WEIGHTS[item.weight].label}
                        {item.composition ? ` · ${item.composition}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Stock progress */}
                  <div>
                    <div className="flex items-baseline justify-between text-xs mb-1">
                      <span className="text-ink-muted">
                        Осталось:{' '}
                        <strong className={`font-mono tabular-nums ${isDepleted ? 'text-rust' : 'text-ink'}`}>
                          {formatNumber(left)} / {formatNumber(item.skeinsTotal)} шт.
                        </strong>
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {leftGrams} г · {leftMeters} м
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${isDepleted ? 'bg-rust/70' : 'bg-sage'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {(item.location || item.notes || linkedProjects.length > 0) && (
                    <div className="space-y-1 text-xs text-ink-muted">
                      {linkedProjects.length > 0 && (
                        <p className="leading-relaxed">
                          <span className="font-medium text-ink">Проекты:</span>{' '}
                          {linkedProjects
                            .map((p) => {
                              const tag =
                                p.yarnDeducted && p.deductedSkeins
                                  ? `списано ${formatNumber(p.deductedSkeins)} мот.`
                                  : p.status === 'done'
                                    ? 'готово'
                                    : p.plannedSkeins
                                      ? `план ${formatNumber(p.plannedSkeins)} мот.`
                                      : 'в работе';
                              return `${p.name} (${tag})`;
                            })
                            .join(', ')}
                        </p>
                      )}
                      {item.location && (
                        <p className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-amber" />
                          <span className="truncate">{item.location}</span>
                        </p>
                      )}
                      {item.notes && (
                        <p className="line-clamp-2 leading-relaxed">{item.notes}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-2">
                  {/* Quick -/+ remaining skeins controls (adjusts skeinsUsed) */}
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustUsed(item.id, 1)}
                      disabled={left <= 0}
                      title="Списать 1 моток"
                      aria-label="Списать 1 моток"
                      className="w-8 h-8 rounded-lg border border-hairline flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustUsed(item.id, 0.5)}
                      disabled={left < 0.5}
                      title="Списать полмотка"
                      className="px-2 h-8 rounded-lg border border-hairline text-[11px] font-mono font-medium text-ink hover:bg-surface-muted disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      −0.5
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustUsed(item.id, -1)}
                      disabled={item.skeinsUsed <= 0}
                      title="Вернуть 1 моток в запас"
                      aria-label="Вернуть 1 моток в запас"
                      className="w-8 h-8 rounded-lg border border-hairline flex items-center justify-center text-ink hover:bg-surface-muted disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {activeProject && (
                      <button
                        type="button"
                        onClick={() => onApplyToProject(item)}
                        title={`Подставить в «${activeProject.name}»`}
                        className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-sage-soft text-sage text-xs font-semibold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
                      >
                        В проект
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewModal(false);
                        setSubmitAttempted(false);
                        setEditing(item);
                      }}
                      aria-label="Редактировать пряжу"
                      className="w-8 h-8 rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink flex items-center justify-center cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteYarn(item.id)}
                      aria-label="Удалить пряжу"
                      className="w-8 h-8 rounded-lg text-ink-muted hover:bg-surface-muted hover:text-rust flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Scrollable Add / Edit Yarn Modal */}
      {editing && (
        <div
          onClick={() => {
            setEditing(null);
            setSubmitAttempted(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-6"
        >
          <form
            noValidate
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitAttempted(true);
              if (!editing.brand.trim()) return;
              onSaveYarn(
                {
                  ...editing,
                  brand: editing.brand.trim(),
                  skeinsUsed: Math.min(editing.skeinsTotal, Math.max(0, editing.skeinsUsed)),
                },
                isNewModal
              );
              setEditing(null);
              setSubmitAttempted(false);
            }}
            className="w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col rounded-2xl border border-hairline bg-surface shadow-xl overflow-hidden"
          >
            <div className="shrink-0 flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-hairline">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {isNewModal ? 'Добавить пряжу на склад' : 'Редактировать пряжу'}
                </h3>
                {isNewModal && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Поля со звёздочкой <span className="font-semibold text-amber">*</span> обязательны к заполнению
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setSubmitAttempted(false);
                }}
                aria-label="Закрыть"
                className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink">
                  Марка и название <span className="text-amber font-semibold">*</span>
                </span>
                <input
                  required
                  autoFocus={isNewModal}
                  value={editing.brand}
                  onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                  placeholder="Например: Drops Merino Extra Fine"
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink transition-colors focus:outline-none ${
                    !editing.brand.trim() && (isNewModal || submitAttempted)
                      ? submitAttempted
                        ? 'border-rust bg-amber-soft/50 ring-2 ring-rust/25'
                        : 'border-amber bg-amber-soft/45 ring-2 ring-amber/20'
                      : 'border-sage/60 bg-surface-alt focus:ring-2 focus:ring-sage/30'
                  }`}
                />
                {submitAttempted && !editing.brand.trim() && (
                  <span className="mt-1 block text-xs text-rust">
                    Пожалуйста, укажите марку или название пряжи.
                  </span>
                )}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Название и номер цвета</span>
                <input
                  value={editing.colorName}
                  onChange={(e) => setEditing({ ...editing, colorName: e.target.value })}
                  placeholder="Шалфейный (43)"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              <div className="block">
                <span className="text-xs font-medium text-ink-muted">Оттенок для карточки</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {COLOR_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setEditing({ ...editing, colorHex: hex })}
                      aria-label={`Выбрать цвет ${hex}`}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        editing.colorHex === hex ? 'border-ink scale-110' : 'border-white/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={editing.colorHex}
                    onChange={(e) => setEditing({ ...editing, colorHex: e.target.value })}
                    aria-label="Свой оттенок"
                    className="w-7 h-7 rounded-md border border-hairline bg-transparent cursor-pointer"
                  />
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Толщина</span>
                <select
                  value={editing.weight}
                  onChange={(e) => setEditing({ ...editing, weight: e.target.value as YarnWeight })}
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                >
                  {(Object.keys(YARN_WEIGHTS) as YarnWeight[]).map((k) => (
                    <option key={k} value={k}>
                      {YARN_WEIGHTS[k].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Партия / лот</span>
                <input
                  value={editing.dyeLot}
                  onChange={(e) => setEditing({ ...editing, dyeLot: e.target.value })}
                  placeholder="4821"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink-muted">Состав</span>
                <input
                  value={editing.composition}
                  onChange={(e) => setEditing({ ...editing, composition: e.target.value })}
                  placeholder="100% мериносовая шерсть"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Всего мотков</span>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={editing.skeinsTotal}
                  onChange={(e) =>
                    setEditing({ ...editing, skeinsTotal: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Израсходовано мотков</span>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={editing.skeinsUsed}
                  onChange={(e) =>
                    setEditing({ ...editing, skeinsUsed: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Вес мотка (г)</span>
                <input
                  type="number"
                  min={1}
                  value={editing.gramsPerSkein}
                  onChange={(e) =>
                    setEditing({ ...editing, gramsPerSkein: Math.max(1, Number(e.target.value) || 50) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Метраж мотка (м)</span>
                <input
                  type="number"
                  min={1}
                  value={editing.metersPerSkein}
                  onChange={(e) =>
                    setEditing({ ...editing, metersPerSkein: Math.max(1, Number(e.target.value) || 100) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink-muted">Где хранится</span>
                <input
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  placeholder="Верхняя полка комода, корзина у дивана…"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink-muted">Заметки</span>
                <textarea
                  rows={2}
                  value={editing.notes}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  placeholder="Как ведёт себя после ВТО, планы на изделие…"
                  className="mt-1 w-full p-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>
            </div>

            <div className="shrink-0 flex justify-end gap-2.5 px-6 py-4 border-t border-hairline bg-surface">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setSubmitAttempted(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
