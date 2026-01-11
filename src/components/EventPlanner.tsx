import { useState, useRef } from 'react';
import type { Activity, Field, ScheduledActivity, EventPlan, QueuedActivity } from '../types';
import { FIELD_COLORS } from '../types';

interface EventPlannerProps {
  eventPlan: EventPlan;
  onUpdatePlan: (plan: EventPlan) => void;
  onViewDetails: (activity: Activity) => void;
  availableActivities: Activity[];
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function parseTime(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${m.toString().padStart(2, '0')}`;
}

function parseDuration(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? parseInt(match[1]) : 15;
}

// Drag data types
type DragData =
  | { type: 'queue'; queuedActivity: QueuedActivity }
  | { type: 'scheduled'; fieldId: string; scheduledActivity: ScheduledActivity };

export function EventPlanner({ eventPlan, onUpdatePlan, onViewDetails, availableActivities }: EventPlannerProps) {
  const [showActivityPicker, setShowActivityPicker] = useState<{ fieldId: string; startTime: string } | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{ fieldId: string; time: string } | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  const dragDataRef = useRef<DragData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export plan as JSON file
  const handleExport = () => {
    const dataStr = JSON.stringify(eventPlan, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-field-day-plan-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Import plan from JSON file
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        // Validate basic structure
        if (imported.fields && Array.isArray(imported.fields)) {
          onUpdatePlan({
            ...eventPlan,
            ...imported,
            unscheduledActivities: imported.unscheduledActivities || [],
          });
          alert('Plan imported successfully!');
        } else {
          alert('Invalid file format. Please select a valid plan file.');
        }
      } catch {
        alert('Error reading file. Please select a valid JSON file.');
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  // Load the example plan
  const handleLoadExample = async () => {
    try {
      const response = await fetch('/default-plan.json');
      const plan = await response.json();
      onUpdatePlan({
        ...eventPlan,
        ...plan,
        unscheduledActivities: plan.unscheduledActivities || [],
      });
    } catch {
      alert('Error loading example plan');
    }
  };

  // Ensure unscheduledActivities exists
  const unscheduledActivities = eventPlan.unscheduledActivities || [];

  const startMinutes = parseTime(eventPlan.eventStartTime);
  const endMinutes = parseTime(eventPlan.eventEndTime);
  const totalMinutes = endMinutes - startMinutes;

  // Generate time slots (every 15 minutes)
  const timeSlots: string[] = [];
  for (let m = startMinutes; m < endMinutes; m += 15) {
    timeSlots.push(formatTime(m));
  }

  const addField = () => {
    const usedColors = eventPlan.fields.map(f => f.color);
    const availableColor = FIELD_COLORS.find(c => !usedColors.includes(c.value)) || FIELD_COLORS[0];

    const newField: Field = {
      id: generateId(),
      name: `Field ${eventPlan.fields.length + 1}`,
      color: availableColor.value,
      activities: [],
    };
    onUpdatePlan({
      ...eventPlan,
      fields: [...eventPlan.fields, newField],
    });
  };

  const removeField = (fieldId: string) => {
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.filter(f => f.id !== fieldId),
    });
  };

  const updateFieldName = (fieldId: string, name: string) => {
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(f =>
        f.id === fieldId ? { ...f, name } : f
      ),
    });
  };

  const updateFieldColor = (fieldId: string, color: string) => {
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(f =>
        f.id === fieldId ? { ...f, color } : f
      ),
    });
  };

  const addActivityToField = (fieldId: string, activity: Activity, startTime: string) => {
    const newScheduledActivity: ScheduledActivity = {
      id: generateId(),
      activity,
      startTime,
      durationMinutes: parseDuration(activity.duration),
      playerCount: Math.round((activity.playerCount.min + activity.playerCount.max) / 2),
    };
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(field =>
        field.id === fieldId
          ? { ...field, activities: [...field.activities, newScheduledActivity].sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime)) }
          : field
      ),
    });
    setShowActivityPicker(null);
  };

  const removeActivityFromField = (fieldId: string, scheduledId: string) => {
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(field =>
        field.id === fieldId
          ? { ...field, activities: field.activities.filter(a => a.id !== scheduledId) }
          : field
      ),
    });
  };

  const updateScheduledActivity = (fieldId: string, scheduledId: string, updates: Partial<ScheduledActivity>) => {
    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(field =>
        field.id === fieldId
          ? {
              ...field,
              activities: field.activities
                .map(a => a.id === scheduledId ? { ...a, ...updates } : a)
                .sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime)),
            }
          : field
      ),
    });
  };

  const updateEventTimes = (startTime?: string, endTime?: string) => {
    onUpdatePlan({
      ...eventPlan,
      eventStartTime: startTime ?? eventPlan.eventStartTime,
      eventEndTime: endTime ?? eventPlan.eventEndTime,
    });
  };

  // Queue management
  const removeFromQueue = (queuedId: string) => {
    onUpdatePlan({
      ...eventPlan,
      unscheduledActivities: unscheduledActivities.filter(a => a.id !== queuedId),
    });
  };

  const scheduleFromQueue = (queuedActivity: QueuedActivity, fieldId: string, startTime: string) => {
    const newScheduled: ScheduledActivity = {
      id: generateId(),
      activity: queuedActivity.activity,
      startTime,
      durationMinutes: parseDuration(queuedActivity.activity.duration),
      playerCount: queuedActivity.playerCount,
    };

    onUpdatePlan({
      ...eventPlan,
      unscheduledActivities: unscheduledActivities.filter(a => a.id !== queuedActivity.id),
      fields: eventPlan.fields.map(field =>
        field.id === fieldId
          ? { ...field, activities: [...field.activities, newScheduled].sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime)) }
          : field
      ),
    });
  };

  const moveScheduledActivity = (
    fromFieldId: string,
    scheduledActivity: ScheduledActivity,
    toFieldId: string,
    newStartTime: string
  ) => {
    // Remove from old field, add to new field
    const updatedActivity = { ...scheduledActivity, startTime: newStartTime };

    onUpdatePlan({
      ...eventPlan,
      fields: eventPlan.fields.map(field => {
        if (field.id === fromFieldId && field.id === toFieldId) {
          // Same field, just update time
          return {
            ...field,
            activities: field.activities
              .map(a => a.id === scheduledActivity.id ? updatedActivity : a)
              .sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime)),
          };
        } else if (field.id === fromFieldId) {
          // Remove from this field
          return {
            ...field,
            activities: field.activities.filter(a => a.id !== scheduledActivity.id),
          };
        } else if (field.id === toFieldId) {
          // Add to this field
          return {
            ...field,
            activities: [...field.activities, updatedActivity].sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime)),
          };
        }
        return field;
      }),
    });
  };

  const unscheduleActivity = (fieldId: string, scheduledActivity: ScheduledActivity) => {
    // Move back to queue
    const queuedActivity: QueuedActivity = {
      id: generateId(),
      activity: scheduledActivity.activity,
      playerCount: scheduledActivity.playerCount,
    };

    onUpdatePlan({
      ...eventPlan,
      unscheduledActivities: [...unscheduledActivities, queuedActivity],
      fields: eventPlan.fields.map(field =>
        field.id === fieldId
          ? { ...field, activities: field.activities.filter(a => a.id !== scheduledActivity.id) }
          : field
      ),
    });
  };

  // Drag and drop handlers
  const handleDragStart = (data: DragData) => {
    dragDataRef.current = data;
  };

  const handleDragEnd = () => {
    dragDataRef.current = null;
    setDragOverTarget(null);
  };

  const handleDragOver = (e: React.DragEvent, fieldId: string, time: string) => {
    e.preventDefault();
    setDragOverTarget({ fieldId, time });
  };

  const handleDragLeave = () => {
    setDragOverTarget(null);
  };

  const handleDrop = (e: React.DragEvent, fieldId: string, startTime: string) => {
    e.preventDefault();
    setDragOverTarget(null);

    const dragData = dragDataRef.current;
    if (!dragData) return;

    if (dragData.type === 'queue') {
      scheduleFromQueue(dragData.queuedActivity, fieldId, startTime);
    } else if (dragData.type === 'scheduled') {
      moveScheduledActivity(dragData.fieldId, dragData.scheduledActivity, fieldId, startTime);
    }

    dragDataRef.current = null;
  };

  // Calculate stats
  const allScheduledActivities = eventPlan.fields.flatMap(f => f.activities);
  const totalScheduled = allScheduledActivities.length;

  // Peak players at any given time
  let peakPlayers = 0;
  for (const time of timeSlots) {
    const timeMin = parseTime(time);
    let playersAtTime = 0;
    for (const field of eventPlan.fields) {
      for (const scheduled of field.activities) {
        const actStart = parseTime(scheduled.startTime);
        const actEnd = actStart + scheduled.durationMinutes;
        if (timeMin >= actStart && timeMin < actEnd) {
          playersAtTime += scheduled.playerCount;
        }
      }
    }
    peakPlayers = Math.max(peakPlayers, playersAtTime);
  }

  const allEquipment = [...new Set(allScheduledActivities.flatMap(a => a.activity.equipment))];

  // Filter activities for picker
  const filteredAvailableActivities = availableActivities.filter(a =>
    searchFilter === '' ||
    a.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    a.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  if (eventPlan.fields.length === 0 && unscheduledActivities.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Field Day Schedule</h2>
          <p className="text-gray-600">
            Create fields/stations and schedule activities in parallel
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
          <span className="text-8xl mb-6 block">🏟️</span>
          <h3 className="text-xl font-bold text-gray-700 mb-2">No fields yet!</h3>
          <p className="text-gray-500 mb-6">
            Add activities from the Browse tab, then create fields to schedule them.
            Or add a field and pick activities directly.
          </p>

          <div className="mb-6 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Start:</label>
              <input
                type="time"
                value={eventPlan.eventStartTime}
                onChange={(e) => updateEventTimes(e.target.value, undefined)}
                className="px-3 py-2 border-2 border-gray-200 rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">End:</label>
              <input
                type="time"
                value={eventPlan.eventEndTime}
                onChange={(e) => updateEventTimes(undefined, e.target.value)}
                className="px-3 py-2 border-2 border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={addField}
              className="px-6 py-3 bg-gradient-to-r from-primary-500 to-fun-pink text-white rounded-xl font-bold hover:shadow-lg transition-all"
            >
              + Add First Field
            </button>
            <button
              onClick={handleLoadExample}
              className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
            >
              Load Example Plan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold mb-2">Field Day Schedule</h2>
        <p className="text-gray-600">
          {eventPlan.fields.length} fields • {totalScheduled} scheduled • {unscheduledActivities.length} in queue • {peakPlayers} peak players
        </p>
      </div>

      {/* Unscheduled Queue */}
      {unscheduledActivities.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl shadow-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-amber-800 flex items-center gap-2">
              <span>📋</span> Activities to Schedule ({unscheduledActivities.length})
            </h3>
            <p className="text-sm text-amber-600">Drag activities to the schedule below</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {unscheduledActivities.map((queued) => (
              <div
                key={queued.id}
                draggable
                onDragStart={() => handleDragStart({ type: 'queue', queuedActivity: queued })}
                onDragEnd={handleDragEnd}
                className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm border-2 border-amber-200 cursor-grab hover:shadow-md hover:border-amber-400 transition-all active:cursor-grabbing"
              >
                <span className="text-2xl">{queued.activity.emoji}</span>
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-800 text-sm truncate max-w-[150px]">
                    {queued.activity.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {queued.activity.duration} • 👥 {queued.playerCount}
                  </p>
                </div>
                <button
                  onClick={() => removeFromQueue(queued.id)}
                  className="text-gray-400 hover:text-red-500 ml-1"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Bar */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Event time:</label>
            <input
              type="time"
              value={eventPlan.eventStartTime}
              onChange={(e) => updateEventTimes(e.target.value, undefined)}
              className="px-2 py-1 border-2 border-gray-200 rounded-lg text-sm"
            />
            <span className="text-gray-400">to</span>
            <input
              type="time"
              value={eventPlan.eventEndTime}
              onChange={(e) => updateEventTimes(undefined, e.target.value)}
              className="px-2 py-1 border-2 border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-all text-sm flex items-center gap-1"
          >
            <span>📂</span> Import
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-all text-sm flex items-center gap-1"
          >
            <span>💾</span> Export
          </button>
          <button
            onClick={addField}
            className="px-4 py-2 bg-gradient-to-r from-primary-500 to-fun-pink text-white rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
          >
            + Add Field
          </button>
        </div>
      </div>

      {/* Schedule Grid */}
      {eventPlan.fields.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header Row - Field Names */}
              <div className="flex border-b-2 border-gray-100">
                <div className="w-20 flex-shrink-0 p-3 bg-gray-50 font-semibold text-gray-600 text-sm">
                  Time
                </div>
                {eventPlan.fields.map((field) => (
                  <div
                    key={field.id}
                    className="flex-1 min-w-[200px] p-3 border-l border-gray-100"
                    style={{ backgroundColor: `${field.color}15` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {editingField === field.id ? (
                        <input
                          type="text"
                          value={field.name}
                          onChange={(e) => updateFieldName(field.id, e.target.value)}
                          onBlur={() => setEditingField(null)}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
                          className="flex-1 px-2 py-1 border rounded text-sm font-semibold"
                          autoFocus
                        />
                      ) : (
                        <button
                          onClick={() => setEditingField(field.id)}
                          className="font-semibold text-gray-800 hover:text-primary-600 text-left"
                        >
                          {field.name}
                        </button>
                      )}
                      <div className="flex items-center gap-1">
                        <div className="relative group">
                          <button
                            className="w-6 h-6 rounded-full border-2 border-white shadow"
                            style={{ backgroundColor: field.color }}
                          />
                          <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-lg p-2 hidden group-hover:flex gap-1 z-10">
                            {FIELD_COLORS.map((c) => (
                              <button
                                key={c.value}
                                onClick={() => updateFieldColor(field.id, c.value)}
                                className="w-6 h-6 rounded-full border-2 border-white shadow hover:scale-110 transition-transform"
                                style={{ backgroundColor: c.value }}
                              />
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => removeField(field.id)}
                          className="text-gray-400 hover:text-red-500 text-sm p-1"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Time Rows */}
              {timeSlots.map((time) => (
                <div key={time} className="flex border-b border-gray-50 hover:bg-gray-50/50">
                  <div className="w-20 flex-shrink-0 p-2 text-sm text-gray-500 font-mono bg-gray-50/50">
                    {time}
                  </div>
                  {eventPlan.fields.map((field) => {
                    const timeMin = parseTime(time);

                    // Find activity starting at this time
                    const startingActivity = field.activities.find(a => a.startTime === time);

                    // Find activity that spans this time (started earlier)
                    const spanningActivity = field.activities.find(a => {
                      const actStart = parseTime(a.startTime);
                      const actEnd = actStart + a.durationMinutes;
                      return actStart < timeMin && timeMin < actEnd;
                    });

                    // Calculate how many rows this activity should span
                    const getRowSpan = (scheduled: ScheduledActivity) => {
                      return Math.ceil(scheduled.durationMinutes / 15);
                    };

                    const isDragOver = dragOverTarget?.fieldId === field.id && dragOverTarget?.time === time;

                    return (
                      <div
                        key={field.id}
                        className={`flex-1 min-w-[200px] border-l border-gray-100 relative transition-colors ${
                          isDragOver ? 'bg-primary-100' : ''
                        }`}
                        style={{ minHeight: '48px' }}
                        onDragOver={(e) => !startingActivity && !spanningActivity && handleDragOver(e, field.id, time)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => !startingActivity && !spanningActivity && handleDrop(e, field.id, time)}
                      >
                        {startingActivity ? (
                          <div
                            draggable
                            onDragStart={() => handleDragStart({ type: 'scheduled', fieldId: field.id, scheduledActivity: startingActivity })}
                            onDragEnd={handleDragEnd}
                            className="absolute inset-x-1 top-1 rounded-lg p-2 shadow-sm cursor-grab hover:shadow-md transition-shadow z-10 active:cursor-grabbing"
                            style={{
                              backgroundColor: `${field.color}20`,
                              borderLeft: `4px solid ${field.color}`,
                              height: `${getRowSpan(startingActivity) * 48 - 8}px`,
                            }}
                            onClick={() => setEditingActivity(editingActivity === startingActivity.id ? null : startingActivity.id)}
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-xl">{startingActivity.activity.emoji}</span>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-sm text-gray-800 truncate">
                                  {startingActivity.activity.name}
                                </h4>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  <span>{startingActivity.durationMinutes}m</span>
                                  <span>•</span>
                                  <span>👥 {startingActivity.playerCount}</span>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeActivityFromField(field.id, startingActivity.id);
                                }}
                                className="text-gray-400 hover:text-red-500 text-xs"
                              >
                                ✕
                              </button>
                            </div>

                            {/* Edit panel */}
                            {editingActivity === startingActivity.id && (
                              <div
                                className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl p-3 z-20 border"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center gap-2">
                                    <label className="text-gray-600 w-16">Start:</label>
                                    <select
                                      value={startingActivity.startTime}
                                      onChange={(e) => updateScheduledActivity(field.id, startingActivity.id, { startTime: e.target.value })}
                                      className="flex-1 px-2 py-1 border rounded"
                                    >
                                      {timeSlots.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <label className="text-gray-600 w-16">Duration:</label>
                                    <input
                                      type="number"
                                      value={startingActivity.durationMinutes}
                                      onChange={(e) => updateScheduledActivity(field.id, startingActivity.id, { durationMinutes: Math.max(5, parseInt(e.target.value) || 15) })}
                                      className="flex-1 px-2 py-1 border rounded"
                                      min="5"
                                      step="5"
                                    />
                                    <span className="text-gray-500">min</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <label className="text-gray-600 w-16">Players:</label>
                                    <input
                                      type="number"
                                      value={startingActivity.playerCount}
                                      onChange={(e) => updateScheduledActivity(field.id, startingActivity.id, { playerCount: Math.max(1, parseInt(e.target.value) || 1) })}
                                      className="flex-1 px-2 py-1 border rounded"
                                      min="1"
                                    />
                                  </div>
                                  <div className="flex gap-2 pt-2">
                                    <button
                                      onClick={() => onViewDetails(startingActivity.activity)}
                                      className="flex-1 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                                    >
                                      View Details
                                    </button>
                                    <button
                                      onClick={() => {
                                        unscheduleActivity(field.id, startingActivity);
                                        setEditingActivity(null);
                                      }}
                                      className="flex-1 py-1 bg-amber-100 hover:bg-amber-200 rounded text-amber-700"
                                    >
                                      Unschedule
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : !spanningActivity ? (
                          <button
                            onClick={() => setShowActivityPicker({ fieldId: field.id, startTime: time })}
                            className={`absolute inset-1 rounded-lg border-2 border-dashed flex items-center justify-center transition-colors ${
                              isDragOver
                                ? 'border-primary-400 bg-primary-50 text-primary-500'
                                : 'border-transparent hover:border-gray-300 hover:bg-gray-50 text-gray-300 hover:text-gray-400'
                            }`}
                          >
                            +
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 text-center">
          <p className="text-gray-500 mb-4">Add a field to start scheduling your activities!</p>
          <button
            onClick={addField}
            className="px-6 py-3 bg-gradient-to-r from-primary-500 to-fun-pink text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            + Add First Field
          </button>
        </div>
      )}

      {/* Activity Picker Modal */}
      {showActivityPicker && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowActivityPicker(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-primary-500 to-fun-pink p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">
                  Add Activity at {showActivityPicker.startTime}
                </h3>
                <button
                  onClick={() => setShowActivityPicker(null)}
                  className="text-white/80 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              <input
                type="text"
                placeholder="Search activities..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full mt-3 px-3 py-2 rounded-lg bg-white/20 text-white placeholder-white/60 border border-white/30 focus:outline-none focus:border-white"
              />
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredAvailableActivities.map((activity) => (
                  <button
                    key={activity.id}
                    onClick={() => addActivityToField(showActivityPicker.fieldId, activity, showActivityPicker.startTime)}
                    className="flex items-center gap-3 p-3 rounded-xl border-2 border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-all text-left"
                  >
                    <span className="text-3xl">{activity.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-800 truncate">{activity.name}</h4>
                      <p className="text-xs text-gray-500">
                        {activity.playerCount.min}-{activity.playerCount.max} players • {activity.duration}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6">
        <h3 className="font-bold mb-4">📊 Schedule Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center mb-6">
          <div className="bg-white rounded-xl p-3">
            <p className="text-2xl font-bold text-primary-600">{eventPlan.fields.length}</p>
            <p className="text-sm text-gray-600">Fields</p>
          </div>
          <div className="bg-white rounded-xl p-3">
            <p className="text-2xl font-bold text-amber-600">{unscheduledActivities.length}</p>
            <p className="text-sm text-gray-600">In Queue</p>
          </div>
          <div className="bg-white rounded-xl p-3">
            <p className="text-2xl font-bold text-fun-purple">{totalScheduled}</p>
            <p className="text-sm text-gray-600">Scheduled</p>
          </div>
          <div className="bg-white rounded-xl p-3">
            <p className="text-2xl font-bold text-secondary-600">{totalMinutes}</p>
            <p className="text-sm text-gray-600">Total Minutes</p>
          </div>
          <div className="bg-white rounded-xl p-3">
            <p className="text-2xl font-bold text-fun-green">{peakPlayers}</p>
            <p className="text-sm text-gray-600">Peak Players</p>
          </div>
        </div>

        {/* Equipment List */}
        {allEquipment.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">🎒 Equipment Needed:</h4>
            <div className="flex flex-wrap gap-2">
              {allEquipment.map((item, i) => (
                <span key={i} className="bg-secondary-100 text-secondary-700 px-3 py-1 rounded-full text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
