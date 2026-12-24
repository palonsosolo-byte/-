import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  estimateYarn,
  FRAME_CATALOG,
  GARMENT_SIZES,
  PET_CATALOG,
  PROJECT_TYPES,
  YARN_WEIGHTS,
} from '../data/catalog';
import { compressImageFile, getPhoto, savePhoto } from '../storage/idb';
import { formatDateKey } from '../storage/storage';
import {
  AppState,
  GarmentSize,
  Project,
  ProjectStatus,
  ProjectType,
  WallFrame,
  YarnStashItem,
  YarnWeight,
} from '../types/knitpet';
import { MiniMarkdown } from './MiniMarkdown';
import { YarnStashView } from './YarnStashView';
import {
  exportProjectPng,
  getProjectSessionStats,
  pluralEvenings,
} from '../utils/exportCards';

interface ProjectsViewProps {
  state: AppState;
  activeProject: Project | null;
  openCreateModalSignal: number;
  onSaveProject: (project: Project, isNew: boolean) => void;
  onDeleteProject: (id: string) => void;
  onSelectProjectAndCount: (id: string) => void;
  onSetProjectStatus: (
    id: string,
    status: ProjectStatus,
    deduction?: { stashItemId?: string; skeins?: number; returnToStash?: boolean }
  ) => void;
  onApplyYarnEstimate: (projectId: string, grams: number, meters: number) => void;
  onSaveYarn: (item: YarnStashItem, isNew: boolean) => void;
  onDeleteYarn: (id: string) => void;
  onAdjustYarnUsed: (id: string, deltaUsed: number) => void;
  onApplyYarnToProject: (item: YarnStashItem) => void;
  onPrintProject: (project: Project) => void;
  onPrintStash: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'В работе',
  paused: 'На паузе',
  done: 'Готово',
};

function ProjectPhotoThumb({
  photoId,
  alt,
  className = '',
}: {
  photoId?: string;
  alt: string;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!photoId) {
      setSrc(null);
      return;
    }
    getPhoto(photoId)
      .then((res) => {
        if (mounted) setSrc(res);
      })
      .catch(() => {
        if (mounted) setSrc(null);
      });
    return () => {
      mounted = false;
    };
  }, [photoId]);

  if (!src) {
    return (
      <div className={`knit-pattern-swatch flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 64" className="w-10 h-10 text-sage/60" fill="none">
          <circle cx="32" cy="34" r="18" stroke="currentColor" strokeWidth="2.5" />
          <path d="M18 30 Q32 20 46 30 M16 38 Q32 28 48 38" stroke="currentColor" strokeWidth="2" />
          <path d="M12 52 L52 12" stroke="#B87A2D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img src={src} alt={alt} referrerPolicy="no-referrer" className={`object-cover ${className}`} />
  );
}

export function ProjectsView({
  state,
  activeProject,
  openCreateModalSignal,
  onSaveProject,
  onDeleteProject,
  onSelectProjectAndCount,
  onSetProjectStatus,
  onApplyYarnEstimate,
  onSaveYarn,
  onDeleteYarn,
  onAdjustYarnUsed,
  onApplyYarnToProject,
  onPrintProject,
  onPrintStash,
  onNotify,
}: ProjectsViewProps) {
  const [subTab, setSubTab] = useState<'list' | 'stash' | 'calc' | 'wall'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [finishingProject, setFinishingProject] = useState<Project | null>(null);
  const [reopeningProject, setReopeningProject] = useState<Project | null>(null);
  const [finishDeductEnabled, setFinishDeductEnabled] = useState(true);
  const [finishYarnId, setFinishYarnId] = useState('');
  const [finishSkeins, setFinishSkeins] = useState('1');

  const [calcType, setCalcType] = useState<ProjectType>(activeProject?.type ?? 'sweater');
  const [calcSize, setCalcSize] = useState<GarmentSize>('m');
  const [calcNeedle, setCalcNeedle] = useState<number>(activeProject?.needleSize ?? 4.0);
  const [calcWeight, setCalcWeight] = useState<YarnWeight>('dk');
  const calcResult = estimateYarn(calcType, calcSize, calcNeedle, calcWeight);

  useEffect(() => {
    if (openCreateModalSignal > 0) {
      openNewProjectModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateModalSignal]);

  // Prevent background page scrolling while project modal is open and close on Escape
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

  const openNewProjectModal = () => {
    const startLvl = Math.max(
      1,
      Math.min(10, state.projects.length > 0 ? state.projects[0].endPetLevel ?? 1 : 1)
    );
    setIsNewModal(true);
    setSubmitAttempted(false);
    setEditing({
      id: `proj-${Date.now()}`,
      name: '',
      type: 'sweater',
      status: 'active',
      startDate: formatDateKey(),
      targetRows: 100,
      needleSize: 4.0,
      yarnBrand: '',
      yarnColor: '',
      notes: '',
      rows: 0,
      sections: 1,
      repeats: 1,
      sectionLabel: 'Секция',
      repeatLabel: 'Повтор',
      story: { recipient: '', occasion: '', soundtrack: '', memory: '' },
      reminders: [],
      photoIds: [],
      startPetLevel: startLvl,
      wallFrameId: state.pet.activeFrame,
      pdfIds: [],
      createdAt: Date.now(),
    });
  };

  const handlePhotoUpload = async (project: Project, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      const photoId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await savePhoto(photoId, dataUrl);
      const updated: Project = {
        ...project,
        photoIds: [...project.photoIds, photoId],
        coverPhotoId: photoId,
      };
      onSaveProject(updated, false);
      if (editing && editing.id === project.id) {
        setEditing(updated);
      }
      onNotify('Фото добавлено к проекту');
    } catch {
      onNotify('Не удалось сохранить фотографию');
    }
  };

  const handleShareWallCard = async (project: Project) => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1180;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frameId: WallFrame = state.pet.activeFrame;
    const frame = FRAME_CATALOG.find((f) => f.id === frameId) ?? FRAME_CATALOG[0];
    const { evenings } = getProjectSessionStats(project, state);

    ctx.fillStyle = '#F7F6F3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = frame.canvasStroke;
    ctx.lineWidth = frame.id === 'botanical' || frame.id === 'amber' ? 10 : 4;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    const photoData = project.coverPhotoId ? await getPhoto(project.coverPhotoId) : null;
    ctx.save();
    ctx.beginPath();
    ctx.rect(86, 86, 728, 540);
    ctx.clip();
    if (photoData) {
      const img = new Image();
      await new Promise<void>((res) => {
        img.onload = () => res();
        img.onerror = () => res();
        img.src = photoData;
      });
      const ratio = Math.max(728 / img.width, 540 / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, 86 + (728 - w) / 2, 86 + (540 - h) / 2, w, h);
    } else {
      ctx.fillStyle = '#EAE6DC';
      ctx.fillRect(86, 86, 728, 540);
      ctx.strokeStyle = 'rgba(45,106,86,0.22)';
      ctx.lineWidth = 3;
      for (let x = 100; x < 820; x += 48) {
        for (let y = 100; y < 620; y += 48) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#2D6A56';
      ctx.font = '600 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(PROJECT_TYPES[project.type].label, 450, 366);
    }
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E2522';
    ctx.font = '700 42px Georgia, serif';
    ctx.fillText(project.name.slice(0, 34), 86, 700);

    ctx.fillStyle = '#5B6460';
    ctx.font = '500 22px system-ui, sans-serif';
    const storyLine = [
      project.story?.recipient ? `Для: ${project.story.recipient}` : '',
      evenings > 0 ? pluralEvenings(evenings) : '',
      `Спицы ${project.needleSize} мм`,
    ]
      .filter(Boolean)
      .join(' · ');
    ctx.fillText(storyLine, 86, 744);

    if (project.story?.memory) {
      ctx.fillStyle = '#1E2522';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(`«${project.story.memory.slice(0, 48)}»`, 86, 796);
    }

    const growth = Math.max(0, (project.endPetLevel ?? project.startPetLevel) - project.startPetLevel);
    ctx.fillStyle = '#2D6A56';
    ctx.font = '700 52px system-ui, sans-serif';
    ctx.fillText(`${project.rows} рядов`, 86, 900);

    ctx.fillStyle = '#B87A2D';
    ctx.font = '700 38px system-ui, sans-serif';
    ctx.fillText(`+${growth} ур. питомца`, 86, 962);

    ctx.fillStyle = '#5B6460';
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText(`Связано вместе с ${state.pet.name} · YarnMate`, 86, 1068);

    const petMeta = PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];
    const petImg = new Image();
    petImg.crossOrigin = 'anonymous';
    await new Promise<void>((res) => {
      petImg.onload = () => res();
      petImg.onerror = () => res();
      petImg.src = petMeta.image;
    });
    if (petImg.complete && petImg.naturalWidth > 0) {
      ctx.save();
      ctx.fillStyle = '#F7F6F3';
      ctx.beginPath();
      ctx.arc(715, 960, 104, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();
      ctx.drawImage(petImg, 611, 856, 208, 208);
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = `yarnmate-${project.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onNotify('Открытка со стены работ скачана');
  };

  const filteredProjects = state.projects.filter((p) =>
    statusFilter === 'all' ? true : p.status === statusFilter
  );

  const finishedProjects = state.projects.filter((p) => p.status === 'done');
  const activeFrame = FRAME_CATALOG.find((f) => f.id === state.pet.activeFrame) ?? FRAME_CATALOG[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-muted self-start">
          {([
            ['list', 'Мои проекты'],
            ['stash', `Склад пряжи (${(state.yarnStash ?? []).length})`],
            ['calc', 'Калькулятор'],
            ['wall', `Стена работ (${finishedProjects.length})`],
          ] as const).map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                subTab === key
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {subTab === 'list' && (
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
              aria-label="Фильтр по статусу"
              className="px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="all">Все статусы</option>
              <option value="active">В работе</option>
              <option value="paused">На паузе</option>
              <option value="done">Готово</option>
            </select>

            <button
              type="button"
              onClick={openNewProjectModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage text-white text-xs sm:text-sm font-medium hover:bg-sage-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Новый проект
            </button>
          </div>
        )}
      </div>

      {/* PROJECTS LIST */}
      {subTab === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => {
            const pct =
              project.targetRows > 0
                ? Math.min(100, Math.round((project.rows / project.targetRows) * 100))
                : 0;
            const isCurrent = state.activeProjectId === project.id;

            return (
              <article
                key={project.id}
                className={`rounded-2xl border bg-surface overflow-hidden flex flex-col justify-between transition-colors ${
                  isCurrent ? 'border-sage/60' : 'border-hairline'
                }`}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden">
                    <ProjectPhotoThumb
                      photoId={project.coverPhotoId}
                      alt={project.name}
                      className="w-full h-full"
                    />
                    <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface/92 backdrop-blur-xs text-xs font-medium text-ink shadow-xs hover:bg-surface cursor-pointer">
                      <Camera className="w-3.5 h-3.5" />
                      Фото
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handlePhotoUpload(project, f);
                        }}
                      />
                    </label>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-xs text-ink-muted">
                          {PROJECT_TYPES[project.type].label}
                          <span aria-hidden="true"> · </span>
                          {STATUS_LABELS[project.status]}
                          <span aria-hidden="true"> · </span>
                          Спицы {project.needleSize} мм
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewModal(false);
                          setEditing({ ...project, story: { ...(project.story ?? {}) } });
                        }}
                        aria-label="Редактировать проект"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer shrink-0"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 text-xs text-ink-muted space-y-0.5">
                      {(project.yarnBrand || project.yarnColor) && (
                        <p>
                          Пряжа: <span className="text-ink">{project.yarnBrand}</span>
                          {project.yarnColor ? ` (${project.yarnColor})` : ''}
                          {project.yarnDeducted && project.deductedSkeins
                            ? ` · списано ${project.deductedSkeins} мот.`
                            : project.plannedSkeins
                              ? ` · план ${project.plannedSkeins} мот.`
                              : ''}
                        </p>
                      )}
                      {project.story?.recipient && (
                        <p>
                          Для кого: <span className="text-ink">{project.story.recipient}</span>
                          {project.story.occasion ? ` · ${project.story.occasion}` : ''}
                        </p>
                      )}
                      {(project.estimatedGrams || project.actualGrams) && (
                        <p className="tabular-nums">
                          Расход: {project.actualGrams ?? 0} г факт / {project.estimatedGrams ?? '—'} г расчёт
                          {project.estimatedMeters ? ` (${project.estimatedMeters} м)` : ''}
                        </p>
                      )}
                      <p className="tabular-nums">Старт: {project.startDate}</p>
                    </div>

                    {project.targetRows > 0 && (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-ink-muted">Прогресс</span>
                          <span className="font-mono font-medium text-ink tabular-nums">
                            {project.rows} / {project.targetRows} р. ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                          <div className="h-full bg-sage" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}

                    {project.notes && (
                      <div className="mt-4 pt-3 border-t border-hairline">
                        <MiniMarkdown text={project.notes} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-hairline bg-surface-alt flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProjectAndCount(project.id)}
                      className="px-3.5 py-2 rounded-lg bg-sage text-white text-xs font-medium hover:bg-sage-hover transition-colors cursor-pointer"
                    >
                      {isCurrent ? 'Открыть счётчик' : 'Считать здесь'}
                    </button>
                    {project.status !== 'done' ? (
                      <button
                        type="button"
                        onClick={() => {
                          const stash = state.yarnStash ?? [];
                          if (stash.length > 0 && !project.yarnDeducted) {
                            const linked = project.stashItemId
                              ? stash.find((y) => y.id === project.stashItemId)
                              : undefined;
                            const fallback = linked ?? stash.find((y) => y.skeinsTotal - y.skeinsUsed > 0) ?? stash[0];
                            setFinishDeductEnabled(Boolean(linked));
                            setFinishYarnId(fallback?.id ?? '');
                            setFinishSkeins(String(project.plannedSkeins ?? 1));
                            setFinishingProject(project);
                          } else {
                            onSetProjectStatus(project.id, 'done');
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-sage" />
                        Завершить
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (project.yarnDeducted && (project.deductedSkeins ?? 0) > 0) {
                            setReopeningProject(project);
                          } else {
                            onSetProjectStatus(project.id, 'active');
                          }
                        }}
                        className="px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
                      >
                        В работу
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        exportProjectPng(project, state).then(() =>
                          onNotify('Карточка проекта сохранена в PNG')
                        );
                      }}
                      title="Скачать карточку PNG"
                      aria-label="Скачать карточку PNG"
                      className="inline-flex items-center gap-1 px-2 h-8 rounded-lg border border-hairline bg-surface text-[11px] font-medium text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrintProject(project)}
                      title="Сохранить паспорт в PDF"
                      aria-label="Сохранить паспорт в PDF"
                      className="inline-flex items-center gap-1 px-2 h-8 rounded-lg border border-hairline bg-surface text-[11px] font-medium text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF
                    </button>
                    {state.projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label="Удалить проект"
                        className="p-2 rounded-lg text-ink-muted hover:text-rust hover:bg-surface-muted cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* YARN CALCULATOR */}
      {subTab === 'stash' && (
        <YarnStashView
          stash={state.yarnStash ?? []}
          projects={state.projects}
          activeProject={activeProject}
          onSaveYarn={onSaveYarn}
          onDeleteYarn={onDeleteYarn}
          onAdjustUsed={onAdjustYarnUsed}
          onApplyToProject={onApplyYarnToProject}
          onPrintStash={onPrintStash}
        />
      )}

      {subTab === 'calc' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
                <Calculator className="w-5 h-5 text-sage" />
                Калькулятор пряжи
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Быстрая оценка расхода в граммах и метрах с запасом 5–10% на образец и швы.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Тип изделия</span>
                <select
                  value={calcType}
                  onChange={(e) => setCalcType(e.target.value as ProjectType)}
                  className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                >
                  {Object.entries(PROJECT_TYPES).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Размер</span>
                <select
                  value={calcSize}
                  onChange={(e) => setCalcSize(e.target.value as GarmentSize)}
                  className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                >
                  {Object.entries(GARMENT_SIZES).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Толщина пряжи</span>
                <select
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value as YarnWeight)}
                  className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                >
                  {Object.entries(YARN_WEIGHTS).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label} (~{info.metersPer100g} м/100 г)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  Номер спиц: {calcNeedle.toFixed(1)} мм
                </span>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={calcNeedle}
                  onChange={(e) => setCalcNeedle(parseFloat(e.target.value))}
                  className="mt-4 w-full accent-sage"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <h3 className="font-display text-xl font-semibold text-ink">Ориентировочный расход</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-sage-soft p-4">
                <span className="text-xs text-sage font-medium">Вес</span>
                <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                  {calcResult.grams} г
                </p>
              </div>
              <div className="rounded-xl bg-amber-soft p-4">
                <span className="text-xs text-amber-ink font-medium">Метраж</span>
                <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                  {calcResult.meters} м
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-sm text-ink-muted tabular-nums border-t border-hairline pt-4">
              <p>
                Стандартные мотки по 50 г:{' '}
                <strong className="text-ink">{calcResult.skeins50g} шт.</strong>
              </p>
              <p>
                Пасмы / мотки по 100 г:{' '}
                <strong className="text-ink">{calcResult.skeins100g} шт.</strong>
              </p>
            </div>

            {activeProject && (
              <button
                type="button"
                onClick={() => {
                  onApplyYarnEstimate(activeProject.id, calcResult.grams, calcResult.meters);
                  onNotify(`Расчёт записан в «${activeProject.name}»`);
                }}
                className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover transition-colors cursor-pointer"
              >
                Записать в «{activeProject.name}»
              </button>
            )}
          </div>
        </section>
      )}

      {/* WALL OF WORKS WITH PIECE STORY */}
      {subTab === 'wall' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Стена готовых работ
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Рамка: {activeFrame.name}. Каждая вещь хранит свою историю — для кого она связана и сколько вечеров провела на спицах.
              </p>
            </div>
          </div>

          {finishedProjects.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
              <p className="text-sm text-ink-muted">
                Когда вы отметите первый проект статусом «Готово», он появится здесь на вашей стене достижений.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {finishedProjects.map((proj) => {
                const lvlGrowth = Math.max(
                  0,
                  (proj.endPetLevel ?? proj.startPetLevel) - proj.startPetLevel
                );
                const { evenings, totalMinutes } = getProjectSessionStats(proj, state);
                return (
                  <article
                    key={proj.id}
                    className={`rounded-2xl p-4 flex flex-col justify-between transition-colors ${activeFrame.borderClass}`}
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                        <ProjectPhotoThumb
                          photoId={proj.coverPhotoId}
                          alt={proj.name}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="mt-4 flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                          {proj.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditing({ ...proj, story: { ...(proj.story ?? {}) } });
                          }}
                          aria-label="Редактировать историю вещи"
                          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-ink-muted tabular-nums">
                        {PROJECT_TYPES[proj.type].label} · {proj.rows} р. · Питомец +{lvlGrowth} ур.
                      </p>

                      {/* Piece Story details */}
                      <div className="mt-3 pt-3 border-t border-hairline space-y-1 text-xs">
                        <p className="text-ink-muted tabular-nums">
                          {evenings > 0 ? pluralEvenings(evenings) : 'Завершен'}
                          {totalMinutes > 0 ? ` · ${totalMinutes} мин за спицами` : ''}
                        </p>
                        {proj.story?.recipient && (
                          <p className="text-ink">
                            Для кого: <span className="font-medium">{proj.story.recipient}</span>
                            {proj.story.occasion ? ` · ${proj.story.occasion}` : ''}
                          </p>
                        )}
                        {proj.story?.soundtrack && (
                          <p className="text-ink-muted">Фон: {proj.story.soundtrack}</p>
                        )}
                        {proj.story?.memory && (
                          <p className="pt-1 font-display italic text-sm text-ink/90 leading-relaxed">
                            «{proj.story.memory}»
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleShareWallCard(proj)}
                        className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface-alt text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Открытка PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrintProject(proj)}
                        className="min-h-[42px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface-alt text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber" />
                        PDF
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Edit / Create Project Modal (scrollable body with pinned header & footer) */}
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
              if (!editing.name.trim() || !editing.needleSize || editing.needleSize <= 0) {
                return;
              }
              onSaveProject({ ...editing, name: editing.name.trim() }, isNewModal);
              setEditing(null);
              setSubmitAttempted(false);
            }}
            className="w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col rounded-2xl border border-hairline bg-surface shadow-xl overflow-hidden"
          >
            <div className="shrink-0 flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-hairline">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {isNewModal ? 'Новый проект' : 'Редактировать проект'}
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
                  Название <span className="text-amber font-semibold">*</span>
                  {isNewModal && !editing.name.trim() && (
                    <span className="ml-2 text-amber font-normal">обязательно</span>
                  )}
                </span>
                <input
                  required
                  autoFocus={isNewModal}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Например: Носки с жаккардом"
                  aria-invalid={submitAttempted && !editing.name.trim()}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink transition-colors focus:outline-none ${
                    !editing.name.trim() && (isNewModal || submitAttempted)
                      ? submitAttempted
                        ? 'border-rust bg-amber-soft/50 ring-2 ring-rust/25'
                        : 'border-amber bg-amber-soft/45 ring-2 ring-amber/20'
                      : 'border-sage/60 bg-surface-alt focus:ring-2 focus:ring-sage/30'
                  }`}
                />
                {submitAttempted && !editing.name.trim() && (
                  <span className="mt-1 block text-xs text-rust">
                    Пожалуйста, укажите название проекта.
                  </span>
                )}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink">
                  Тип изделия <span className="text-amber font-semibold">*</span>
                </span>
                <select
                  value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value as ProjectType })}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink transition-colors ${
                    isNewModal ? 'border-sage/60 bg-sage-soft/35' : 'border-hairline bg-surface-alt'
                  }`}
                >
                  {Object.entries(PROJECT_TYPES).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Статус</span>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                >
                  <option value="active">В работе</option>
                  <option value="paused">На паузе</option>
                  <option value="done">Готово</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Целевое число рядов</span>
                <input
                  type="number"
                  min={0}
                  value={editing.targetRows}
                  onChange={(e) =>
                    setEditing({ ...editing, targetRows: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink">
                  Номер спиц (мм) <span className="text-amber font-semibold">*</span>
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={1}
                  max={20}
                  value={editing.needleSize}
                  onChange={(e) =>
                    setEditing({ ...editing, needleSize: parseFloat(e.target.value) || 0 })
                  }
                  aria-invalid={submitAttempted && (!editing.needleSize || editing.needleSize <= 0)}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink tabular-nums transition-colors ${
                    !editing.needleSize || editing.needleSize <= 0
                      ? 'border-rust bg-amber-soft/50 ring-2 ring-rust/25'
                      : isNewModal
                        ? 'border-sage/60 bg-sage-soft/35'
                        : 'border-hairline bg-surface-alt'
                  }`}
                />
                {submitAttempted && (!editing.needleSize || editing.needleSize <= 0) && (
                  <span className="mt-1 block text-xs text-rust">
                    Укажите размер спиц (от 1 до 20 мм).
                  </span>
                )}
              </label>

              {(state.yarnStash ?? []).length > 0 && (
                <>
                  <label className="block">
                    <span className="text-xs font-medium text-ink-muted">Пряжа со склада</span>
                    <select
                      value={editing.stashItemId ?? ''}
                      onChange={(e) => {
                        const id = e.target.value;
                        const found = (state.yarnStash ?? []).find((y) => y.id === id);
                        setEditing({
                          ...editing,
                          stashItemId: id || undefined,
                          yarnBrand: found ? found.brand : editing.yarnBrand,
                          yarnColor: found ? found.colorName : editing.yarnColor,
                        });
                      }}
                      className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                    >
                      <option value="">Не выбрано со склада</option>
                      {(state.yarnStash ?? []).map((y) => {
                        const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                        return (
                          <option key={y.id} value={y.id}>
                            {y.brand} {y.colorName ? `(${y.colorName})` : ''} · ост. {left} мот.
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-ink-muted">План, мотков</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={editing.plannedSkeins ?? ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setEditing({
                          ...editing,
                          plannedSkeins: Number.isFinite(val) && val >= 0 ? val : undefined,
                        });
                      }}
                      placeholder="Например: 5"
                      className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                    />
                  </label>
                </>
              )}

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Марка пряжи</span>
                <input
                  value={editing.yarnBrand}
                  onChange={(e) => setEditing({ ...editing, yarnBrand: e.target.value })}
                  placeholder="Drops, Alize, Lana Grossa…"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Цвет пряжи</span>
                <input
                  value={editing.yarnColor}
                  onChange={(e) => setEditing({ ...editing, yarnColor: e.target.value })}
                  placeholder="Шалфейный (43)"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              {/* Piece Story block */}
              <div className="sm:col-span-2 pt-3 border-t border-hairline space-y-3">
                <span className="block text-xs font-semibold text-ink">
                  История вещи (показывается на стене работ)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={editing.story?.recipient ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), recipient: e.target.value },
                      })
                    }
                    placeholder="Для кого связано (маме, себе…)"
                    className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <input
                    value={editing.story?.occasion ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), occasion: e.target.value },
                      })
                    }
                    placeholder="Повод или сезон (к зиме, на ДР)"
                    className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <input
                    value={editing.story?.soundtrack ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), soundtrack: e.target.value },
                      })
                    }
                    placeholder="Что слушала/смотрела пока вязала"
                    className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <textarea
                    rows={2}
                    value={editing.story?.memory ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), memory: e.target.value },
                      })
                    }
                    placeholder="Короткое воспоминание на память…"
                    className="sm:col-span-2 p-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                </div>
              </div>

              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink-muted">
                  Заметки (поддерживается Markdown: **жирный**, *курсив*, - список)
                </span>
                <textarea
                  rows={3}
                  value={editing.notes}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  placeholder="Плотность вязания, изменения по длине, наблюдения…"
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

      {/* Finish project + optional stash deduction modal */}
      {finishingProject && (() => {
        const stash = state.yarnStash ?? [];
        const selectedYarn = stash.find((y) => y.id === finishYarnId);
        const available = selectedYarn
          ? Math.max(0, Math.round((selectedYarn.skeinsTotal - selectedYarn.skeinsUsed) * 10) / 10)
          : 0;
        const parsedSkeins = Math.max(0, parseFloat(finishSkeins) || 0);

        return (
          <div
            onClick={() => setFinishingProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
            >
              <h3 className="font-display text-xl font-semibold text-ink">
                Завершить «{finishingProject.name}»?
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Проект перейдёт на Стену работ со статусом «Готово».
              </p>

              <div className="mt-4 pt-4 border-t border-hairline space-y-3">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={finishDeductEnabled}
                    onChange={(e) => setFinishDeductEnabled(e.target.checked)}
                    className="w-4 h-4 accent-sage"
                  />
                  <span>Списать мотки со склада</span>
                </label>

                {finishDeductEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={finishYarnId}
                      onChange={(e) => setFinishYarnId(e.target.value)}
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
                      value={finishSkeins}
                      onChange={(e) => setFinishSkeins(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-xs text-ink tabular-nums"
                    />
                    {selectedYarn && (
                      <p className="sm:col-span-3 text-[11px] text-ink-muted tabular-nums">
                        В наличии: {available} мот.
                        {parsedSkeins > available ? ` · спишется максимум ${available} мот.` : ''}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFinishingProject(null)}
                  className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetProjectStatus(
                      finishingProject.id,
                      'done',
                      finishDeductEnabled && finishYarnId && parsedSkeins > 0
                        ? { stashItemId: finishYarnId, skeins: parsedSkeins }
                        : undefined
                    );
                    setFinishingProject(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
                >
                  Завершить
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {reopeningProject && (
        <div
          onClick={() => setReopeningProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
          >
            <h3 className="font-display text-xl font-semibold text-ink">
              Вернуть «{reopeningProject.name}» в работу?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              При завершении было списано{' '}
              <strong className="text-ink tabular-nums">
                {reopeningProject.deductedSkeins} мот.
              </strong>{' '}
              со склада пряжи. Вернуть их в остаток?
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(reopeningProject.id, 'active', { returnToStash: true });
                  setReopeningProject(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Вернуть в работу и вернуть {reopeningProject.deductedSkeins} мот.
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(reopeningProject.id, 'active');
                  setReopeningProject(null);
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
