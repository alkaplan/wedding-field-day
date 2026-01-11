import { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { ActivityCard } from './components/ActivityCard';
import { FilterBar } from './components/FilterBar';
import { ActivityDetail } from './components/ActivityDetail';
import { ActivitySpinner } from './components/ActivitySpinner';
import { EventPlanner } from './components/EventPlanner';
import { AddActivityForm } from './components/AddActivityForm';
import { useLocalStorage } from './hooks/useLocalStorage';
import { activities as defaultActivities } from './data/activities';
import type { Activity, Category, ActivityLevel, ViewMode, EventPlan } from './types';

const DEFAULT_EVENT_PLAN: EventPlan = {
  fields: [],
  eventStartTime: '10:00',
  eventEndTime: '14:00',
  unscheduledActivities: [],
};

function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('browse');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<ActivityLevel[]>([]);
  const [eventPlan, setEventPlan] = useLocalStorage<EventPlan>('wedding-field-day-plan-v3', DEFAULT_EVENT_PLAN);
  const [customActivities, setCustomActivities] = useLocalStorage<Activity[]>('wedding-field-day-custom-activities', []);
  const [showAddActivity, setShowAddActivity] = useState(false);

  // Combine default and custom activities
  const allActivities = useMemo(() => {
    return [...defaultActivities, ...customActivities];
  }, [customActivities]);

  const filteredActivities = useMemo(() => {
    return allActivities.filter((activity) => {
      const matchesSearch = searchTerm === '' ||
        activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = selectedCategories.length === 0 ||
        selectedCategories.includes(activity.category);

      const matchesLevel = selectedLevels.length === 0 ||
        selectedLevels.includes(activity.activityLevel);

      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [allActivities, searchTerm, selectedCategories, selectedLevels]);

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleLevelToggle = (level: ActivityLevel) => {
    setSelectedLevels((prev) =>
      prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level]
    );
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategories([]);
    setSelectedLevels([]);
  };

  // Count total activities in the plan (scheduled + queued)
  const scheduledCount = eventPlan.fields.reduce(
    (sum, field) => sum + field.activities.length,
    0
  );
  const queuedCount = eventPlan.unscheduledActivities?.length || 0;
  const plannedActivityCount = scheduledCount + queuedCount;

  // Check if an activity is anywhere in the plan (scheduled or queued)
  const isActivityPlanned = (activity: Activity) => {
    const inSchedule = eventPlan.fields.some(field =>
      field.activities.some(a => a.activity.id === activity.id)
    );
    const inQueue = eventPlan.unscheduledActivities?.some(
      a => a.activity.id === activity.id
    ) || false;
    return inSchedule || inQueue;
  };

  // Check if an activity is custom (can be deleted)
  const isCustomActivity = (activity: Activity) => {
    return activity.id.startsWith('custom-');
  };

  // Quick add to plan - adds to queue for scheduling later
  const handleQuickAddToPlan = (activity: Activity) => {
    // If already in plan, switch to planner view
    if (isActivityPlanned(activity)) {
      setCurrentView('planner');
      return;
    }

    // Add to unscheduled queue
    const newQueuedActivity = {
      id: Math.random().toString(36).substring(2, 9),
      activity,
      playerCount: Math.round((activity.playerCount.min + activity.playerCount.max) / 2),
    };

    setEventPlan({
      ...eventPlan,
      unscheduledActivities: [...(eventPlan.unscheduledActivities || []), newQueuedActivity],
    });

    // Switch to planner view to show the queue
    setCurrentView('planner');
  };

  // Add a custom activity
  const handleAddCustomActivity = (activity: Activity) => {
    setCustomActivities([...customActivities, activity]);
    setShowAddActivity(false);
  };

  // Delete a custom activity
  const handleDeleteActivity = (activityId: string) => {
    setCustomActivities(customActivities.filter(a => a.id !== activityId));
    setSelectedActivity(null);
  };

  return (
    <div className="min-h-screen">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        plannedCount={plannedActivityCount}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentView === 'browse' && (
          <>
            <FilterBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedCategories={selectedCategories}
              onCategoryToggle={handleCategoryToggle}
              selectedLevels={selectedLevels}
              onLevelToggle={handleLevelToggle}
              onClearFilters={handleClearFilters}
            />

            {/* Create Activity Button */}
            <div className="mb-6 flex justify-end">
              <button
                onClick={() => setShowAddActivity(true)}
                className="px-4 py-2 bg-gradient-to-r from-fun-green to-primary-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
              >
                <span>+</span>
                <span>Create Activity</span>
              </button>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🔍</span>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No activities found</h3>
                <p className="text-gray-500">Try adjusting your filters or create a custom activity!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    onClick={() => setSelectedActivity(activity)}
                    onAddToPlan={() => handleQuickAddToPlan(activity)}
                    isPlanned={isActivityPlanned(activity)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {currentView === 'spinner' && (
          <ActivitySpinner
            activities={filteredActivities}
            onActivitySelected={setSelectedActivity}
            onAddToPlan={handleQuickAddToPlan}
            isPlanned={isActivityPlanned}
          />
        )}

        {currentView === 'planner' && (
          <EventPlanner
            eventPlan={eventPlan}
            onUpdatePlan={setEventPlan}
            onViewDetails={setSelectedActivity}
            availableActivities={allActivities}
          />
        )}
      </main>

      {selectedActivity && (
        <ActivityDetail
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onAddToPlan={() => handleQuickAddToPlan(selectedActivity)}
          isPlanned={isActivityPlanned(selectedActivity)}
          isCustom={isCustomActivity(selectedActivity)}
          onDelete={() => handleDeleteActivity(selectedActivity.id)}
        />
      )}

      {showAddActivity && (
        <AddActivityForm
          onSave={handleAddCustomActivity}
          onCancel={() => setShowAddActivity(false)}
        />
      )}
    </div>
  );
}

export default App;
