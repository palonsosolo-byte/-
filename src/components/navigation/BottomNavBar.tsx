import { TabId } from '../../types/knitpet';
import { NavDestination } from './TopAppBar';

interface BottomNavBarProps {
  activeTab: TabId;
  items: NavDestination[];
  onSelectTab: (tab: TabId) => void;
}

/**
 * Нижняя панель навигации в стиле Material Design 3 (Navigation Bar).
 * Используется на мобильных экранах и Android-устройствах; содержит 5 разделов
 * с характерной овальной подсветкой активной иконки (active indicator pill).
 */
export function BottomNavBar({ activeTab, items, onSelectTab }: BottomNavBarProps) {
  return (
    <nav
      aria-label="Основная навигация"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[72px] pb-safe bg-md-container-low/96 backdrop-blur-md border-t border-md-outline-variant/60"
    >
      <div className="max-w-lg mx-auto h-[72px] px-1 grid grid-cols-5 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (item.id === 'home' && (activeTab === 'stats' || activeTab === 'patterns')) ||
            (item.id === 'settings' && activeTab === 'about');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={activeTab === item.id ? 'page' : undefined}
              className="group min-h-[56px] flex flex-col items-center justify-center gap-1 cursor-pointer touch-manipulation focus:outline-none"
            >
              <span
                className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
                  isActive
                    ? 'bg-md-secondary-container text-md-on-secondary-container'
                    : 'text-ink-muted group-hover:bg-md-container'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.3 : 1.85} />
              </span>
              <span
                className={`text-[11px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                  isActive ? 'font-bold text-ink' : 'font-medium text-ink-muted'
                }`}
              >
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
