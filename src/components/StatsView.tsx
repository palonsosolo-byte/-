import React, { useMemo, useRef } from 'react';
import { Award, CheckCircle2, Download, Moon, Sun, Upload } from 'lucide-react';
import { calculateStreak, formatDateKey } from '../storage/storage';
import { AppState } from '../types/knitpet';
import { PWAInstallButton } from './PWAInstallButton';

interface StatsViewProps {
  state: AppState;
  onClaimChallenge: () => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onToggleHaptics: () => void;
  onToggleTheme: () => void;
  onRequestNotifications: () => void;
}

const QUILT_LIGHT = ['#EFECE6', '#D2E3DB', '#8DB9A6', '#4F8F77', '#2D6A56', '#B87A2D'];
const QUILT_DARK = ['#252E2A', '#263D34', '#315C4C', '#3F7D66', '#4E9E81', '#D3984B'];

function getQuiltColor(rows: number, mins: number, isDark: boolean): string {
  const palette = isDark ? QUILT_DARK : QUILT_LIGHT;
  const score = rows + Math.round(mins / 2);
  if (score <= 0) return palette[0];
  if (score < 12) return palette[1];
  if (score < 26) return palette[2];
  if (score < 45) return palette[3];
  if (score < 70) return palette[4];
  return palette[5];
}

export function StatsView({
  state,
  onClaimChallenge,
  onExportJson,
  onImportJson,
  onToggleHaptics,
  onToggleTheme,
  onRequestNotifications,
}: StatsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const isDark = state.theme === 'dark';
  const activePalette = isDark ? QUILT_DARK : QUILT_LIGHT;

  const streak = useMemo(
    () => calculateStreak(state.dailyRowsMap, state.dailyMinutesMap),
    [state.dailyRowsMap, state.dailyMinutesMap]
  );

  const monthStats = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    let rows = 0;
    let mins = 0;
    Object.entries(state.dailyRowsMap).forEach(([k, v]) => {
      if (k.startsWith(prefix)) rows += v;
    });
    Object.entries(state.dailyMinutesMap).forEach(([k, v]) => {
      if (k.startsWith(prefix)) mins += v;
    });
    return { rows, mins };
  }, [state.dailyRowsMap, state.dailyMinutesMap]);

  const projectShares = useMemo(() => {
    const map = new Map<string, { name: string; ms: number; rows: number }>();
    state.sessions.forEach((s) => {
      const prev = map.get(s.projectId) ?? { name: s.projectName, ms: 0, rows: 0 };
      map.set(s.projectId, {
        name: s.projectName,
        ms: prev.ms + s.durationMs,
        rows: prev.rows + s.rowsAdded,
      });
    });
    const arr = Array.from(map.values()).sort((a, b) => b.ms - a.ms);
    const totalMs = arr.reduce((acc, item) => acc + item.ms, 0) || 1;
    return arr.map((item) => ({
      ...item,
      pct: Math.round((item.ms / totalMs) * 100),
      mins: Math.round(item.ms / 60000),
    }));
  }, [state.sessions]);

  const quiltWeeks = useMemo(() => {
    const weeks: { key: string; rows: number; mins: number; label: string }[][] = [];
    const today = new Date();
    const totalDays = 52 * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - totalDays + 1);
    const dayOfWeek = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - dayOfWeek);

    let week: { key: string; rows: number; mins: number; label: string }[] = [];
    const cursor = new Date(start);
    while (cursor <= today || week.length > 0) {
      const key = formatDateKey(cursor);
      const rows = state.dailyRowsMap[key] ?? 0;
      const mins = state.dailyMinutesMap[key] ?? 0;
      week.push({
        key,
        rows,
        mins,
        label: `${key}: ${rows} р., ${mins} мин.`,
      });
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
      cursor.setDate(cursor.getDate() + 1);
      if (cursor > today && week.length === 0) break;
    }
    return weeks;
  }, [state.dailyRowsMap, state.dailyMinutesMap]);

  const challenge = state.dailyChallenge;
  const challengePct = Math.min(
    100,
    Math.round((challenge.progress / Math.max(1, challenge.target)) * 100)
  );

  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <span className="text-xs text-ink-muted">Рядов за месяц</span>
          <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
            {monthStats.rows}
          </p>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <span className="text-xs text-ink-muted">Время за месяц</span>
          <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
            {monthStats.mins} <span className="text-base font-normal text-ink-muted">мин</span>
          </p>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <span className="text-xs text-ink-muted">Дней подряд</span>
          <p className="mt-1 font-mono text-3xl font-semibold text-sage tabular-nums">{streak}</p>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <span className="text-xs text-ink-muted">Клубки</span>
          <p className="mt-1 font-mono text-3xl font-semibold text-amber tabular-nums">
            {state.yarnCoins}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-amber">
              <Award className="w-4 h-4" />
              <span>Ежедневный вызов · +{challenge.rewardCoins} клубка</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">{challenge.title}</h3>
            <p className="text-sm text-ink-muted">{challenge.description}</p>
          </div>

          <div className="shrink-0">
            {challenge.claimed ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage">
                <CheckCircle2 className="w-4 h-4" />
                Выполнен сегодня
              </span>
            ) : challenge.completed ? (
              <button
                type="button"
                onClick={onClaimChallenge}
                className="px-4 py-2.5 rounded-xl bg-amber text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Забрать +{challenge.rewardCoins} клубка
              </button>
            ) : (
              <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                {Math.min(challenge.progress, challenge.target)} / {challenge.target}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 h-2 rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full bg-amber transition-all duration-300"
            style={{ width: `${challengePct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          Не выполнили сегодня — ничего страшного, завтра появится новое уютное задание без наказаний.
        </p>
      </section>

      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h3 className="font-display text-xl font-semibold text-ink">
            Годовое «лоскутное одеяло» активности
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span>Меньше</span>
            {activePalette.map((hex) => (
              <span
                key={hex}
                className="w-3 h-3 rounded-[3px] inline-block"
                style={{ backgroundColor: hex }}
              />
            ))}
            <span>Больше</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-1 min-w-max">
            {quiltWeeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.key}
                    title={day.label}
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border border-black/[0.06] dark:border-white/[0.04]"
                    style={{ backgroundColor: getQuiltColor(day.rows, day.mins, isDark) }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-6">
          <h3 className="font-display text-xl font-semibold text-ink">
            Доля времени по проектам
          </h3>
          {projectShares.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              Запустите таймер на вкладке «Счётчик», чтобы видеть распределение времени.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {projectShares.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-xs mb-1 gap-2">
                    <span className="font-medium text-ink truncate">{item.name}</span>
                    <span className="font-mono text-ink-muted tabular-nums shrink-0">
                      {item.mins} мин ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
                    <div className="h-full bg-sage" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6">
          <h3 className="font-display text-xl font-semibold text-ink">Недавние сессии</h3>
          {state.sessions.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">Сохранённых сессий пока нет.</p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {state.sessions.slice(0, 6).map((s) => (
                <li key={s.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{s.projectName}</p>
                    {s.note && <p className="text-xs text-ink-muted mt-0.5">{s.note}</p>}
                  </div>
                  <div className="text-right text-xs text-ink-muted tabular-nums shrink-0">
                    <p className="font-mono font-medium text-ink">
                      {Math.max(1, Math.round(s.durationMs / 60000))} мин
                    </p>
                    <p>
                      {s.rowsAdded > 0 ? `+${s.rowsAdded} р.` : ''}{' '}
                      {s.yarnCoinsEarned > 0 ? `· +${s.yarnCoinsEarned} кл.` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Настройки, тема и резервная копия
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Все данные хранятся локально на этом устройстве (localStorage и IndexedDB).
            </p>
          </div>
          <PWAInstallButton />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-hairline">
          <div className="flex items-center justify-between gap-3 text-sm text-ink">
            <span>Тема оформления</span>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-hairline bg-surface-alt text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber" /> : <Moon className="w-3.5 h-3.5 text-ink-muted" />}
              {isDark ? 'Светлая' : 'Вечерняя'}
            </button>
          </div>

          <label className="flex items-center justify-between gap-3 text-sm text-ink cursor-pointer">
            <span>Вибрация при тапе</span>
            <input
              type="checkbox"
              checked={state.hapticsEnabled}
              onChange={onToggleHaptics}
              className="w-4 h-4 accent-sage"
            />
          </label>

          <div className="flex items-center justify-between gap-3 text-sm text-ink">
            <span>Уведомления о рядах</span>
            <button
              type="button"
              onClick={onRequestNotifications}
              className="px-3 py-1.5 rounded-lg border border-hairline bg-surface-alt text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              {state.notificationsEnabled ? 'Включены' : 'Разрешить'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ink text-canvas text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Экспорт JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-hairline bg-surface text-sm font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Импорт JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportChange}
            className="sr-only"
          />
        </div>
      </section>
    </div>
  );
}
