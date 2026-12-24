import { useEffect, useRef, useState } from 'react';
import { Award, Play, RotateCcw, Sparkles } from 'lucide-react';
import { AppState } from '../types/knitpet';
import { formatDateKey } from '../storage/storage';
import { PetPortrait } from './PetPortrait';

interface YarnMiniGameProps {
  state: AppState;
  isDrowsy: boolean;
  onFinishRound: (score: number, coinsEarned: number) => void;
}

interface FloatingBall {
  id: number;
  x: number; // % 10..88
  y: number; // % 12..82
  isGolden: boolean;
  color: string;
  shade: string;
  highlight: string;
  size: number; // px
  caught?: boolean;
}

const DAILY_BONUS_CAP = 10;
const ROUND_SECONDS = 30;

const BALL_PALETTES = [
  { color: '#48947A', shade: '#2D6A56', highlight: '#B9DDD0' },
  { color: '#D98C9B', shade: '#9E5465', highlight: '#F7D8DF' },
  { color: '#8E84B8', shade: '#5A5085', highlight: '#DCD7EE' },
  { color: '#5F8FA8', shade: '#3A6278', highlight: '#C9DFEA' },
];

export function YarnMiniGame({ state, isDrowsy, onFinishRound }: YarnMiniGameProps) {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [balls, setBalls] = useState<FloatingBall[]>([]);
  const [lastEarned, setLastEarned] = useState(0);
  const [petBounceKey, setPetBounceKey] = useState(0);

  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);

  const today = formatDateKey();
  const bonusUsedToday = state.yarnGame?.date === today ? state.yarnGame.bonusCoinsToday : 0;
  const bonusRemaining = Math.max(0, DAILY_BONUS_CAP - bonusUsedToday);
  const bestScore = state.yarnGame?.bestScore ?? 0;

  const startRound = () => {
    scoreRef.current = 0;
    finishedRef.current = false;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setLastEarned(0);
    setBalls([]);
    setPhase('playing');
  };

  // Spawn yarn balls gently while playing
  useEffect(() => {
    if (phase !== 'playing') return;

    const spawnBall = () => {
      const isGolden = Math.random() < 0.22;
      const p = isGolden
        ? { color: '#F2C94C', shade: '#9C7A1F', highlight: '#FFF6CE' }
        : BALL_PALETTES[Math.floor(Math.random() * BALL_PALETTES.length)];
      const id = nextIdRef.current++;
      const newBall: FloatingBall = {
        id,
        x: 12 + Math.random() * 76,
        y: 16 + Math.random() * 64,
        isGolden,
        color: p.color,
        shade: p.shade,
        highlight: p.highlight,
        size: isGolden ? 56 : 62,
      };
      setBalls((prev) => [...prev.slice(-6), newBall]);

      // Remove un-caught ball after a gentle window
      window.setTimeout(() => {
        setBalls((prev) => prev.filter((b) => b.id !== id));
      }, isGolden ? 1600 : 2300);
    };

    spawnBall();
    const spawner = window.setInterval(spawnBall, 680);
    return () => window.clearInterval(spawner);
  }, [phase]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (!finishedRef.current) {
            finishedRef.current = true;
            const finalScore = scoreRef.current;
            const rawCoins = finalScore >= 3 ? Math.max(1, Math.floor(finalScore / 5)) : 0;
            const earned = Math.min(bonusRemaining, rawCoins);
            setLastEarned(earned);
            onFinishRound(finalScore, earned);
            setPhase('done');
            setBalls([]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, bonusRemaining, onFinishRound]);

  const handleCatch = (ball: FloatingBall) => {
    if (ball.caught || phase !== 'playing') return;
    const pts = ball.isGolden ? 3 : 1;
    scoreRef.current += pts;
    setScore(scoreRef.current);
    setPetBounceKey((k) => k + 1);
    setBalls((prev) =>
      prev.map((b) => (b.id === ball.id ? { ...b, caught: true } : b))
    );
    window.setTimeout(() => {
      setBalls((prev) => prev.filter((b) => b.id !== ball.id));
    }, 220);
  };

  return (
    <div className="space-y-5">
      {/* Header & KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Счёт раунда</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {score}
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Осталось</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-sage tabular-nums">
            {timeLeft} с
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Рекорд</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-amber tabular-nums">
            {bestScore}
          </span>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <span className="block text-xs text-ink-muted">Бонус сегодня</span>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {bonusUsedToday} / {DAILY_BONUS_CAP}
          </span>
        </div>
      </div>

      {/* Play Arena */}
      <div className="relative w-full h-[380px] sm:h-[420px] rounded-2xl border border-hairline bg-surface-alt overflow-hidden select-none">
        {/* Soft woven background texture */}
        <div className="pointer-events-none absolute inset-0 knit-pattern-swatch opacity-45" />

        {/* Cheering chibi pet in bottom corner */}
        <div className="pointer-events-none absolute bottom-2 right-3 w-24 sm:w-28 aspect-square opacity-95 z-10">
          <PetPortrait
            species={state.pet.species}
            equippedAccessories={state.pet.equippedAccessories}
            equippedCostume={state.pet.equippedCostume}
            isKnitting={phase === 'playing'}
            isDrowsy={isDrowsy && phase !== 'playing'}
            reactKey={petBounceKey}
            bare
            size="md"
            className="!w-full !h-full"
          />
        </div>

        {phase === 'idle' && (
          <div className="relative z-20 h-full flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-soft text-amber flex items-center justify-center mb-3">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-ink">
              Поймай клубок
            </h3>
            <p className="mt-2 max-w-md text-sm text-ink-muted leading-relaxed">
              За 30 секунд ловите катящиеся клубки вместе с {state.pet.name}.
              Обычный клубок — +1 очко, золотой — +3 очка. За каждые 5 очков вы
              получаете 1 бонусный клубок (до {DAILY_BONUS_CAP} в день).
            </p>
            <button
              type="button"
              onClick={startRound}
              className="mt-5 inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Начать раунд
            </button>
            {bonusRemaining === 0 && (
              <p className="mt-3 text-xs text-ink-muted">
                Дневной лимит бонусных клубков получен — можно играть ради рекорда!
              </p>
            )}
          </div>
        )}

        {phase === 'done' && (
          <div className="relative z-20 h-full flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-sage-soft text-sage flex items-center justify-center mb-3">
              <Award className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-ink">
              Отличная игра!
            </h3>
            <p className="mt-2 text-sm text-ink-muted tabular-nums">
              Поймано очков: <strong className="text-ink">{score}</strong>
              {lastEarned > 0
                ? ` · Награда: +${lastEarned} кл.`
                : bonusRemaining === 0
                  ? ' · Дневной лимит бонусов уже собран'
                  : ' · Наберите от 3 очков для бонусного клубка'}
            </p>
            <button
              type="button"
              onClick={startRound}
              className="mt-5 inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Сыграть ещё раз
            </button>
          </div>
        )}

        {phase === 'playing' &&
          balls.map((ball) => (
            <button
              key={ball.id}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handleCatch(ball);
              }}
              aria-label={ball.isGolden ? 'Золотой клубок (+3)' : 'Клубок (+1)'}
              style={{
                left: `${ball.x}%`,
                top: `${ball.y}%`,
                width: `${ball.size}px`,
                height: `${ball.size}px`,
                transform: ball.caught
                  ? 'translate(-50%, -50%) scale(1.35)'
                  : 'translate(-50%, -50%) scale(1)',
                opacity: ball.caught ? 0 : 1,
                transition: 'transform 180ms ease-out, opacity 180ms ease-out',
              }}
              className="absolute z-20 rounded-full flex items-center justify-center cursor-pointer active:scale-90 touch-manipulation focus:outline-none"
            >
              <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-md">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill={ball.color}
                  stroke={ball.shade}
                  strokeWidth="2.4"
                />
                <path
                  d="M11 26 Q32 14 53 29 M10 38 Q32 26 54 41"
                  fill="none"
                  stroke={ball.highlight}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <path
                  d="M21 12 Q32 32 45 52 M35 9 Q28 32 40 55"
                  fill="none"
                  stroke={ball.shade}
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                {ball.isGolden && (
                  <text
                    x="32"
                    y="38"
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="800"
                    fill="#704A19"
                  >
                    +3
                  </text>
                )}
              </svg>
            </button>
          ))}
      </div>
    </div>
  );
}
