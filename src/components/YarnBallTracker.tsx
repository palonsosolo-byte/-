import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

interface YarnBallTrackerProps {
  rows: number;
  targetRows: number;
  projectId: string;
}

type YarnMode = 'unwind' | 'wind';

const YARN_COLORS = [
  { id: 'sage', label: 'Шалфей', main: '#48947A', shade: '#2D6A56', highlight: '#B9DDD0' },
  { id: 'amber', label: 'Янтарь', main: '#D3984B', shade: '#9C6924', highlight: '#F7DFB8' },
  { id: 'rose', label: 'Пыльная роза', main: '#D98C9B', shade: '#A15868', highlight: '#F7D8DF' },
  { id: 'lavender', label: 'Лаванда', main: '#8E84B8', shade: '#5E5588', highlight: '#DCD7EE' },
  { id: 'ocean', label: 'Морской', main: '#5F8FA8', shade: '#3A6278', highlight: '#C9DFEA' },
] as const;

const PREFS_KEY = 'knitpet_yarn_ball_prefs_v1';

interface YarnPrefs {
  mode: YarnMode;
  colorId: string;
}

function loadPrefs(): YarnPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { mode: 'unwind', colorId: 'sage' };
    const parsed = JSON.parse(raw) as Partial<YarnPrefs>;
    return {
      mode: parsed.mode === 'wind' ? 'wind' : 'unwind',
      colorId: typeof parsed.colorId === 'string' ? parsed.colorId : 'sage',
    };
  } catch {
    return { mode: 'unwind', colorId: 'sage' };
  }
}

export function YarnBallTracker({ rows, targetRows, projectId }: YarnBallTrackerProps) {
  const [prefs, setPrefs] = useState<YarnPrefs>(() => loadPrefs());
  const [rotationDeg, setRotationDeg] = useState(0);
  const [animTick, setAnimTick] = useState(0);
  const [lastDelta, setLastDelta] = useState<number>(0);
  const [tugTick, setTugTick] = useState(0);

  const prevRowsRef = useRef(rows);
  const prevProjectRef = useRef(projectId);
  const clearBlipRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  // Reset tracking reference without triggering burst when switching projects
  useEffect(() => {
    if (prevProjectRef.current !== projectId) {
      prevProjectRef.current = projectId;
      prevRowsRef.current = rows;
      setLastDelta(0);
      return;
    }
    const delta = rows - prevRowsRef.current;
    prevRowsRef.current = rows;
    if (delta === 0) return;

    const dir = prefs.mode === 'unwind' ? 1 : -1;
    const stepDeg = Math.min(Math.abs(delta), 5) * 78;
    setRotationDeg((prev) => prev + (delta > 0 ? dir * stepDeg : -dir * stepDeg));
    setLastDelta(delta);
    setAnimTick((k) => k + 1);

    if (clearBlipRef.current !== null) {
      window.clearTimeout(clearBlipRef.current);
    }
    clearBlipRef.current = window.setTimeout(() => {
      setLastDelta(0);
    }, 900);
  }, [rows, projectId, prefs.mode]);

  useEffect(() => {
    return () => {
      if (clearBlipRef.current !== null) {
        window.clearTimeout(clearBlipRef.current);
      }
    };
  }, []);

  const palette =
    YARN_COLORS.find((c) => c.id === prefs.colorId) ?? YARN_COLORS[0];

  // Smooth progress 0..1 (loops calmly every 50 rows if no target is set)
  const ratio =
    targetRows > 0
      ? Math.min(1, Math.max(0, rows / targetRows))
      : ((rows % 50) / 50);

  // Unwind shrinks ball gently as knitted swatch grows; Wind fills ball up!
  const ballScale =
    prefs.mode === 'unwind'
      ? 1.06 - ratio * 0.28
      : 0.74 + ratio * 0.34;

  // Thread spans organically from ball (x=88) to swatch (x=312)
  const swatchFilledRows = Math.max(1, Math.min(7, Math.round(ratio * 7)));
  const threadWaveY = animTick % 2 === 0 ? 43 : 51;
  const threadPath =
    prefs.mode === 'unwind'
      ? `M 86 56 Q 134 ${threadWaveY - 12}, 178 52 T 274 ${threadWaveY + 4} Q 294 52, 314 48`
      : `M 86 56 Q 138 ${threadWaveY + 10}, 190 48 T 282 ${threadWaveY - 6} Q 298 48, 314 48`;

  const handlePlayWithBall = () => {
    const dir = prefs.mode === 'unwind' ? 1 : -1;
    setRotationDeg((prev) => prev + dir * 135);
    setTugTick((k) => k + 1);
  };

  return (
    <div className="rounded-2xl border border-hairline bg-surface px-4 py-3 sm:px-5 sm:py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-ink">
            {prefs.mode === 'unwind' ? 'Клубок распускается' : 'Клубок сматывается'}
          </span>
          <span className="text-[11px] text-ink-muted hidden sm:inline">
            · нажмите на клубок, чтобы крутануть
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Yarn color swatches */}
          <div className="flex items-center gap-1" role="group" aria-label="Цвет пряжи">
            {YARN_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, colorId: c.id }))}
                title={c.label}
                aria-label={`Цвет пряжи: ${c.label}`}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  c.id === palette.id
                    ? 'border-ink scale-115 ring-1 ring-ink/25'
                    : 'border-white/70 opacity-75 hover:opacity-100 hover:scale-105'
                }`}
                style={{ backgroundColor: c.main }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setPrefs((p) => ({
                ...p,
                mode: p.mode === 'unwind' ? 'wind' : 'unwind',
              }))
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-hairline bg-surface-alt text-[11px] font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3 h-3" />
            {prefs.mode === 'unwind' ? 'Сматывать' : 'Распускать'}
          </button>
        </div>
      </div>

      {/* Interactive SVG Scene: Spinning Yarn Ball + Flowing Strand + Growing Knitted Swatch */}
      <div className="relative flex items-center select-none">
        <button
          type="button"
          onClick={handlePlayWithBall}
          aria-label="Крутануть клубок пряжи"
          className="relative w-20 h-16 sm:w-22 sm:h-[72px] shrink-0 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 rounded-xl"
        >
          {/* Floating +1 / -1 feedback blip */}
          {lastDelta !== 0 && (
            <span
              key={`blip-${animTick}`}
              aria-hidden="true"
              className={`pointer-events-none absolute -top-2 right-1 font-mono text-xs font-bold tabular-nums animate-yarn-blip ${
                lastDelta > 0 ? 'text-sage' : 'text-amber'
              }`}
            >
              {lastDelta > 0 ? `+${lastDelta}` : lastDelta} р.
            </span>
          )}

          {/* Grounded shadow under yarn ball */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-12 h-2 rounded-full bg-black/15 blur-[2px] transition-transform duration-500"
            style={{ transform: `translateX(-50%) scaleX(${ballScale})` }}
          />

          <div
            key={`sq-${animTick}-${tugTick}`}
            className={animTick > 0 || tugTick > 0 ? 'animate-yarn-squish' : ''}
          >
            <svg
              viewBox="0 0 80 80"
              className="w-16 h-16 sm:w-[68px] sm:h-[68px] transition-transform duration-500"
              style={{ transform: `scale(${ballScale})` }}
              aria-hidden="true"
            >
              <g
                style={{
                  transform: `rotate(${rotationDeg}deg)`,
                  transformOrigin: '40px 40px',
                  transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Base soft yarn sphere */}
                <circle
                  cx="40"
                  cy="40"
                  r="28"
                  fill={palette.main}
                  stroke={palette.shade}
                  strokeWidth="2.4"
                />
                {/* Soft volume shadow crescent */}
                <path
                  d="M20 56 A26 26 0 0 0 60 56 A28 24 0 0 1 20 56 Z"
                  fill={palette.shade}
                  opacity="0.28"
                />
                {/* Layered winding yarn strands */}
                <path
                  d="M15 32 Q40 16 65 36"
                  fill="none"
                  stroke={palette.highlight}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.88"
                />
                <path
                  d="M14 44 Q40 28 66 48"
                  fill="none"
                  stroke={palette.shade}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <path
                  d="M22 19 Q38 42 58 61"
                  fill="none"
                  stroke={palette.highlight}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path
                  d="M32 13 Q26 42 46 66"
                  fill="none"
                  stroke={palette.shade}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                <path
                  d="M52 15 Q38 38 19 53"
                  fill="none"
                  stroke={palette.highlight}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <path
                  d="M62 24 Q42 46 28 65"
                  fill="none"
                  stroke={palette.shade}
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.42"
                />
                {/* Gloss highlight dot */}
                <ellipse
                  cx="30"
                  cy="24"
                  rx="6"
                  ry="3"
                  transform="rotate(-24 30 24)"
                  fill="#FFFFFF"
                  opacity="0.34"
                />
              </g>
            </svg>
          </div>
        </button>

        {/* Flowing unwinding/winding yarn strand + knitted swatch */}
        <svg
          viewBox="86 12 314 68"
          className="flex-1 h-14 sm:h-16 min-w-0 overflow-visible"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          {/* Main moving yarn strand */}
          <g
            key={`strand-${animTick}-${tugTick}`}
            className={animTick > 0 || tugTick > 0 ? 'animate-yarn-thread-tug' : ''}
          >
            <path
              d={threadPath}
              fill="none"
              stroke={palette.shade}
              strokeWidth="4.6"
              strokeLinecap="round"
              opacity="0.2"
              transform="translate(0 3)"
            />
            <path
              d={threadPath}
              fill="none"
              stroke={palette.main}
              strokeWidth="3.6"
              strokeLinecap="round"
              style={{ transition: 'd 420ms ease' }}
            />
            <path
              d={threadPath}
              fill="none"
              stroke={palette.highlight}
              strokeWidth="1.2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* Growing knitted swatch on wooden needles */}
          <g transform="translate(310, 14)">
            {/* Back needle */}
            <g
              key={`needle-${animTick}`}
              className={animTick > 0 ? 'animate-yarn-needle-stitch' : ''}
            >
              <line
                x1="4"
                y1="28"
                x2="78"
                y2="14"
                stroke="#B88B5D"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <circle cx="79" cy="13.8" r="3.4" fill={palette.shade} />
            </g>

            {/* Knitted rows filling up */}
            {Array.from({ length: 7 }).map((_, idx) => {
              const y = 52 - idx * 5.2;
              const isFilled = idx < swatchFilledRows;
              return (
                <g key={idx} opacity={isFilled ? 1 : 0.2}>
                  <rect
                    x="12"
                    y={y}
                    width="48"
                    height="4.4"
                    rx="2"
                    fill={isFilled ? palette.main : 'var(--kp-surface-muted)'}
                    stroke={isFilled ? palette.shade : 'var(--kp-hairline)'}
                    strokeWidth="0.7"
                    style={{ transition: 'fill 300ms ease, opacity 300ms ease' }}
                  />
                  {isFilled && (
                    <path
                      d={`M16 ${y + 2.2} L19 ${y + 0.9} L22 ${y + 2.2} M26 ${y + 2.2} L29 ${y + 0.9} L32 ${y + 2.2} M36 ${y + 2.2} L39 ${y + 0.9} L42 ${y + 2.2} M46 ${y + 2.2} L49 ${y + 0.9} L52 ${y + 2.2}`}
                      fill="none"
                      stroke={palette.highlight}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}

            {/* Row count badge below swatch */}
            <text
              x="36"
              y="66"
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="var(--kp-ink-muted)"
              className="font-mono tabular-nums"
            >
              {targetRows > 0 ? `${Math.round(ratio * 100)}%` : `${rows} р.`}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
