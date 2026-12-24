import {
  CheckCircle2,
  Globe,
  HardDrive,
  Heart,
  Layers,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { AppState, TabId } from '../types/knitpet';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface AboutViewProps {
  state: AppState;
  onNavigate: (tab: TabId) => void;
}

const APP_VERSION = '2.0.0';

/**
 * Страница информации о приложении YarnMate (Material Design 3 About).
 * Рассказывает о возможностях, единой кодовой базе для Android и браузера,
 * офлайн-хранении данных и способах установки.
 */
export function AboutView({ state, onNavigate }: AboutViewProps) {
  const isOnline = useOnlineStatus();

  const features = [
    {
      icon: Layers,
      title: 'Единый исходный код',
      desc: 'Одно приложение на React, TypeScript и Tailwind CSS работает в браузере и устанавливается на Android как PWA.',
    },
    {
      icon: WifiOff,
      title: 'Полная офлайн-работа',
      desc: 'Service Worker кэширует интерфейс, а проекты, склад пряжи и схемы доступны без интернета.',
    },
    {
      icon: HardDrive,
      title: 'Локальная приватность',
      desc: 'Ваши данные хранятся на устройстве в отдельном локальном профиле. Синхронизация между устройствами не выполняется.',
    },
    {
      icon: Heart,
      title: 'Заботливый компаньон',
      desc: '7 чиби-питомцев с костюмами, уютной комнатой и мини-игрой — никакого давления или штрафов за перерывы.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="rounded-[28px] bg-md-container-low border border-md-outline-variant/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-[20px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-display text-3xl font-bold shrink-0">
            Y
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">YarnMate</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Версия {APP_VERSION} · Материал-дизайн 3 (M3)
            </p>
            <p className="mt-2 text-xs text-ink-muted flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  isOnline ? 'bg-sage' : 'bg-amber'
                }`}
              />
              {isOnline ? 'Сеть доступна · всё готово к работе' : 'Офлайн-режим · данные защищены'}
            </p>
          </div>
        </div>

        <PWAInstallButton />
      </header>

      {/* Ключевые особенности */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-[22px] bg-md-container-low border border-md-outline-variant/55 p-5 space-y-2"
            >
              <span className="w-10 h-10 rounded-2xl bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <h2 className="font-display text-lg font-semibold text-ink">{item.title}</h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Краткая сводка локальной библиотеки */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Ваша библиотека на этом устройстве</h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-ink tabular-nums">
              {state.projects.length}
            </span>
            <span className="text-xs text-ink-muted">проектов</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-sage tabular-nums">
              {(state.yarnStash ?? []).length}
            </span>
            <span className="text-xs text-ink-muted">позиций пряжи</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-ink tabular-nums">
              {state.totalRowsAllTime}
            </span>
            <span className="text-xs text-ink-muted">всего рядов</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-amber tabular-nums">
              {state.yarnCoins}
            </span>
            <span className="text-xs text-ink-muted">клубков</span>
          </div>
        </div>
      </section>

      {/* Инструкция запуска на Android и в браузере */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Как установить на Android и использовать в браузере
        </h2>
        <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
          <div className="flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Android (Chrome / Edge):</strong> откройте приложение по ссылке, нажмите кнопку «Установить YarnMate» или меню браузера ⋮ → «Добавить на главный экран». Иконка появится среди приложений и будет открываться на весь экран без рамок браузера.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Компьютер и браузер:</strong> приложение полностью адаптивно и работает в любом современном браузере. Доступны горячие клавиши счётчика (Пробел / стрелки вверх и вниз).
            </p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Экспорт и печать:</strong> карточки проектов, стена готовых работ и опись склада пряжи сохраняются в PNG и PDF без сторонних сервисов.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[42px] px-5 rounded-full bg-sage text-white text-xs sm:text-sm font-semibold hover:bg-sage-hover cursor-pointer"
          >
            На главную
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="min-h-[42px] px-5 rounded-full bg-md-container-high text-ink text-xs sm:text-sm font-semibold hover:bg-md-container-highest cursor-pointer"
          >
            Перейти в настройки
          </button>
        </div>
      </section>
    </div>
  );
}
