import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  FlipHorizontal2,
  Grid,
  Plus,
  Trash2,
} from 'lucide-react';
import { ChartCell, CustomChart, StitchSymbol } from '../types/knitpet';

export const CHART_PALETTE = [
  { hex: '#F7F6F3', label: 'Лён' },
  { hex: '#2D6A56', label: 'Шалфей' },
  { hex: '#1E2522', label: 'Уголь' },
  { hex: '#B87A2D', label: 'Янтарь' },
  { hex: '#9E473D', label: 'Бордо' },
  { hex: '#566C7E', label: 'Синий' },
  { hex: '#8C7A6B', label: 'Овсянка' },
];

export const STITCH_SYMBOLS: { id: StitchSymbol; label: string; glyph: string }[] = [
  { id: 'none', label: 'Только цвет', glyph: '□' },
  { id: 'empty', label: 'Пустая петля', glyph: '⊘' },
  { id: 'selvedge', label: 'Кромочная', glyph: '+' },
  { id: 'knit', label: 'Лицевая', glyph: '|' },
  { id: 'purl', label: 'Изнаночная', glyph: '•' },
  { id: 'yo', label: 'Накид', glyph: '○' },
  { id: 'k2tog', label: '2 вм. вправо', glyph: '/' },
  { id: 'ssk', label: '2 вм. влево', glyph: '\\' },
  { id: 'cable', label: 'Перекрещ.', glyph: '×' },
];

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

export function renderStitchSvg(
  symbol: StitchSymbol,
  x: number,
  y: number,
  size: number,
  stroke: string
) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const pad = size * 0.24;
  switch (symbol) {
    case 'empty':
      return (
        <g>
          <rect x={x} y={y} width={size} height={size} fill="#CFCBC0" stroke="#B5B0A3" strokeWidth={1} />
          <line x1={x} y1={y + size} x2={x + size} y2={y} stroke="#A8A396" strokeWidth={1} />
        </g>
      );
    case 'selvedge':
      return (
        <g stroke={stroke} strokeWidth={2} strokeLinecap="round">
          <line x1={cx} y1={y + pad} x2={cx} y2={y + size - pad} />
          <line x1={x + pad} y1={cy} x2={x + size - pad} y2={cy} />
        </g>
      );
    case 'knit':
      return <line x1={cx} y1={y + pad} x2={cx} y2={y + size - pad} stroke={stroke} strokeWidth={2} strokeLinecap="round" />;
    case 'purl':
      return <circle cx={cx} cy={cy} r={size * 0.11} fill={stroke} />;
    case 'yo':
      return <circle cx={cx} cy={cy} r={size * 0.22} fill="none" stroke={stroke} strokeWidth={2} />;
    case 'k2tog':
      return <line x1={x + pad} y1={y + size - pad} x2={x + size - pad} y2={y + pad} stroke={stroke} strokeWidth={2} strokeLinecap="round" />;
    case 'ssk':
      return <line x1={x + pad} y1={y + pad} x2={x + size - pad} y2={y + size - pad} stroke={stroke} strokeWidth={2} strokeLinecap="round" />;
    case 'cable':
      return (
        <g stroke={stroke} strokeWidth={2} strokeLinecap="round">
          <line x1={x + pad} y1={y + size - pad} x2={x + size - pad} y2={y + pad} />
          <line x1={x + pad} y1={y + pad} x2={x + size - pad} y2={y + size - pad} />
        </g>
      );
    default:
      return null;
  }
}

export function CustomChartPreviewSvg({ chart }: { chart: CustomChart }) {
  const cellSize = 32;
  const marginX = chart.height >= 100 ? 48 : 36;
  const marginY = 20;
  const svgW = chart.width * cellSize + marginX * 2;
  const svgH = chart.height * cellSize + marginY * 2 + 20;

  return (
    <div className="w-full bg-white p-4 sm:p-6 select-none">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h4 className="font-display text-lg font-semibold text-[#1E2522]">
            {chart.name}
          </h4>
          <p className="text-xs text-[#5B6460]">
            Авторская схема: {chart.width} петель × {chart.height} рядов · читается снизу вверх
          </p>
        </div>
        <span className="font-mono text-xs text-[#5B6460] tabular-nums">
          1–{chart.height} р.
        </span>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full h-auto border border-[#D5D0C3] bg-white"
        aria-label={chart.name}
      >
        {Array.from({ length: chart.height }).map((_, r) => {
          const rowNum = chart.height - r;
          const y = marginY + r * cellSize;
          const rStep = chart.height > 120 ? 10 : chart.height > 50 ? 5 : 1;
          const showRowLabel = rowNum === 1 || rowNum === chart.height || rowNum % rStep === 0;
          return (
            <g key={r}>
              {showRowLabel && (
                <text
                  x={marginX - 8}
                  y={y + cellSize * 0.65}
                  textAnchor="end"
                  fontSize={chart.height > 60 ? '13' : '11'}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={rowNum % 2 === 1 ? '#1E2522' : '#7A837E'}
                >
                  {rowNum}
                </text>
              )}
              {Array.from({ length: chart.width }).map((__, c) => {
                const cell = chart.cells[r * chart.width + c] ?? {
                  color: '#F7F6F3',
                  symbol: 'none',
                };
                const x = marginX + c * cellSize;
                const stroke = isDarkHex(cell.color) ? '#F7F6F3' : '#1E2522';
                return (
                  <g key={c}>
                    <rect
                      x={x}
                      y={y}
                      width={cellSize}
                      height={cellSize}
                      fill={cell.color}
                      stroke="#CFCBC0"
                      strokeWidth={1}
                    />
                    {renderStitchSvg(cell.symbol, x, y, cellSize, stroke)}
                  </g>
                );
              })}
              {showRowLabel && (
                <text
                  x={marginX + chart.width * cellSize + 8}
                  y={y + cellSize * 0.65}
                  textAnchor="start"
                  fontSize={chart.height > 60 ? '13' : '11'}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={rowNum % 2 === 1 ? '#1E2522' : '#7A837E'}
                >
                  {rowNum}
                </text>
              )}
            </g>
          );
        })}

        {/* Stitch numbers bottom */}
        {Array.from({ length: chart.width }).map((_, c) => {
          const stNum = chart.width - c;
          const step = chart.width > 60 ? 10 : chart.width > 30 ? 5 : chart.width > 18 ? 2 : 1;
          if (stNum !== 1 && stNum !== chart.width && stNum % step !== 0) return null;
          return (
            <text
              key={c}
              x={marginX + c * cellSize + cellSize / 2}
              y={marginY + chart.height * cellSize + 16}
              textAnchor="middle"
              fontSize={chart.width > 40 ? '14' : '10'}
              fontFamily="IBM Plex Mono, monospace"
              fill="#5B6460"
            >
              {stNum}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function makeEmptyCells(width: number, height: number): ChartCell[] {
  return Array.from({ length: width * height }, () => ({
    color: '#F7F6F3',
    symbol: 'none',
  }));
}

function makePresetCells(preset: 'empty' | 'diamond' | 'chevron', width: number, height: number): ChartCell[] {
  const cells = makeEmptyCells(width, height);
  if (preset === 'empty') return cells;

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const idx = r * width + c;
      if (preset === 'diamond') {
        const cx = (width - 1) / 2;
        const cy = (height - 1) / 2;
        const dist = Math.abs(c - cx) + Math.abs(r - cy);
        if (Math.abs(dist - Math.min(cx, cy) * 0.85) < 0.72) {
          cells[idx] = { color: '#2D6A56', symbol: 'knit' };
        } else if (dist < 0.8) {
          cells[idx] = { color: '#B87A2D', symbol: 'purl' };
        }
      } else if (preset === 'chevron') {
        const period = 6;
        const half = Math.abs((c % period) - period / 2);
        const wave = Math.round(half);
        if ((r + wave) % 4 === 0) {
          cells[idx] = { color: '#2D6A56', symbol: 'knit' };
        } else if ((r + wave) % 4 === 2) {
          cells[idx] = { color: '#B87A2D', symbol: 'purl' };
        }
      }
    }
  }
  return cells;
}

interface ChartEditorProps {
  charts: CustomChart[];
  activeProjectId: string | null;
  onSaveChart: (chart: CustomChart) => void;
  onDeleteChart: (id: string) => void;
  onOpenInCompanion: (chartId: string) => void;
  onNotify: (msg: string) => void;
}

export function ChartEditor({
  charts,
  activeProjectId,
  onSaveChart,
  onDeleteChart,
  onOpenInCompanion,
  onNotify,
}: ChartEditorProps) {
  const [editingChart, setEditingChart] = useState<CustomChart>(
    () =>
      charts[0] ?? {
        id: `chart-${Date.now()}`,
        projectId: activeProjectId,
        name: 'Новый узор',
        width: 12,
        height: 12,
        cells: makePresetCells('empty', 12, 12),
        updatedAt: Date.now(),
      }
  );
  const [activeColor, setActiveColor] = useState('#2D6A56');
  const [activeSymbol, setActiveSymbol] = useState<StitchSymbol>('none');
  const [mirrorX, setMirrorX] = useState(false);
  const [eraseMode, setEraseMode] = useState(false);
  const [widthDraft, setWidthDraft] = useState(String(editingChart.width));
  const [heightDraft, setHeightDraft] = useState(String(editingChart.height));
  const isPaintingRef = useRef(false);

  const selectChart = (chart: CustomChart) => {
    setEditingChart({ ...chart, cells: chart.cells.map((c) => ({ ...c })) });
    setWidthDraft(String(chart.width));
    setHeightDraft(String(chart.height));
  };

  const handleCreateNew = () => {
    const fresh: CustomChart = {
      id: `chart-${Date.now()}`,
      projectId: activeProjectId,
      name: `Схема ${charts.length + 1}`,
      width: 12,
      height: 12,
      cells: makeEmptyCells(12, 12),
      updatedAt: Date.now(),
    };
    setEditingChart(fresh);
    setWidthDraft(String(fresh.width));
    setHeightDraft(String(fresh.height));
    onSaveChart(fresh);
    onNotify('Создана новая пустая схема');
  };

  const resizeGrid = (newW: number, newH: number) => {
    const w = Math.max(6, Math.min(100, newW));
    const h = Math.max(6, Math.min(300, newH));
    const nextCells = makeEmptyCells(w, h);
    for (let r = 0; r < Math.min(h, editingChart.height); r++) {
      for (let c = 0; c < Math.min(w, editingChart.width); c++) {
        nextCells[r * w + c] = editingChart.cells[r * editingChart.width + c];
      }
    }
    setEditingChart({ ...editingChart, width: w, height: h, cells: nextCells, updatedAt: Date.now() });
    setWidthDraft(String(w));
    setHeightDraft(String(h));
  };

  const paintCell = (r: number, c: number) => {
    setEditingChart((prev) => {
      const cells = prev.cells.slice();
      const paintValue: ChartCell = eraseMode
        ? { color: '#F7F6F3', symbol: 'none' }
        : { color: activeColor, symbol: activeSymbol };
      cells[r * prev.width + c] = paintValue;
      if (mirrorX) {
        const mc = prev.width - 1 - c;
        let mirrorSym = paintValue.symbol;
        if (mirrorSym === 'k2tog') mirrorSym = 'ssk';
        else if (mirrorSym === 'ssk') mirrorSym = 'k2tog';
        cells[r * prev.width + mc] = { ...paintValue, symbol: mirrorSym };
      }
      return { ...prev, cells, updatedAt: Date.now() };
    });
  };

  const handleExportPng = () => {
    const maxDim = Math.max(editingChart.width, editingChart.height);
    const cellSize = maxDim > 160 ? 20 : maxDim > 60 ? 28 : maxDim > 36 ? 34 : 44;
    const padX = 56;
    const padTop = 76;
    const padBottom = 48;
    const canvas = document.createElement('canvas');
    canvas.width = editingChart.width * cellSize + padX * 2;
    canvas.height = editingChart.height * cellSize + padTop + padBottom;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1E2522';
    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(editingChart.name, padX, 42);

    ctx.fillStyle = '#5B6460';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText(
      `${editingChart.width} п. × ${editingChart.height} р. · YarnMate`,
      padX,
      62
    );

    for (let r = 0; r < editingChart.height; r++) {
      const rowNum = editingChart.height - r;
      const y = padTop + r * cellSize;

      ctx.fillStyle = '#5B6460';
      ctx.font = '500 12px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(String(rowNum), padX - 10, y + cellSize * 0.62);
      ctx.textAlign = 'left';
      ctx.fillText(String(rowNum), padX + editingChart.width * cellSize + 10, y + cellSize * 0.62);

      for (let c = 0; c < editingChart.width; c++) {
        const cell = editingChart.cells[r * editingChart.width + c];
        const x = padX + c * cellSize;
        const isEmpty = cell.symbol === 'empty';
        ctx.fillStyle = isEmpty ? '#CFCBC0' : cell.color;
        ctx.fillRect(x, y, cellSize, cellSize);
        ctx.strokeStyle = isEmpty ? '#B5B0A3' : '#CFCBC0';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);

        if (isEmpty) {
          ctx.strokeStyle = '#A8A396';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y + cellSize);
          ctx.lineTo(x + cellSize, y);
          ctx.stroke();
        } else if (cell.symbol !== 'none') {
          ctx.strokeStyle = isDarkHex(cell.color) ? '#F7F6F3' : '#1E2522';
          ctx.fillStyle = ctx.strokeStyle;
          ctx.lineWidth = 2.4;
          const cx = x + cellSize / 2;
          const cy = y + cellSize / 2;
          const p = 11;
          ctx.beginPath();
          if (cell.symbol === 'selvedge') {
            ctx.moveTo(cx, y + p);
            ctx.lineTo(cx, y + cellSize - p);
            ctx.moveTo(x + p, cy);
            ctx.lineTo(x + cellSize - p, cy);
            ctx.stroke();
          } else if (cell.symbol === 'knit') {
            ctx.moveTo(cx, y + p);
            ctx.lineTo(cx, y + cellSize - p);
            ctx.stroke();
          } else if (cell.symbol === 'purl') {
            ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (cell.symbol === 'yo') {
            ctx.arc(cx, cy, 9, 0, Math.PI * 2);
            ctx.stroke();
          } else if (cell.symbol === 'k2tog') {
            ctx.moveTo(x + p, y + cellSize - p);
            ctx.lineTo(x + cellSize - p, y + p);
            ctx.stroke();
          } else if (cell.symbol === 'ssk') {
            ctx.moveTo(x + p, y + p);
            ctx.lineTo(x + cellSize - p, y + cellSize - p);
            ctx.stroke();
          } else if (cell.symbol === 'cable') {
            ctx.moveTo(x + p, y + cellSize - p);
            ctx.lineTo(x + cellSize - p, y + p);
            ctx.moveTo(x + p, y + p);
            ctx.lineTo(x + cellSize - p, y + cellSize - p);
            ctx.stroke();
          }
        }
      }
    }

    const link = document.createElement('a');
    link.download = `yarnmate-chart-${editingChart.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onNotify('Схема скачана в PNG');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Saved Charts List + Quick Tools */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
              <Grid className="w-4 h-4 text-sage" />
              Мои схемы
            </h3>
            <button
              type="button"
              onClick={handleCreateNew}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage text-white text-xs font-medium hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Новая
            </button>
          </div>

          <ul className="divide-y divide-hairline">
            {charts.map((ch) => {
              const selected = ch.id === editingChart.id;
              return (
                <li key={ch.id} className="py-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectChart(ch)}
                    className={`text-left min-w-0 flex-1 cursor-pointer ${
                      selected ? 'text-sage font-semibold' : 'text-ink'
                    }`}
                  >
                    <span className="block text-sm truncate">{ch.name}</span>
                    <span className="block text-xs text-ink-muted tabular-nums">
                      {ch.width} п. × {ch.height} р.
                    </span>
                  </button>
                  {charts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteChart(ch.id);
                        const rest = charts.filter((x) => x.id !== ch.id);
                        if (rest[0] && editingChart.id === ch.id) selectChart(rest[0]);
                      }}
                      aria-label="Удалить схему"
                      className="p-1.5 rounded-lg text-ink-muted hover:text-rust hover:bg-surface-muted cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Palette & Stitch Symbol Picker */}
        <div className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
          <div>
            <span className="block text-xs font-medium text-ink-muted mb-2">Цвет петли</span>
            <div className="flex flex-wrap items-center gap-2">
              {CHART_PALETTE.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.label}
                  aria-label={swatch.label}
                  onClick={() => {
                    setEraseMode(false);
                    setActiveColor(swatch.hex);
                  }}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                    !eraseMode && activeColor === swatch.hex
                      ? 'border-ink scale-110'
                      : 'border-surface ring-1 ring-hairline'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <button
                type="button"
                onClick={() => setEraseMode((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  eraseMode
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-hairline bg-surface-alt text-ink'
                }`}
              >
                Ластик
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-ink-muted mb-2">Обозначение петли</span>
            <div className="grid grid-cols-2 gap-1.5">
              {STITCH_SYMBOLS.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => {
                    setEraseMode(false);
                    setActiveSymbol(sym.id);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-left flex items-center gap-2 transition-colors cursor-pointer ${
                    !eraseMode && activeSymbol === sym.id
                      ? 'border-sage bg-sage-soft text-ink'
                      : 'border-hairline bg-surface-alt text-ink-muted hover:text-ink'
                  }`}
                >
                  <span className="font-mono font-bold w-4 text-center">{sym.glyph}</span>
                  <span className="truncate">{sym.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-hairline flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMirrorX((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                mirrorX
                  ? 'border-sage bg-sage-soft text-ink'
                  : 'border-hairline bg-surface-alt text-ink-muted hover:text-ink'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              Симметрия
            </button>
            <button
              type="button"
              onClick={() =>
                setEditingChart((prev) => ({
                  ...prev,
                  cells: makePresetCells('diamond', prev.width, prev.height),
                  updatedAt: Date.now(),
                }))
              }
              className="px-2.5 py-2 rounded-lg text-xs font-medium border border-hairline bg-surface-alt text-ink-muted hover:text-ink cursor-pointer"
            >
              Ромб
            </button>
            <button
              type="button"
              onClick={() =>
                setEditingChart((prev) => ({
                  ...prev,
                  cells: makePresetCells('chevron', prev.width, prev.height),
                  updatedAt: Date.now(),
                }))
              }
              className="px-2.5 py-2 rounded-lg text-xs font-medium border border-hairline bg-surface-alt text-ink-muted hover:text-ink cursor-pointer"
            >
              Ёлочка
            </button>
            <button
              type="button"
              onClick={() =>
                setEditingChart((prev) => ({
                  ...prev,
                  cells: makeEmptyCells(prev.width, prev.height),
                  updatedAt: Date.now(),
                }))
              }
              className="px-2.5 py-2 rounded-lg text-xs font-medium border border-hairline bg-surface-alt text-rust hover:bg-surface-muted cursor-pointer"
            >
              Очистить
            </button>
          </div>
        </div>
      </aside>

      {/* Right: Interactive Painting Grid */}
      <section className="lg:col-span-8 rounded-2xl border border-hairline bg-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            value={editingChart.name}
            onChange={(e) => setEditingChart({ ...editingChart, name: e.target.value })}
            aria-label="Название схемы"
            className="font-display text-xl font-semibold text-ink bg-transparent border-b border-transparent focus:border-sage focus:outline-none py-1 min-w-0 flex-1"
          />

          <div className="flex items-center gap-3 text-xs text-ink-muted shrink-0 tabular-nums">
            <label className="inline-flex items-center gap-1.5">
              <span>Петли</span>
              <input
                type="number"
                min={6}
                max={100}
                value={widthDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setWidthDraft(val);
                  const n = parseInt(val, 10);
                  if (Number.isFinite(n) && n >= 6 && n <= 100) {
                    const nextCells = makeEmptyCells(n, editingChart.height);
                    for (let r = 0; r < editingChart.height; r++) {
                      for (let c = 0; c < Math.min(n, editingChart.width); c++) {
                        nextCells[r * n + c] = editingChart.cells[r * editingChart.width + c];
                      }
                    }
                    setEditingChart({ ...editingChart, width: n, cells: nextCells, updatedAt: Date.now() });
                  }
                }}
                onBlur={() => {
                  const n = parseInt(widthDraft, 10);
                  resizeGrid(Number.isFinite(n) ? n : editingChart.width, editingChart.height);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const n = parseInt(widthDraft, 10);
                    resizeGrid(Number.isFinite(n) ? n : editingChart.width, editingChart.height);
                  }
                }}
                className="w-16 px-2 py-1 rounded-md border border-hairline bg-surface-alt text-ink text-center"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>Ряды</span>
              <input
                type="number"
                min={6}
                max={300}
                value={heightDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setHeightDraft(val);
                  const n = parseInt(val, 10);
                  if (Number.isFinite(n) && n >= 6 && n <= 300) {
                    const nextCells = makeEmptyCells(editingChart.width, n);
                    for (let r = 0; r < Math.min(n, editingChart.height); r++) {
                      for (let c = 0; c < editingChart.width; c++) {
                        nextCells[r * editingChart.width + c] = editingChart.cells[r * editingChart.width + c];
                      }
                    }
                    setEditingChart({ ...editingChart, height: n, cells: nextCells, updatedAt: Date.now() });
                  }
                }}
                onBlur={() => {
                  const n = parseInt(heightDraft, 10);
                  resizeGrid(editingChart.width, Number.isFinite(n) ? n : editingChart.height);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const n = parseInt(heightDraft, 10);
                    resizeGrid(editingChart.width, Number.isFinite(n) ? n : editingChart.height);
                  }
                }}
                className="w-16 px-2 py-1 rounded-md border border-hairline bg-surface-alt text-ink text-center"
              />
            </label>
          </div>
        </div>

        <p className="text-xs text-ink-muted">
          Нажимайте или проведите пальцем/мышью по клеточкам. Нижний ряд — 1-й (начало вязания).
        </p>

        {/* Grid Canvas */}
        <div
          className="overflow-auto max-h-[68vh] pb-2"
          onPointerUp={() => {
            isPaintingRef.current = false;
          }}
          onPointerLeave={() => {
            isPaintingRef.current = false;
          }}
        >
          <div className="inline-block rounded-xl border border-hairline bg-surface-alt p-3">
            {Array.from({ length: editingChart.height }).map((_, r) => {
              const rowNum = editingChart.height - r;
              const compact = editingChart.width > 36 || editingChart.height > 36;
              return (
                <div key={r} className="flex items-center">
                  <span className="w-8 pr-1.5 text-right font-mono text-[10px] text-ink-muted tabular-nums select-none shrink-0">
                    {rowNum}
                  </span>
                  {Array.from({ length: editingChart.width }).map((__, c) => {
                    const cell = editingChart.cells[r * editingChart.width + c] ?? {
                      color: '#F7F6F3',
                      symbol: 'none',
                    };
                    const symbolObj = STITCH_SYMBOLS.find((s) => s.id === cell.symbol);
                    const isEmpty = cell.symbol === 'empty';
                    const glyphColor = isEmpty
                      ? '#6D685E'
                      : isDarkHex(cell.color)
                        ? '#F7F6F3'
                        : '#1E2522';
                    return (
                      <button
                        key={c}
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          isPaintingRef.current = true;
                          paintCell(r, c);
                        }}
                        onPointerEnter={() => {
                          if (isPaintingRef.current) paintCell(r, c);
                        }}
                        aria-label={`Ряд ${rowNum}, петля ${editingChart.width - c}${isEmpty ? ' (пустая)' : ''}`}
                        className={`${
                          compact ? 'w-6 h-6 text-[10px]' : 'w-7 h-7 sm:w-8 sm:h-8 text-xs'
                        } border border-black/15 flex items-center justify-center font-mono font-bold select-none touch-none cursor-crosshair shrink-0`}
                        style={{
                          backgroundColor: isEmpty ? '#CFCBC0' : cell.color,
                          backgroundImage: isEmpty
                            ? 'linear-gradient(to top right, transparent calc(50% - 0.5px), #A8A396 50%, transparent calc(50% + 0.5px))'
                            : undefined,
                          color: glyphColor,
                        }}
                      >
                        {cell.symbol !== 'none' && !isEmpty ? symbolObj?.glyph : ''}
                      </button>
                    );
                  })}
                  <span className="w-8 pl-1.5 font-mono text-[10px] text-ink-muted tabular-nums select-none shrink-0">
                    {rowNum}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSaveChart(editingChart);
                onNotify(`Схема «${editingChart.name}» сохранена`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage text-white text-xs sm:text-sm font-medium hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Сохранить схему
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveChart(editingChart);
                onOpenInCompanion(editingChart.id);
              }}
              className="px-4 py-2.5 rounded-xl border border-hairline bg-surface-alt text-ink text-xs sm:text-sm font-medium hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Вязать с подсветкой ряда
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Экспорт PNG
          </button>
        </div>
      </section>
    </div>
  );
}
