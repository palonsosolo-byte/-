import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Minus,
  MoveVertical,
  PenTool,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { BUILTIN_PATTERN_ID } from '../data/catalog';
import {
  deleteAnnotation,
  deletePdfBinary,
  getAnnotation,
  getPdfBinary,
  saveAnnotation,
  savePdfBinary,
} from '../storage/idb';
import { AppState, CounterKind, CustomChart, PdfMeta, Project } from '../types/knitpet';
import { ChartEditor, CustomChartPreviewSvg } from './ChartEditor';

interface PatternsViewProps {
  state: AppState;
  activeProject: Project | null;
  onChangeCounter: (kind: CounterKind, delta: number) => void;
  onAddPdfMeta: (meta: PdfMeta) => void;
  onUpdatePdfMeta: (meta: PdfMeta) => void;
  onDeletePdfMeta: (id: string) => void;
  onSaveCustomChart: (chart: CustomChart) => void;
  onDeleteCustomChart: (id: string) => void;
  onSelectPattern: (id: string | null) => void;
  onNotify: (msg: string) => void;
}

const BRUSH_COLORS = [
  { hex: '#2D6A56', label: 'Шалфей' },
  { hex: '#B87A2D', label: 'Янтарь' },
  { hex: '#9E473D', label: 'Бордо' },
  { hex: '#1E2522', label: 'Уголь' },
];

const BRUSH_SIZES = [2, 4, 8];

function BuiltinCableChart() {
  const rows = 20;
  const cols = 16;
  return (
    <div className="w-full bg-white p-4 sm:p-6 select-none">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h4 className="font-display text-lg font-semibold text-[#1E2522]">
            Схема: Жгут и жемчужный узор (пример)
          </h4>
          <p className="text-xs text-[#5B6460]">
            Раппорт 16 петель × 20 рядов · читается снизу вверх
          </p>
        </div>
        <span className="font-mono text-xs text-[#5B6460]">1–20 р.</span>
      </div>

      <svg
        viewBox="0 0 640 720"
        className="w-full h-auto border border-[#D5D0C3] bg-white"
        aria-label="Схема вязания косы"
      >
        {Array.from({ length: rows }).map((_, rIdx) => {
          const rowNum = rows - rIdx;
          const y = rIdx * 34 + 10;
          const isCableRow = rowNum % 6 === 3;
          return (
            <g key={rowNum}>
              <text
                x="18"
                y={y + 22}
                textAnchor="middle"
                fontSize="12"
                fontFamily="IBM Plex Mono, monospace"
                fill={rowNum % 2 === 1 ? '#1E2522' : '#7A837E'}
              >
                {rowNum}
              </text>
              {Array.from({ length: cols }).map((__, cIdx) => {
                const x = cIdx * 34 + 42;
                const isCenterCable = cIdx >= 5 && cIdx <= 10;
                const isPurlBorder =
                  cIdx === 0 || cIdx === 1 || cIdx === 14 || cIdx === 15 || cIdx === 4 || cIdx === 11;
                const fill =
                  isCableRow && isCenterCable ? '#E8F1ED' : isPurlBorder ? '#F7F6F3' : '#FFFFFF';
                const isSeedDot =
                  (cIdx === 2 || cIdx === 3 || cIdx === 12 || cIdx === 13) && (rowNum + cIdx) % 2 === 0;
                return (
                  <g key={cIdx}>
                    <rect
                      x={x}
                      y={y}
                      width="34"
                      height="34"
                      fill={fill}
                      stroke="#DCD8CE"
                      strokeWidth="1"
                    />
                    {isPurlBorder && <circle cx={x + 17} cy={y + 17} r="3" fill="#5B6460" />}
                    {isSeedDot && (
                      <line x1={x + 9} y1={y + 17} x2={x + 25} y2={y + 17} stroke="#2D6A56" strokeWidth="2.2" />
                    )}
                    {!isPurlBorder && !isSeedDot && !isCenterCable && (
                      <line x1={x + 17} y1={y + 8} x2={x + 17} y2={y + 26} stroke="#8C9690" strokeWidth="1.6" />
                    )}
                    {isCenterCable && !isCableRow && (
                      <path
                        d={`M${x + 11} ${y + 24} L${x + 17} ${y + 9} L${x + 23} ${y + 24}`}
                        stroke="#2D6A56"
                        strokeWidth="1.8"
                        fill="none"
                      />
                    )}
                  </g>
                );
              })}

              {isCableRow && (
                <g>
                  <rect
                    x={42 + 5 * 34}
                    y={y}
                    width={6 * 34}
                    height="34"
                    fill="#E8F1ED"
                    stroke="#2D6A56"
                    strokeWidth="1.5"
                  />
                  <path
                    d={`M${42 + 5 * 34 + 6} ${y + 30} L${42 + 8 * 34} ${y + 4}`}
                    stroke="#2D6A56"
                    strokeWidth="2.4"
                  />
                  <path
                    d={`M${42 + 11 * 34 - 6} ${y + 30} L${42 + 8 * 34} ${y + 4}`}
                    stroke="#B87A2D"
                    strokeWidth="2.4"
                  />
                  <text
                    x={42 + 8 * 34}
                    y={y + 24}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#1E2522"
                    fontFamily="Manrope, sans-serif"
                  >
                    C6F
                  </text>
                </g>
              )}

              <text
                x={42 + cols * 34 + 22}
                y={y + 22}
                textAnchor="middle"
                fontSize="12"
                fontFamily="IBM Plex Mono, monospace"
                fill={rowNum % 2 === 1 ? '#1E2522' : '#7A837E'}
              >
                {rowNum}
              </text>
            </g>
          );
        })}

        <g transform="translate(42, 698)">
          <circle cx="8" cy="4" r="3" fill="#5B6460" />
          <text x="18" y="8" fontSize="11" fill="#5B6460" fontFamily="Manrope, sans-serif">
            изнаночная
          </text>
          <line x1="112" y1="4" x2="128" y2="4" stroke="#2D6A56" strokeWidth="2.2" />
          <text x="136" y="8" fontSize="11" fill="#5B6460" fontFamily="Manrope, sans-serif">
            лицевая
          </text>
          <text x="206" y="8" fontSize="11" fontWeight="600" fill="#2D6A56" fontFamily="Manrope, sans-serif">
            C6F — перекрестить 6 п. влево
          </text>
        </g>
      </svg>
    </div>
  );
}

export function PatternsView({
  state,
  activeProject,
  onChangeCounter,
  onAddPdfMeta,
  onUpdatePdfMeta,
  onDeletePdfMeta,
  onSaveCustomChart,
  onDeleteCustomChart,
  onSelectPattern,
  onNotify,
}: PatternsViewProps) {
  const [subTab, setSubTab] = useState<'viewer' | 'editor'>('viewer');

  const projectMetas = state.pdfMetas.filter((m) =>
    activeProject ? m.projectId === activeProject.id : true
  );
  const currentMeta =
    projectMetas.find((m) => m.id === state.activePatternId) ?? null;
  const currentCustomChart =
    state.customCharts.find((c) => c.id === state.activePatternId) ?? null;
  const activeKey = currentMeta
    ? currentMeta.id
    : currentCustomChart
      ? currentCustomChart.id
      : BUILTIN_PATTERN_ID;

  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const [highlightY, setHighlightY] = useState(currentMeta?.highlightY ?? 76);
  const [highlightHeight, setHighlightHeight] = useState(currentMeta?.highlightHeight ?? 6);
  const [autoAdvance, setAutoAdvance] = useState(currentMeta?.autoAdvance ?? true);
  const [draggingBand, setDraggingBand] = useState(false);

  const [drawMode, setDrawMode] = useState(false);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState(4);
  const [eraser, setEraser] = useState(false);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const lastRowRef = useRef<number>(activeProject?.rows ?? 0);

  useEffect(() => {
    setPageNum(1);
    setHighlightY(currentMeta?.highlightY ?? 76);
    setHighlightHeight(currentMeta?.highlightHeight ?? 6);
    setAutoAdvance(currentMeta?.autoAdvance ?? true);
    setPdfError(null);
  }, [activeKey, currentMeta]);

  useEffect(() => {
    const currentRows = activeProject?.rows ?? 0;
    if (autoAdvance && currentRows > lastRowRef.current) {
      const step = Math.max(2.5, highlightHeight * 0.72);
      setHighlightY((prev) => Math.max(4, prev - step));
    }
    lastRowRef.current = currentRows;
  }, [activeProject?.rows, autoAdvance, highlightHeight]);

  useEffect(() => {
    let cancelled = false;
    setImageUrl(null);
    setPdfError(null);

    if (!currentMeta) {
      setTotalPages(1);
      return;
    }

    (async () => {
      const binary = await getPdfBinary(currentMeta.id);
      if (cancelled || !binary) {
        if (!cancelled) setPdfError('Файл схемы не найден в локальной памяти устройства.');
        return;
      }

      if (currentMeta.mimeType.startsWith('image/')) {
        const blob = new Blob([binary], { type: currentMeta.mimeType });
        const url = URL.createObjectURL(blob);
        if (!cancelled) {
          setImageUrl(url);
          setTotalPages(1);
        }
        return;
      }

      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.mjs',
          import.meta.url
        ).toString();
        const loadingTask = pdfjs.getDocument({ data: binary.slice(0) });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        setTotalPages(pdf.numPages);
        const safePage = Math.min(Math.max(1, pageNum), pdf.numPages);
        const page = await pdf.getPage(safePage);
        const viewport = page.getViewport({ scale: 1.8 });
        const canvas = pdfCanvasRef.current;
        if (!canvas) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport, canvas } as unknown as Parameters<typeof page.render>[0]).promise;
      } catch {
        if (!cancelled) {
          setPdfError('Не удалось отрисовать PDF. Попробуйте загрузить схему как PNG/JPG или другой PDF.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentMeta, pageNum]);

  useEffect(() => {
    if (subTab !== 'viewer') return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const annKey = `${activeKey}:p${pageNum}`;
    getAnnotation(annKey).then((dataUrl) => {
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = dataUrl;
    });
  }, [activeKey, pageNum, subTab]);

  const persistHighlight = (y: number, h: number, auto: boolean) => {
    if (currentMeta) {
      onUpdatePdfMeta({ ...currentMeta, highlightY: y, highlightHeight: h, autoAdvance: auto });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeProject) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      onNotify('Поддерживаются файлы PDF, PNG и JPG');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const id = `pdf-${Date.now()}`;
      await savePdfBinary(id, buffer);
      const meta: PdfMeta = {
        id,
        projectId: activeProject.id,
        name: file.name,
        mimeType: isPdf ? 'application/pdf' : file.type,
        pageCount: 1,
        highlightY: 75,
        highlightHeight: 6,
        autoAdvance: true,
        addedAt: Date.now(),
      };
      onAddPdfMeta(meta);
      onSelectPattern(id);
      setSubTab('viewer');
      onNotify(`Схема «${file.name}» сохранена на устройстве`);
    } catch {
      onNotify('Не удалось сохранить файл схемы');
    }
    e.target.value = '';
  };

  const updateBandFromClientY = (clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientY - rect.top) / rect.height) * 100 - highlightHeight / 2;
    const clamped = Math.max(0, Math.min(100 - highlightHeight, pct));
    setHighlightY(clamped);
    return clamped;
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPtRef.current = getCanvasPoint(e);
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode || !isDrawingRef.current || !lastPtRef.current) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = eraser ? brushSize * 4 : brushSize * 1.4;
    if (eraser) {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = brushColor;
    }
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  };

  const handleDrawEnd = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPtRef.current = null;
    const canvas = drawCanvasRef.current;
    if (canvas) {
      saveAnnotation(`${activeKey}:p${pageNum}`, canvas.toDataURL('image/png'));
    }
  };

  const handleClearDrawings = async () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    await deleteAnnotation(`${activeKey}:p${pageNum}`);
    onNotify('Пометки на странице очищены');
  };

  const handleDeleteCurrentPdf = async () => {
    if (!currentMeta) return;
    await deletePdfBinary(currentMeta.id);
    await deleteAnnotation(`${currentMeta.id}:p${pageNum}`);
    onDeletePdfMeta(currentMeta.id);
    onSelectPattern(null);
    onNotify('Файл схемы удалён');
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation: PDF Viewer vs Grid Chart Editor */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-muted">
        <button
          type="button"
          onClick={() => setSubTab('viewer')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            subTab === 'viewer'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Просмотр и подсветка
        </button>
        <button
          type="button"
          onClick={() => setSubTab('editor')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            subTab === 'editor'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Конструктор по клеточкам ({state.customCharts.length})
        </button>
      </div>

      {subTab === 'editor' ? (
        <ChartEditor
          charts={state.customCharts}
          activeProjectId={activeProject?.id ?? null}
          onSaveChart={onSaveCustomChart}
          onDeleteChart={onDeleteCustomChart}
          onOpenInCompanion={(chartId) => {
            onSelectPattern(chartId);
            setSubTab('viewer');
          }}
          onNotify={onNotify}
        />
      ) : (
        <>
          <div className="rounded-2xl border border-hairline bg-surface p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <select
                  value={activeKey}
                  onChange={(e) =>
                    onSelectPattern(e.target.value === BUILTIN_PATTERN_ID ? null : e.target.value)
                  }
                  aria-label="Выбор схемы"
                  className="min-h-[40px] px-3 rounded-lg border border-hairline bg-surface-alt text-sm font-medium text-ink max-w-[280px] truncate cursor-pointer"
                >
                  <option value={BUILTIN_PATTERN_ID}>Пример: Жгут и жемчужный узор</option>
                  {state.customCharts.length > 0 && (
                    <optgroup label="Мои схемы по клеточкам">
                      {state.customCharts.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.name} ({ch.width}×{ch.height})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {projectMetas.length > 0 && (
                    <optgroup label="Загруженные PDF и фото">
                      {projectMetas.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>

                <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-sage text-white text-xs font-medium hover:bg-sage-hover transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Загрузить PDF / фото
                  <input
                    type="file"
                    accept="application/pdf,image/png,image/jpeg,image/webp"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                {currentMeta && (
                  <button
                    type="button"
                    onClick={handleDeleteCurrentPdf}
                    aria-label="Удалить схему"
                    className="min-h-[40px] px-2.5 rounded-lg border border-hairline text-ink-muted hover:text-rust hover:bg-surface-muted cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-ink-muted cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoAdvance}
                    onChange={(e) => {
                      setAutoAdvance(e.target.checked);
                      persistHighlight(highlightY, highlightHeight, e.target.checked);
                    }}
                    className="accent-sage"
                  />
                  Сдвигать полосу при +1
                </label>

                <button
                  type="button"
                  onClick={() => setDrawMode((v) => !v)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    drawMode
                      ? 'bg-ink text-canvas'
                      : 'border border-hairline bg-surface text-ink hover:bg-surface-muted'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  {drawMode ? 'Рисование вкл.' : 'Пометки'}
                </button>
              </div>
            </div>

            {drawMode && (
              <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {BRUSH_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          setEraser(false);
                          setBrushColor(c.hex);
                        }}
                        title={c.label}
                        aria-label={c.label}
                        className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                          !eraser && brushColor === c.hex
                            ? 'border-ink scale-110'
                            : 'border-surface ring-1 ring-hairline'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>

                  <div className="h-5 w-px bg-hairline" aria-hidden="true" />

                  <div className="flex items-center gap-1.5">
                    {BRUSH_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setBrushSize(sz)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer ${
                          brushSize === sz
                            ? 'border-ink bg-surface-muted'
                            : 'border-hairline bg-surface'
                        }`}
                        aria-label={`Толщина ${sz}`}
                      >
                        <span
                          className="rounded-full bg-ink"
                          style={{ width: sz + 4, height: sz + 4 }}
                        />
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setEraser((v) => !v)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      eraser
                        ? 'border-ink bg-ink text-canvas'
                        : 'border-hairline bg-surface text-ink'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Ластик
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleClearDrawings}
                  className="text-xs font-medium text-rust hover:underline cursor-pointer"
                >
                  Очистить пометки
                </button>
              </div>
            )}
          </div>

          <div className="relative rounded-2xl border border-hairline bg-surface-muted overflow-hidden">
            {activeProject && (
              <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#141917]/88 backdrop-blur-md text-white">
                <div className="flex items-center gap-2 sm:gap-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeCounter('rows', -1)}
                      className="w-8 h-8 rounded-md bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                      aria-label="Минус 1 ряд"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeCounter('rows', 1)}
                      className="px-2.5 h-8 rounded-md bg-sage hover:bg-sage-hover inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums cursor-pointer"
                    >
                      <span>Ряд {activeProject.rows}</span>
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeCounter('sections', 1)}
                    className="px-2.5 h-8 rounded-md bg-white/12 hover:bg-white/22 text-xs font-medium tabular-nums cursor-pointer whitespace-nowrap"
                  >
                    {activeProject.sectionLabel}: {activeProject.sections} +
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeCounter('repeats', 1)}
                    className="hidden sm:inline-flex items-center px-2.5 h-8 rounded-md bg-white/12 hover:bg-white/22 text-xs font-medium tabular-nums cursor-pointer whitespace-nowrap"
                  >
                    {activeProject.repeatLabel}: {activeProject.repeats} +
                  </button>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5 text-xs tabular-nums">
                    <button
                      type="button"
                      disabled={pageNum <= 1}
                      onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                      className="p-1 rounded bg-white/15 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span>
                      {pageNum} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pageNum >= totalPages}
                      onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
                      className="p-1 rounded bg-white/15 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="p-2 sm:p-4 flex justify-center">
              <div
                ref={stageRef}
                className="relative w-full max-w-[780px] bg-white shadow-sm rounded-lg overflow-hidden"
              >
                {pdfError ? (
                  <div className="p-10 text-center text-sm text-[#9E473D]">{pdfError}</div>
                ) : currentCustomChart ? (
                  <CustomChartPreviewSvg chart={currentCustomChart} />
                ) : !currentMeta ? (
                  <BuiltinCableChart />
                ) : imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={currentMeta.name}
                    className="w-full h-auto block select-none"
                    draggable={false}
                  />
                ) : (
                  <canvas ref={pdfCanvasRef} className="w-full h-auto block" />
                )}

                <div
                  className="pointer-events-none absolute left-0 right-0 bottom-0 bg-[#141917]/28 transition-opacity"
                  style={{ top: `${highlightY + highlightHeight}%` }}
                />

                <div
                  onPointerDown={(e) => {
                    if (drawMode) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDraggingBand(true);
                  }}
                  onPointerMove={(e) => {
                    if (!draggingBand) return;
                    updateBandFromClientY(e.clientY);
                  }}
                  onPointerUp={() => {
                    if (!draggingBand) return;
                    setDraggingBand(false);
                    persistHighlight(highlightY, highlightHeight, autoAdvance);
                  }}
                  className={`absolute left-0 right-0 border-y-2 border-[#B87A2D] bg-[#B87A2D]/18 flex items-center justify-end pr-2 ${
                    drawMode ? 'pointer-events-none' : 'cursor-ns-resize touch-none'
                  }`}
                  style={{
                    top: `${highlightY}%`,
                    height: `${highlightHeight}%`,
                  }}
                >
                  {!drawMode && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#B87A2D] text-white text-[10px] font-semibold">
                      <MoveVertical className="w-3 h-3" />
                      ряд
                    </span>
                  )}
                </div>

                <canvas
                  ref={drawCanvasRef}
                  width={1000}
                  height={1200}
                  onPointerDown={handleDrawStart}
                  onPointerMove={handleDrawMove}
                  onPointerUp={handleDrawEnd}
                  onPointerCancel={handleDrawEnd}
                  className={`absolute inset-0 w-full h-full ${
                    drawMode ? 'cursor-crosshair touch-none' : 'pointer-events-none'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
            <span>
              Тяните янтарную полосу вверх или вниз, чтобы отметить текущий ряд. Пройденные ряды затемняются.
            </span>
            <label className="inline-flex items-center gap-2 shrink-0">
              <span>Высота полосы</span>
              <input
                type="range"
                min={3}
                max={14}
                step={0.5}
                value={highlightHeight}
                onChange={(e) => {
                  const h = parseFloat(e.target.value);
                  setHighlightHeight(h);
                  persistHighlight(highlightY, h, autoAdvance);
                }}
                className="w-24 accent-amber"
              />
            </label>
          </div>
        </>
      )}
    </div>
  );
}
