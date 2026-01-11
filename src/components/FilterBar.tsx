import type { Category, ActivityLevel } from '../types';
import { CATEGORY_LABELS, ACTIVITY_LEVEL_LABELS } from '../types';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedCategories: Category[];
  onCategoryToggle: (category: Category) => void;
  selectedLevels: ActivityLevel[];
  onLevelToggle: (level: ActivityLevel) => void;
  onClearFilters: () => void;
}

const categoryColors: Record<Category, string> = {
  classic: 'bg-orange-500',
  lawn: 'bg-emerald-500',
  water: 'bg-blue-500',
  team: 'bg-purple-500',
  quirky: 'bg-pink-500',
};

export function FilterBar({
  searchTerm,
  onSearchChange,
  selectedCategories,
  onCategoryToggle,
  selectedLevels,
  onLevelToggle,
  onClearFilters,
}: FilterBarProps) {
  const hasFilters = searchTerm || selectedCategories.length > 0 || selectedLevels.length > 0;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 mb-6">
      <div className="flex flex-col gap-4">
        {/* Search */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search activities..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none transition-colors"
          />
        </div>

        {/* Category Filters */}
        <div>
          <p className="text-sm font-semibold text-gray-600 mb-2">Categories</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((category) => (
              <button
                key={category}
                onClick={() => onCategoryToggle(category)}
                className={`
                  px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200
                  ${selectedCategories.includes(category)
                    ? `${categoryColors[category]} text-white shadow-md`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Level Filters */}
        <div>
          <p className="text-sm font-semibold text-gray-600 mb-2">Activity Level</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(ACTIVITY_LEVEL_LABELS) as ActivityLevel[]).map((level) => (
              <button
                key={level}
                onClick={() => onLevelToggle(level)}
                className={`
                  px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200
                  ${selectedLevels.includes(level)
                    ? 'bg-gray-800 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {ACTIVITY_LEVEL_LABELS[level]}
              </button>
            ))}
          </div>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <button
            onClick={onClearFilters}
            className="self-start text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
