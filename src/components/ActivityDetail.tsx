import type { Activity } from '../types';
import { CATEGORY_LABELS, ACTIVITY_LEVEL_LABELS } from '../types';

interface ActivityDetailProps {
  activity: Activity;
  onClose: () => void;
  onAddToPlan: () => void;
  isPlanned: boolean;
  isCustom?: boolean;
  onDelete?: () => void;
}

const categoryColors: Record<string, string> = {
  classic: 'from-orange-400 to-orange-500',
  lawn: 'from-emerald-400 to-emerald-500',
  water: 'from-blue-400 to-blue-500',
  team: 'from-purple-400 to-purple-500',
  quirky: 'from-pink-400 to-pink-500',
};

export function ActivityDetail({ activity, onClose, onAddToPlan, isPlanned, isCustom, onDelete }: ActivityDetailProps) {
  const funFactorStars = '⭐'.repeat(activity.funFactor);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r ${categoryColors[activity.category]} p-6 rounded-t-3xl`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-6xl">{activity.emoji}</span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-white">{activity.name}</h2>
                  {isCustom && (
                    <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                      Custom
                    </span>
                  )}
                </div>
                <span className="text-white/80 text-sm">
                  {CATEGORY_LABELS[activity.category]}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white text-3xl font-light"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <p className="text-gray-700 text-lg">{activity.description}</p>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">👥</p>
              <p className="text-sm text-gray-600">Players</p>
              <p className="font-bold">{activity.playerCount.min}-{activity.playerCount.max}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">⏱️</p>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="font-bold">{activity.duration}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">💪</p>
              <p className="text-sm text-gray-600">Intensity</p>
              <p className="font-bold">{ACTIVITY_LEVEL_LABELS[activity.activityLevel]}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">🎉</p>
              <p className="text-sm text-gray-600">Fun Factor</p>
              <p className="font-bold">{funFactorStars}</p>
            </div>
          </div>

          {/* Rules */}
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <span>📜</span> How to Play
            </h3>
            <div className="bg-gray-50 rounded-xl p-4">
              {activity.rules.split('\n').map((rule, index) => (
                <p key={index} className="text-gray-700 mb-1">{rule}</p>
              ))}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <span>🎒</span> Equipment Needed
            </h3>
            <div className="flex flex-wrap gap-2">
              {activity.equipment.map((item, index) => (
                <span
                  key={index}
                  className="bg-secondary-100 text-secondary-700 px-3 py-1.5 rounded-full text-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onAddToPlan}
              className={`
                w-full py-4 rounded-xl text-lg font-bold transition-all duration-200
                ${isPlanned
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gradient-to-r from-primary-500 to-fun-pink text-white hover:shadow-lg hover:scale-[1.02]'
                }
              `}
            >
              {isPlanned ? '✓ View in Planner' : '+ Add to My Plan'}
            </button>

            {isCustom && onDelete && (
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this custom activity?')) {
                    onDelete();
                  }
                }}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
              >
                Delete Custom Activity
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
