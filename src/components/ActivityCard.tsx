import type { Activity } from '../types';
import { CATEGORY_LABELS, ACTIVITY_LEVEL_LABELS } from '../types';

interface ActivityCardProps {
  activity: Activity;
  onClick: () => void;
  onAddToPlan: () => void;
  isPlanned: boolean;
}

const categoryColors: Record<string, string> = {
  classic: 'from-orange-400 to-orange-500',
  lawn: 'from-emerald-400 to-emerald-500',
  water: 'from-blue-400 to-blue-500',
  team: 'from-purple-400 to-purple-500',
  quirky: 'from-pink-400 to-pink-500',
};

const levelColors: Record<string, string> = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700',
};

export function ActivityCard({ activity, onClick, onAddToPlan, isPlanned }: ActivityCardProps) {
  const funFactorStars = '⭐'.repeat(activity.funFactor);

  return (
    <div
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group hover:-translate-y-1"
      onClick={onClick}
    >
      <div className={`h-2 bg-gradient-to-r ${categoryColors[activity.category]}`} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{activity.emoji}</span>
            <div>
              <h3 className="font-bold text-lg text-gray-800 group-hover:text-primary-600 transition-colors">
                {activity.name}
              </h3>
              <span className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${categoryColors[activity.category]} text-white`}>
                {CATEGORY_LABELS[activity.category]}
              </span>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {activity.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`text-xs px-2 py-1 rounded-full ${levelColors[activity.activityLevel]}`}>
            {ACTIVITY_LEVEL_LABELS[activity.activityLevel]}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            {activity.playerCount.min}-{activity.playerCount.max} players
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            {activity.duration}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm" title={`Fun factor: ${activity.funFactor}/5`}>
            {funFactorStars}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlan();
            }}
            className={`
              px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200
              ${isPlanned
                ? 'bg-green-500 text-white hover:bg-red-500'
                : 'bg-gradient-to-r from-primary-500 to-fun-pink text-white hover:shadow-lg hover:scale-105'
              }
            `}
          >
            {isPlanned ? '✓ Planned' : '+ Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
