import { Info, Moon, Plus, Sun } from 'lucide-react';
import { TabId } from '../../types/knitpet';

export interface NavDestination {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: typeof Info;
}

interface TopAppBarProps {
  activeTab: TabId;
  desktopItems: NavDestination[];
  isDark: boolean;
  onSelectTab: (tab: TabId) => void;
  onCreateProject: () => void;
  onToggleTheme: () => void;
}

/**
 * Адаптивная верхняя панель приложения (Material Design 3 Top App Bar).
 * Содержит 3 зоны: бренд слева, навигацию по вкладкам на широких экранах и действия справа.
 */
export function TopAppBar({
  activeTab,
  desktopItems,
  isDark,
  onSelectTab,
  onCreateProject,
  onToggleTheme,
}: TopAppBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-md-container-low/92 backdrop-blur-md border-b border-md-outline-variant/60">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Левая зона: бренд и возврат на главную */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
          aria-label="Перейти на главную страницу YarnMate"
        >
          <span className="w-9 h-9 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-display font-bold text-base transition-transform group-hover:scale-105">
            Y
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            YarnMate
          </span>
        </button>

        {/* Центральная зона: навигация для планшетов и ПК */}
        <nav
          aria-label="Разделы приложения"
          className="hidden lg:flex items-center gap-1 text-sm font-medium text-ink-muted"
        >
          {desktopItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-3.5 py-2 rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-md-secondary-container text-md-on-secondary-container font-semibold'
                    : 'hover:bg-md-container hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Правая зона: быстрые действия (тема, информация, новый проект) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Включить светлую тему' : 'Включить вечернюю тему'}
            aria-label={isDark ? 'Включить светлую тему' : 'Включить вечернюю тему'}
            className="w-10 h-10 rounded-full flex items-center justify-center text-ink-muted hover:bg-md-container hover:text-ink transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('about')}
            title="О приложении"
            aria-label="О приложении"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              activeTab === 'about'
                ? 'bg-md-secondary-container text-md-on-secondary-container'
                : 'text-ink-muted hover:bg-md-container hover:text-ink'
            }`}
          >
            <Info className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onCreateProject}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-sage text-white text-xs sm:text-sm font-semibold hover:bg-sage-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Проект</span>
          </button>
        </div>
      </div>
    </header>
  );
}
