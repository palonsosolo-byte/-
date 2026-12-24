import { useState } from 'react';
import { Check, Coffee, Gamepad2, Home, Lock, Shirt, ShoppingBag } from 'lucide-react';
import {
  ACCESSORY_CATALOG,
  COSTUME_CATALOG,
  FRAME_CATALOG,
  getPetLevelInfo,
  PET_CATALOG,
  PET_LEVELS,
} from '../data/catalog';
import { isPetDrowsy } from '../storage/storage';
import {
  AppState,
  PetAccessory,
  PetCostume,
  PetSpecies,
  RoomState,
  WallFrame,
} from '../types/knitpet';
import { PetPortrait } from './PetPortrait';
import { PetRoomView } from './PetRoomView';
import { YarnMiniGame } from './YarnMiniGame';

interface PetViewProps {
  state: AppState;
  onSelectSpecies: (species: PetSpecies) => void;
  onRenamePet: (name: string) => void;
  onBuyOrEquipAccessory: (id: PetAccessory) => void;
  onBuyOrEquipCostume: (id: PetCostume) => void;
  onBuyOrSelectFrame: (id: WallFrame) => void;
  onBuySpecies: (id: PetSpecies) => void;
  onTakeBreak: () => void;
  onUpdateRoom: (updater: (prev: RoomState) => RoomState) => void;
  onResetRoom: () => void;
  onFinishYarnGame: (score: number, coinsEarned: number) => void;
}

export function PetView({
  state,
  onSelectSpecies,
  onRenamePet,
  onBuyOrEquipAccessory,
  onBuyOrEquipCostume,
  onBuyOrSelectFrame,
  onBuySpecies,
  onTakeBreak,
  onUpdateRoom,
  onResetRoom,
  onFinishYarnGame,
}: PetViewProps) {
  const [subTab, setSubTab] = useState<'profile' | 'room' | 'game'>('profile');
  const [nameDraft, setNameDraft] = useState(state.pet.name);
  const [editingName, setEditingName] = useState(false);

  const levelInfo = getPetLevelInfo(state.totalRowsAllTime);
  const drowsy = isPetDrowsy(state.pet.lastKnitAt);
  const currentPet = PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];

  return (
    <div className="space-y-6">
      {/* Sub-navigation: Pet & Wardrobe vs Interactive Room */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-hairline">
          <button
            type="button"
            onClick={() => setSubTab('profile')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              subTab === 'profile'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Shirt className="w-4 h-4" />
            Питомец и костюмы
          </button>
          <button
            type="button"
            onClick={() => setSubTab('room')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              subTab === 'room'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Home className="w-4 h-4" />
            Комната
          </button>
          <button
            type="button"
            onClick={() => setSubTab('game')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              subTab === 'game'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            Мини-игра
          </button>
        </div>

        <span className="text-xs text-ink-muted">
          Клубки: <strong className="font-mono text-amber tabular-nums">{state.yarnCoins}</strong>
        </span>
      </div>

      {subTab === 'room' ? (
        <PetRoomView
          state={state}
          isDrowsy={drowsy}
          onUpdateRoom={onUpdateRoom}
          onResetRoom={onResetRoom}
        />
      ) : subTab === 'game' ? (
        <YarnMiniGame
          state={state}
          isDrowsy={drowsy}
          onFinishRound={onFinishYarnGame}
        />
      ) : (
        <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
          <PetPortrait
            species={state.pet.species}
            equippedAccessories={state.pet.equippedAccessories}
            equippedCostume={state.pet.equippedCostume}
            isKnitting={state.timer.isRunning}
            isDrowsy={drowsy}
            isTurtle={state.timer.turtleMode}
            interactive
            reactKey={state.totalRowsAllTime}
            size="xl"
          />
          <button
            type="button"
            onClick={() => setSubTab('room')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-hairline bg-surface-alt text-xs font-medium text-ink hover:border-sage hover:bg-sage-soft transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-sage" />
            Открыть комнату питомца
          </button>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {!editingName ? (
                <div className="flex items-baseline gap-3">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
                    {state.pet.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(state.pet.name);
                      setEditingName(true);
                    }}
                    className="text-xs font-medium text-ink-muted underline decoration-hairline underline-offset-4 hover:text-ink cursor-pointer"
                  >
                    Имя
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (nameDraft.trim()) onRenamePet(nameDraft.trim());
                    setEditingName(false);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={24}
                    className="px-3 py-1.5 rounded-lg border border-hairline bg-surface-alt text-base font-medium text-ink focus:outline-none focus:ring-2 focus:ring-sage/30"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-sage text-white text-xs font-medium cursor-pointer"
                  >
                    Сохранить
                  </button>
                </form>
              )}

              <div className="text-right">
                <span className="block text-xs text-ink-muted">Клубки в корзине</span>
                <span className="font-mono text-2xl font-semibold text-amber tabular-nums">
                  {state.yarnCoins}
                </span>
              </div>
            </div>

            <p className="mt-2 text-sm text-ink-muted">
              {currentPet.name} · Уровень {levelInfo.level} из 10 ({levelInfo.title}) ·{' '}
              <span className="tabular-nums">{state.totalRowsAllTime}</span> всего рядов
            </p>

            <p className="mt-4 text-sm leading-relaxed text-ink/85 max-w-xl">
              {state.timer.turtleMode
                ? 'Вы пропустили три напоминания о перерыве подряд — питомец в шутку притворился черепашкой. Сделайте короткую разминку, и он сразу вернётся к спицам.'
                : drowsy
                  ? 'Вы не вязали больше трёх дней, поэтому питомец тихо дремлет. Никаких штрафов и потерь: свяжите всего один ряд, и он проснётся на том же уровне.'
                  : currentPet.description}
            </p>

            {state.timer.turtleMode && (
              <button
                type="button"
                onClick={onTakeBreak}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-soft text-amber-ink text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Coffee className="w-4 h-4" />
                Размяться 5 минут и вернуть питомца
              </button>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-ink">
                {levelInfo.isMax
                  ? 'Легендарный уровень достигнут'
                  : `Прогресс до «${levelInfo.nextTitle}»`}
              </span>
              <span className="font-mono text-ink-muted tabular-nums">
                {Math.round(levelInfo.progress)}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
              <div
                className="h-full bg-sage transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-ink-muted">
              Рост только за реальные ряды. Ускорение уровня не продаётся за клубки — только уютные аксессуары, рамки и редкие друзья.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <h3 className="font-display text-xl font-semibold text-ink">Путь роста (10 уровней)</h3>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {PET_LEVELS.map((lvl) => {
            const reached = state.totalRowsAllTime >= lvl.minRows;
            const isCurrent = levelInfo.level === lvl.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-xl p-3 text-center border transition-colors ${
                  isCurrent
                    ? 'border-sage bg-sage-soft'
                    : reached
                      ? 'border-hairline bg-surface-alt'
                      : 'border-dashed border-hairline bg-surface opacity-70'
                }`}
              >
                <span className="block font-mono text-xs text-ink-muted tabular-nums">
                  Ур. {lvl.level}
                </span>
                <span className="mt-1 block text-xs font-semibold text-ink leading-snug">
                  {lvl.title}
                </span>
                <span className="mt-1 block text-[11px] text-ink-muted tabular-nums">
                  {lvl.minRows} р.
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-semibold text-ink">
            Спутники для вязания
          </h3>
          <span className="text-xs text-ink-muted">
            Стартовые доступны сразу · редких можно пригласить за клубки
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PET_CATALOG.map((pet) => {
            const unlocked = state.pet.unlockedSpecies.includes(pet.id);
            const active = state.pet.species === pet.id;
            const canAfford = state.yarnCoins >= pet.cost;

            return (
              <div
                key={pet.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors bg-surface ${
                  active ? 'border-sage' : 'border-hairline'
                }`}
              >
                <div className="flex items-start gap-4">
                  <PetPortrait
                    species={pet.id}
                    equippedAccessories={[]}
                    interactive={unlocked}
                    size="sm"
                    className={`shrink-0 ${!unlocked ? 'opacity-65 grayscale-[0.25]' : ''}`}
                  />
                  <div className="min-w-0">
                    <h4 className="font-display text-lg font-semibold text-ink">{pet.name}</h4>
                    <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                      {pet.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between">
                  <span className="text-xs text-ink-muted tabular-nums">
                    {pet.starter ? 'Стартовый' : unlocked ? 'В коллекции' : `${pet.cost} клубков`}
                  </span>

                  {active ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage">
                      <Check className="w-3.5 h-3.5" />
                      Выбран
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectSpecies(pet.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Выбрать
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuySpecies(pet.id)}
                      disabled={!canAfford}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber text-white text-xs font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      Пригласить
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Costumes Wardrobe with live preview on current chibi pet */}
      <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-semibold text-ink flex items-center gap-2">
            <Shirt className="w-4 h-4 text-sage" />
            Костюмы питомца
          </h3>
          <span className="text-xs text-ink-muted">
            Нажмите на костюм, чтобы сразу примерить его на {state.pet.name}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {COSTUME_CATALOG.map((costume) => {
            const unlocked =
              costume.cost === 0 ||
              (state.pet.unlockedCostumes ?? []).includes(costume.id);
            const equipped = (state.pet.equippedCostume ?? 'none') === costume.id;
            const canAfford = state.yarnCoins >= costume.cost;

            return (
              <button
                key={costume.id}
                type="button"
                onClick={() => onBuyOrEquipCostume(costume.id)}
                disabled={!unlocked && !canAfford}
                className={`rounded-2xl border p-3 flex flex-col items-center text-center transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  equipped
                    ? 'border-sage bg-sage-soft ring-1 ring-sage/30'
                    : 'border-hairline bg-surface-alt hover:border-sage/60'
                }`}
              >
                <PetPortrait
                  species={state.pet.species}
                  equippedAccessories={[]}
                  equippedCostume={costume.id}
                  size="sm"
                  className="!w-16 !h-16 !rounded-xl"
                />
                <span className="mt-2 text-xs font-semibold text-ink leading-tight">
                  {costume.name}
                </span>
                <span
                  className={`mt-1 text-[11px] font-medium tabular-nums ${
                    equipped ? 'text-sage' : 'text-ink-muted'
                  }`}
                >
                  {equipped
                    ? 'Надет'
                    : unlocked
                      ? 'Примерить'
                      : `${costume.cost} кл.`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-hairline bg-surface p-6">
          <h3 className="font-display text-xl font-semibold text-ink flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-amber" />
            Аксессуары питомца
          </h3>
          <div className="mt-4 divide-y divide-hairline">
            {ACCESSORY_CATALOG.map((item) => {
              const unlocked = state.pet.unlockedAccessories.includes(item.id);
              const equipped = state.pet.equippedAccessories.includes(item.id);
              const canAfford = state.yarnCoins >= item.cost;

              return (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-ink">{item.name}</h4>
                    <p className="text-xs text-ink-muted mt-0.5">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBuyOrEquipAccessory(item.id)}
                    disabled={!unlocked && !canAfford}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      equipped
                        ? 'bg-sage-soft text-sage'
                        : unlocked
                          ? 'bg-ink text-canvas hover:opacity-90'
                          : 'bg-amber text-white hover:opacity-90'
                    }`}
                  >
                    {equipped ? 'Снять' : unlocked ? 'Надеть' : `${item.cost} кл.`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-6">
          <h3 className="font-display text-xl font-semibold text-ink">
            Рамки для стены работ
          </h3>
          <div className="mt-4 divide-y divide-hairline">
            {FRAME_CATALOG.map((frame) => {
              const unlocked = state.pet.unlockedFrames.includes(frame.id);
              const active = state.pet.activeFrame === frame.id;
              const canAfford = state.yarnCoins >= frame.cost;

              return (
                <div key={frame.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg shrink-0 ${frame.borderClass}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-ink">{frame.name}</h4>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">{frame.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBuyOrSelectFrame(frame.id)}
                    disabled={!unlocked && !canAfford}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-sage-soft text-sage'
                        : unlocked
                          ? 'bg-ink text-canvas hover:opacity-90'
                          : 'bg-amber text-white hover:opacity-90'
                    }`}
                  >
                    {active ? 'Выбрана' : unlocked ? 'Выбрать' : `${frame.cost} кл.`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
        </div>
      )}
    </div>
  );
}
