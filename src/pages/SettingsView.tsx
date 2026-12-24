import React, { useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Download,
  Info,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  UserRound,
  Vibrate,
} from 'lucide-react';
import { AppState } from '../types/knitpet';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsViewProps {
  state: AppState;
  profileName: string;
  onLogoutProfile: () => void;
  onToggleTheme: () => void;
  onToggleHaptics: () => void;
  onRequestNotifications: () => void;
  onSetBreakInterval: (min: 30 | 45 | 60) => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onResetAllData: () => void;
  onOpenAbout: () => void;
}

/**
 * Переключатель в стиле Material Design 3 (Switch).
 */
function M3Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-12 h-7 rounded-full border-2 transition-colors shrink-0 cursor-pointer ${
        checked
          ? 'bg-sage border-sage'
          : 'bg-md-container-highest border-md-outline-variant'
      }`}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked
            ? 'left-[22px] w-5 h-5 bg-white'
            : 'left-[3px] w-4 h-4 bg-ink-muted'
        }`}
      />
    </button>
  );
}

/**
 * Страница настроек приложения (Material Design 3 Settings).
 * Управляет темой, тактильным откликом, уведомлениями, интервалом перерывов,
 * резервным копированием JSON, установкой PWA и сбросом локальных данных.
 */
export function SettingsView({
  state,
  profileName,
  onLogoutProfile,
  onToggleTheme,
  onToggleHaptics,
  onRequestNotifications,
  onSetBreakInterval,
  onExportJson,
  onImportJson,
  onResetAllData,
  onOpenAbout,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const isDark = state.theme === 'dark';

  /** Чтение выбранного JSON-файла резервной копии и передача на восстановление. */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-sage">
          Параметры
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Настройки
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Все изменения сохраняются мгновенно и действуют на Android и в браузере.
        </p>
      </header>

      {/* Профиль */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-11 h-11 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
            <UserRound className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">Активный профиль</p>
            <p className="mt-0.5 truncate text-base font-semibold text-ink">{profileName}</p>
            <p className="text-xs text-ink-muted">Данные сохраняются отдельно на этом устройстве</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogoutProfile}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-md-container-high text-ink text-sm font-semibold hover:bg-md-container-highest cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Выйти
        </button>
      </section>

      {/* Внешний вид и отклик */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 divide-y divide-md-outline-variant/50 overflow-hidden">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center shrink-0">
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Вечерняя тёмная тема</p>
              <p className="text-xs text-ink-muted">Комфортный контраст для вязания при лампе</p>
            </div>
          </div>
          <M3Switch checked={isDark} onChange={onToggleTheme} label="Вечерняя тёмная тема" />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-container-high text-ink flex items-center justify-center shrink-0">
              <Vibrate className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Вибрация при нажатиях</p>
              <p className="text-xs text-ink-muted">Мягкий отклик счётчика на Android</p>
            </div>
          </div>
          <M3Switch
            checked={state.hapticsEnabled}
            onChange={onToggleHaptics}
            label="Вибрация при нажатиях"
          />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-amber-soft text-amber-ink flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Уведомления браузера</p>
              <p className="text-xs text-ink-muted">
                Напоминания о перерывах и нужных рядах
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestNotifications}
            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              state.notificationsEnabled
                ? 'bg-md-primary-container text-md-on-primary-container'
                : 'bg-md-container-high text-ink hover:bg-md-container-highest'
            }`}
          >
            {state.notificationsEnabled ? 'Включены' : 'Разрешить'}
          </button>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-container-high text-ink flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Напоминание о разминке</p>
              <p className="text-xs text-ink-muted">Как часто предлагать короткий перерыв</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-md-container-highest self-start sm:self-center">
            {([30, 45, 60] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => onSetBreakInterval(min)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  state.timer.breakIntervalMin === min
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {min} мин
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Установка и резервное копирование */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Данные и установка приложения
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Проекты, склад пряжи, схемы и питомец сохраняются в localStorage и IndexedDB.
            </p>
          </div>
          <PWAInstallButton compact />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Экспорт JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-md-container-high text-ink text-sm font-semibold hover:bg-md-container-highest transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Импорт JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="sr-only"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full text-rust text-sm font-medium hover:bg-rust/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Сбросить профиль
          </button>
        </div>
      </section>

      {/* Ссылка на страницу «О приложении» */}
      <button
        type="button"
        onClick={onOpenAbout}
        className="w-full rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 flex items-center justify-between gap-4 hover:bg-md-container transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">О приложении YarnMate</p>
            <p className="text-xs text-ink-muted">Версия, возможности, запуск на Android и в браузере</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-sage whitespace-nowrap">Открыть</span>
      </button>

      {/* Модальное окно подтверждения сброса */}
      {confirmReset && (
        <div
          onClick={() => setConfirmReset(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-surface border border-md-outline-variant p-6 shadow-xl"
          >
            <h3 className="font-display text-xl font-semibold text-ink">
              Сбросить профиль?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Будут удалены проекты, склад пряжи, схемы, фото, PDF, статистика, настройки и данные питомца. Рекомендуем сначала сделать экспорт JSON. Это действие нельзя отменить.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] px-4 rounded-full text-sm font-medium text-ink hover:bg-md-container cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[42px] px-5 rounded-full bg-rust text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Сбросить профиль
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
