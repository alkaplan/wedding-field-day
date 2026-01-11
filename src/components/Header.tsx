import type { ViewMode } from '../types';

interface HeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  plannedCount: number;
}

export function Header({ currentView, onViewChange, plannedCount }: HeaderProps) {
  const navItems: { view: ViewMode; label: string; emoji: string }[] = [
    { view: 'browse', label: 'Browse', emoji: '🎯' },
    { view: 'spinner', label: 'Spin!', emoji: '🎡' },
    { view: 'planner', label: 'My Plan', emoji: '📋' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary-500 via-fun-pink to-secondary-500 bg-clip-text text-transparent">
            Wedding Field Day
          </h1>

          <nav className="flex gap-2">
            {navItems.map(({ view, label, emoji }) => (
              <button
                key={view}
                onClick={() => onViewChange(view)}
                className={`
                  px-4 py-2 rounded-full font-semibold transition-all duration-200
                  flex items-center gap-2
                  ${currentView === view
                    ? 'bg-gradient-to-r from-primary-500 to-fun-pink text-white shadow-lg scale-105'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:scale-105'
                  }
                `}
              >
                <span>{emoji}</span>
                <span>{label}</span>
                {view === 'planner' && plannedCount > 0 && (
                  <span className="bg-white/30 text-xs px-2 py-0.5 rounded-full">
                    {plannedCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
