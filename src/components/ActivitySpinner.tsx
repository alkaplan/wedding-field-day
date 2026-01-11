import { useState, useCallback } from 'react';
import type { Activity } from '../types';

interface ActivitySpinnerProps {
  activities: Activity[];
  onActivitySelected: (activity: Activity) => void;
  onAddToPlan: (activity: Activity) => void;
  isPlanned: (activity: Activity) => boolean;
}

export function ActivitySpinner({ activities, onActivitySelected, onAddToPlan, isPlanned }: ActivitySpinnerProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const spin = useCallback(() => {
    if (isSpinning || activities.length === 0) return;

    setIsSpinning(true);
    setSelectedActivity(null);
    setShowConfetti(false);

    // Animate through activities
    let count = 0;
    const totalSpins = 20 + Math.floor(Math.random() * 10);
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * activities.length);
      setSelectedActivity(activities[randomIndex]);
      count++;

      if (count >= totalSpins) {
        clearInterval(interval);
        const finalIndex = Math.floor(Math.random() * activities.length);
        const finalActivity = activities[finalIndex];
        setSelectedActivity(finalActivity);
        setIsSpinning(false);
        setShowConfetti(true);

        // Hide confetti after animation
        setTimeout(() => setShowConfetti(false), 3000);
      }
    }, 100 + count * 10); // Slow down as we approach the end
  }, [activities, isSpinning]);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                backgroundColor: ['#ff6b9d', '#ff9f43', '#feca57', '#1dd1a1', '#54a0ff', '#a55eea'][
                  Math.floor(Math.random() * 6)
                ],
                width: '10px',
                height: '10px',
                borderRadius: Math.random() > 0.5 ? '50%' : '0',
              }}
            />
          ))}
        </div>
      )}

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Activity Spinner</h2>
        <p className="text-gray-600">
          Can't decide? Let fate choose your next activity!
        </p>
        <p className="text-sm text-gray-500 mt-1">
          {activities.length} activities in the mix
        </p>
      </div>

      {/* Spinner Card */}
      <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
        <div
          className={`
            min-h-[300px] flex flex-col items-center justify-center
            rounded-2xl border-4 border-dashed
            ${isSpinning ? 'border-primary-400 bg-primary-50' : 'border-gray-200 bg-gray-50'}
            transition-all duration-300
          `}
        >
          {selectedActivity ? (
            <div className={`text-center ${isSpinning ? 'animate-pulse' : 'animate-bounce-in'}`}>
              <span className="text-8xl mb-4 block">{selectedActivity.emoji}</span>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {selectedActivity.name}
              </h3>
              {!isSpinning && (
                <p className="text-gray-600 max-w-md mx-auto mb-4">
                  {selectedActivity.description}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <span className="text-8xl mb-4 block">🎡</span>
              <p className="text-xl">Press the button to spin!</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button
            onClick={spin}
            disabled={isSpinning || activities.length === 0}
            className={`
              flex-1 py-4 rounded-xl text-xl font-bold transition-all duration-200
              ${isSpinning
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-secondary-400 to-secondary-500 text-white hover:shadow-lg hover:scale-105'
              }
            `}
          >
            {isSpinning ? '🎰 Spinning...' : '🎯 Spin!'}
          </button>

          {selectedActivity && !isSpinning && (
            <>
              <button
                onClick={() => onActivitySelected(selectedActivity)}
                className="flex-1 py-4 rounded-xl text-xl font-bold bg-gray-100 hover:bg-gray-200 transition-all"
              >
                📖 View Details
              </button>
              <button
                onClick={() => onAddToPlan(selectedActivity)}
                className={`
                  flex-1 py-4 rounded-xl text-xl font-bold transition-all duration-200
                  ${isPlanned(selectedActivity)
                    ? 'bg-green-500 text-white'
                    : 'bg-gradient-to-r from-primary-500 to-fun-pink text-white hover:shadow-lg'
                  }
                `}
              >
                {isPlanned(selectedActivity) ? '✓ Planned' : '+ Add to Plan'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <span>💡</span> Tips
        </h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Use the filters on the Browse tab to limit which activities can be picked</li>
          <li>• Spin multiple times and add your favorites to the plan</li>
          <li>• Great for brainstorming sessions with your wedding party!</li>
        </ul>
      </div>
    </div>
  );
}
