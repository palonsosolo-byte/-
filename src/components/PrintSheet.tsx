import { useEffect, useState } from 'react';
import { PET_CATALOG, PROJECT_TYPES, YARN_WEIGHTS } from '../data/catalog';
import { getPhoto } from '../storage/idb';
import { formatDateKey } from '../storage/storage';
import { AppState, Project } from '../types/knitpet';
import { getProjectSessionStats, pluralEvenings } from '../utils/exportCards';

export type PrintTarget =
  | { kind: 'project'; project: Project }
  | { kind: 'stash' }
  | null;

interface PrintSheetProps {
  target: PrintTarget;
  state: AppState;
}

function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
}

function ProjectPrintPassport({ project, state }: { project: Project; state: AppState }) {
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    if (!project.coverPhotoId) {
      setPhotoSrc(null);
      return;
    }
    getPhoto(project.coverPhotoId)
      .then((res) => {
        if (alive) setPhotoSrc(res);
      })
      .catch(() => {
        if (alive) setPhotoSrc(null);
      });
    return () => {
      alive = false;
    };
  }, [project.coverPhotoId]);

  const { evenings, totalMinutes } = getProjectSessionStats(project, state);
  const linkedYarn = project.stashItemId
    ? state.yarnStash.find((y) => y.id === project.stashItemId)
    : undefined;
  const petSpecies = PET_CATALOG.find((p) => p.id === state.pet.species)?.name ?? 'Спутник';
  const statusLabel =
    project.status === 'done'
      ? 'Готово'
      : project.status === 'paused'
        ? 'На паузе'
        : 'В работе';

  return (
    <article className="max-w-[720px] mx-auto font-sans text-[#1E2522] space-y-6">
      <header className="flex items-start justify-between border-b-2 border-[#2D6A56] pb-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#2D6A56] font-semibold">
            YarnMate · Паспорт изделия
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E2522]">
            {project.name}
          </h1>
          <p className="mt-1 text-sm text-[#5B6460]">
            {PROJECT_TYPES[project.type].label} · {statusLabel} · Спицы {project.needleSize} мм
          </p>
        </div>
        <div className="text-right text-xs text-[#5B6460] shrink-0">
          <p>Старт: {project.startDate}</p>
          {project.finishedDate && <p>Финиш: {project.finishedDate}</p>}
          <p className="mt-1">Печать: {formatDateKey()}</p>
        </div>
      </header>

      {photoSrc ? (
        <div className="w-full max-h-[340px] rounded-xl overflow-hidden border border-[#E3E0D8]">
          <img
            src={photoSrc}
            alt={project.name}
            className="w-full h-full max-h-[340px] object-cover"
          />
        </div>
      ) : (
        <div className="w-full h-40 rounded-xl border border-[#E3E0D8] bg-[#F7F6F3] flex flex-col items-center justify-center text-[#5B6460]">
          <span className="font-display text-xl font-semibold text-[#2D6A56]">
            {PROJECT_TYPES[project.type].label}
          </span>
          <span className="text-xs mt-1">Фото изделия пока не добавлено</span>
        </div>
      )}

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-[#E3E0D8] p-3">
          <span className="block text-[11px] text-[#5B6460]">Связано рядов</span>
          <span className="block text-xl font-bold mt-0.5 tabular-nums">
            {project.rows}
            {project.targetRows > 0 ? ` / ${project.targetRows}` : ''}
          </span>
        </div>
        <div className="rounded-lg border border-[#E3E0D8] p-3">
          <span className="block text-[11px] text-[#5B6460]">Секции / повторы</span>
          <span className="block text-xl font-bold mt-0.5 tabular-nums">
            {project.sections} / {project.repeats}
          </span>
        </div>
        <div className="rounded-lg border border-[#E3E0D8] p-3">
          <span className="block text-[11px] text-[#5B6460]">Время в работе</span>
          <span className="block text-lg font-bold mt-0.5 tabular-nums">
            {evenings > 0 ? pluralEvenings(evenings) : '—'}
          </span>
          {totalMinutes > 0 && (
            <span className="block text-[11px] text-[#5B6460]">{totalMinutes} мин.</span>
          )}
        </div>
        <div className="rounded-lg border border-[#E3E0D8] p-3">
          <span className="block text-[11px] text-[#5B6460]">Питомец</span>
          <span className="block text-sm font-semibold mt-0.5">{state.pet.name}</span>
          <span className="block text-[11px] text-[#5B6460]">
            {petSpecies} · ур. {project.startPetLevel} → {project.endPetLevel ?? project.startPetLevel}
          </span>
        </div>
      </section>

      <section className="rounded-lg border border-[#E3E0D8] p-4 space-y-1.5 text-sm">
        <h2 className="font-display text-lg font-semibold text-[#1E2522]">Пряжа и расход</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[13px]">
          <p>
            <span className="text-[#5B6460]">Марка:</span>{' '}
            <strong>{project.yarnBrand || linkedYarn?.brand || 'Не указана'}</strong>
          </p>
          <p>
            <span className="text-[#5B6460]">Цвет:</span>{' '}
            <strong>{project.yarnColor || linkedYarn?.colorName || 'Не указан'}</strong>
          </p>
          {linkedYarn && (
            <>
              <p>
                <span className="text-[#5B6460]">Состав:</span>{' '}
                {linkedYarn.composition || '—'}
              </p>
              <p>
                <span className="text-[#5B6460]">Лот / толщина:</span>{' '}
                {linkedYarn.dyeLot ? `лот ${linkedYarn.dyeLot} · ` : ''}
                {YARN_WEIGHTS[linkedYarn.weight].label}
              </p>
            </>
          )}
          <p>
            <span className="text-[#5B6460]">План по складу:</span>{' '}
            {project.plannedSkeins ? `${fmtNum(project.plannedSkeins)} мот.` : '—'}
          </p>
          <p>
            <span className="text-[#5B6460]">Списано со склада:</span>{' '}
            {project.yarnDeducted && project.deductedSkeins
              ? `${fmtNum(project.deductedSkeins)} мот.`
              : 'ещё не списано'}
          </p>
          {(project.estimatedGrams || project.estimatedMeters) && (
            <p className="sm:col-span-2">
              <span className="text-[#5B6460]">Расчётный расход:</span>{' '}
              {project.estimatedGrams ?? '—'} г / {project.estimatedMeters ?? '—'} м
            </p>
          )}
        </div>
      </section>

      {(project.story?.recipient ||
        project.story?.occasion ||
        project.story?.soundtrack ||
        project.story?.memory) && (
        <section className="rounded-lg border border-[#E3E0D8] p-4 space-y-1.5 text-[13px]">
          <h2 className="font-display text-lg font-semibold text-[#1E2522]">История вещи</h2>
          {project.story.recipient && (
            <p>
              <span className="text-[#5B6460]">Для кого:</span> {project.story.recipient}
            </p>
          )}
          {project.story.occasion && (
            <p>
              <span className="text-[#5B6460]">Повод / сезон:</span> {project.story.occasion}
            </p>
          )}
          {project.story.soundtrack && (
            <p>
              <span className="text-[#5B6460]">Фон:</span> {project.story.soundtrack}
            </p>
          )}
          {project.story.memory && (
            <p className="pt-1 font-display italic text-base text-[#1E2522]">
              «{project.story.memory}»
            </p>
          )}
        </section>
      )}

      {project.notes.trim() && (
        <section className="rounded-lg border border-[#E3E0D8] p-4 space-y-1.5">
          <h2 className="font-display text-lg font-semibold text-[#1E2522]">Заметки</h2>
          <p className="text-[13px] whitespace-pre-wrap leading-relaxed text-[#343E3A]">
            {project.notes}
          </p>
        </section>
      )}
    </article>
  );
}

function StashPrintCatalog({ state }: { state: AppState }) {
  const stash = state.yarnStash ?? [];
  let totalSkeins = 0;
  let totalGrams = 0;
  let totalMeters = 0;

  for (const item of stash) {
    const left = Math.max(0, item.skeinsTotal - item.skeinsUsed);
    totalSkeins += left;
    totalGrams += left * item.gramsPerSkein;
    totalMeters += left * item.metersPerSkein;
  }

  return (
    <article className="max-w-[740px] mx-auto font-sans text-[#1E2522] space-y-5">
      <header className="flex items-start justify-between border-b-2 border-[#2D6A56] pb-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#2D6A56] font-semibold">
            YarnMate · Каталог пряжи
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E2522]">
            Склад пряжи
          </h1>
        </div>
        <div className="text-right text-xs text-[#5B6460]">
          <p>Дата описи: {formatDateKey()}</p>
          <p className="mt-1 font-medium text-[#1E2522]">
            {stash.length} поз. · {fmtNum(Math.round(totalSkeins * 10) / 10)} мот. ·{' '}
            {Math.round(totalGrams)} г · {Math.round(totalMeters)} м
          </p>
        </div>
      </header>

      {stash.length === 0 ? (
        <p className="text-sm text-[#5B6460] py-8 text-center">Склад пока пуст.</p>
      ) : (
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-[#1E2522]/20 text-left text-[#5B6460]">
              <th className="py-2 pr-2 font-semibold">Пряжа и цвет</th>
              <th className="py-2 pr-2 font-semibold">Толщина / лот</th>
              <th className="py-2 pr-2 font-semibold">Состав</th>
              <th className="py-2 pr-2 font-semibold">Место</th>
              <th className="py-2 text-right font-semibold">Остаток</th>
            </tr>
          </thead>
          <tbody>
            {stash.map((item) => {
              const left = Math.max(0, Math.round((item.skeinsTotal - item.skeinsUsed) * 10) / 10);
              const grams = Math.round(left * item.gramsPerSkein);
              const meters = Math.round(left * item.metersPerSkein);
              return (
                <tr key={item.id} className="border-b border-[#E3E0D8] align-top">
                  <td className="py-2.5 pr-2">
                    <div className="flex items-start gap-2">
                      <span
                        className="mt-0.5 inline-block w-3.5 h-3.5 rounded-full border border-[#1E2522]/25 shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <div>
                        <p className="font-semibold text-[#1E2522]">{item.brand}</p>
                        <p className="text-[#5B6460]">{item.colorName || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-2 text-[#343E3A]">
                    <p>{YARN_WEIGHTS[item.weight].label}</p>
                    {item.dyeLot && <p className="text-[#5B6460]">лот {item.dyeLot}</p>}
                  </td>
                  <td className="py-2.5 pr-2 text-[#343E3A]">{item.composition || '—'}</td>
                  <td className="py-2.5 pr-2 text-[#5B6460]">{item.location || '—'}</td>
                  <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                    <p className={`font-semibold ${left > 0 ? 'text-[#2D6A56]' : 'text-[#9E473D]'}`}>
                      {fmtNum(left)} / {fmtNum(item.skeinsTotal)} мот.
                    </p>
                    <p className="text-[#5B6460]">
                      {grams} г · {meters} м
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </article>
  );
}

export function PrintSheet({ target, state }: PrintSheetProps) {
  if (!target) return null;
  return (
    <div className="kp-print-sheet">
      {target.kind === 'project' ? (
        <ProjectPrintPassport project={target.project} state={state} />
      ) : (
        <StashPrintCatalog state={state} />
      )}
    </div>
  );
}
