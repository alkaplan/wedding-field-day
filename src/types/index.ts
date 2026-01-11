export type Category = 'classic' | 'lawn' | 'water' | 'team' | 'quirky';
export type ActivityLevel = 'low' | 'medium' | 'high';

export interface Activity {
  id: string;
  name: string;
  description: string;
  rules: string;
  category: Category;
  playerCount: { min: number; max: number };
  equipment: string[];
  activityLevel: ActivityLevel;
  duration: string;
  funFactor: number;
  emoji: string;
}

export interface ScheduledActivity {
  id: string;
  activity: Activity;
  startTime: string; // "10:00", "10:30", etc.
  durationMinutes: number;
  playerCount: number;
  notes?: string;
}

export interface Field {
  id: string;
  name: string;
  color: string;
  activities: ScheduledActivity[];
}

export interface QueuedActivity {
  id: string;
  activity: Activity;
  playerCount: number;
}

export interface EventPlan {
  fields: Field[];
  eventStartTime: string; // "10:00"
  eventEndTime: string; // "14:00"
  unscheduledActivities: QueuedActivity[];
}

export type ViewMode = 'browse' | 'spinner' | 'planner';

export const CATEGORY_LABELS: Record<Category, string> = {
  classic: 'Classic Field Day',
  lawn: 'Lawn Games',
  water: 'Water Fun',
  team: 'Team Sports',
  quirky: 'Quirky & Wedding',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  classic: 'bg-fun-orange',
  lawn: 'bg-fun-green',
  water: 'bg-fun-blue',
  team: 'bg-fun-purple',
  quirky: 'bg-fun-pink',
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  low: 'Chill',
  medium: 'Active',
  high: 'Intense',
};

export const FIELD_COLORS = [
  { name: 'Red', value: '#ef4444', bg: 'bg-red-500', light: 'bg-red-100', border: 'border-red-400' },
  { name: 'Orange', value: '#f97316', bg: 'bg-orange-500', light: 'bg-orange-100', border: 'border-orange-400' },
  { name: 'Yellow', value: '#eab308', bg: 'bg-yellow-500', light: 'bg-yellow-100', border: 'border-yellow-400' },
  { name: 'Green', value: '#22c55e', bg: 'bg-green-500', light: 'bg-green-100', border: 'border-green-400' },
  { name: 'Blue', value: '#3b82f6', bg: 'bg-blue-500', light: 'bg-blue-100', border: 'border-blue-400' },
  { name: 'Purple', value: '#a855f7', bg: 'bg-purple-500', light: 'bg-purple-100', border: 'border-purple-400' },
  { name: 'Pink', value: '#ec4899', bg: 'bg-pink-500', light: 'bg-pink-100', border: 'border-pink-400' },
];
