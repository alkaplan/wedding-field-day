import { useState } from 'react';
import type { Activity, Category, ActivityLevel } from '../types';
import { CATEGORY_LABELS, ACTIVITY_LEVEL_LABELS } from '../types';

interface AddActivityFormProps {
  onSave: (activity: Activity) => void;
  onCancel: () => void;
}

const EMOJI_SUGGESTIONS = [
  '🎯', '🏃', '⚽', '🏀', '🎾', '🏐', '🎳', '🎪', '🎭', '🎨',
  '🎵', '🎶', '🎤', '🎬', '🎲', '🃏', '🧩', '🎮', '🏆', '🥇',
  '🎖️', '🏅', '⭐', '🌟', '✨', '💫', '🎉', '🎊', '🎁', '🎀',
  '🦋', '🌸', '🌺', '🌻', '🌼', '💐', '🍀', '🌿', '🌴', '🏝️',
  '⛱️', '🏕️', '🎪', '🎠', '🎡', '🎢', '🚀', '🎈', '🎏', '🪁',
];

function generateId() {
  return 'custom-' + Math.random().toString(36).substring(2, 9);
}

export function AddActivityForm({ onSave, onCancel }: AddActivityFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');
  const [category, setCategory] = useState<Category>('quirky');
  const [minPlayers, setMinPlayers] = useState(2);
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [equipment, setEquipment] = useState('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('medium');
  const [duration, setDuration] = useState('15-20 min');
  const [funFactor, setFunFactor] = useState(4);
  const [emoji, setEmoji] = useState('🎯');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;

    const newActivity: Activity = {
      id: generateId(),
      name: name.trim(),
      description: description.trim() || `A custom activity: ${name}`,
      rules: rules.trim() || 'Have fun!',
      category,
      playerCount: { min: minPlayers, max: maxPlayers },
      equipment: equipment.split(',').map(e => e.trim()).filter(Boolean),
      activityLevel,
      duration,
      funFactor,
      emoji,
    };

    onSave(newActivity);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-fun-green to-primary-500 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Create Custom Activity</h3>
            <button onClick={onCancel} className="text-white/80 hover:text-white text-2xl">
              ×
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="space-y-4">
            {/* Name and Emoji */}
            <div className="flex gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="w-16 h-16 text-4xl border-2 border-gray-200 rounded-xl hover:border-primary-400 transition-colors flex items-center justify-center"
                >
                  {emoji}
                </button>
                {showEmojiPicker && (
                  <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border p-3 z-20 w-64">
                    <div className="grid grid-cols-10 gap-1">
                      {EMOJI_SUGGESTIONS.map((e) => (
                        <button
                          key={e}
                          type="button"
                          onClick={() => {
                            setEmoji(e);
                            setShowEmojiPicker(false);
                          }}
                          className="text-xl hover:bg-gray-100 rounded p-1"
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t">
                      <input
                        type="text"
                        placeholder="Or type any emoji..."
                        className="w-full px-2 py-1 border rounded text-sm"
                        onChange={(e) => {
                          if (e.target.value) {
                            setEmoji(e.target.value.slice(-2));
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Balloon Pop Relay"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A brief description of the activity..."
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
              />
            </div>

            {/* Rules */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rules / How to Play</label>
              <textarea
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                placeholder="Step by step rules..."
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
              />
            </div>

            {/* Category and Activity Level */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
                >
                  {(Object.entries(CATEGORY_LABELS) as [Category, string][]).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Activity Level</label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
                >
                  {(Object.entries(ACTIVITY_LEVEL_LABELS) as [ActivityLevel, string][]).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Player Count */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Players</label>
                <input
                  type="number"
                  min="1"
                  value={minPlayers}
                  onChange={(e) => setMinPlayers(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Players</label>
                <input
                  type="number"
                  min="1"
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Math.max(minPlayers, parseInt(e.target.value) || minPlayers))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
              >
                <option value="5-10 min">5-10 min</option>
                <option value="10-15 min">10-15 min</option>
                <option value="15-20 min">15-20 min</option>
                <option value="20-30 min">20-30 min</option>
                <option value="30-45 min">30-45 min</option>
                <option value="45-60 min">45-60 min</option>
                <option value="60+ min">60+ min</option>
              </select>
            </div>

            {/* Equipment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Equipment Needed</label>
              <input
                type="text"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="Balloons, string, music (comma separated)"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-400 focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">Separate items with commas</p>
            </div>

            {/* Fun Factor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fun Factor: {funFactor}/5
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setFunFactor(n)}
                    className={`text-2xl transition-transform hover:scale-110 ${
                      n <= funFactor ? '' : 'grayscale opacity-30'
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-fun-green to-primary-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
