"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { UserHabit } from "@/lib/supabase/types";

interface MyHabitsManagerV2Props {
  onAddHabit: () => void;
  onEditHabit: (habit: UserHabit) => void;
}

interface ExtendedUserHabit extends UserHabit {
  streak?: number;
  lastRecord?: string;
  weeklySuccessRate?: number;
}

export default function MyHabitsManagerV2({ onAddHabit, onEditHabit }: MyHabitsManagerV2Props) {
  const [userHabits, setUserHabits] = useState<ExtendedUserHabit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserHabits();
  }, []);

  const loadUserHabits = async () => {
    try {
      const response = await fetch('/api/habits/user-habits');
      if (response.ok) {
        const data = await response.json();
        setUserHabits(data.userHabits || []);
      } else {
        console.error('Failed to load user habits');
      }
    } catch (error) {
      console.error('Error loading user habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const items = Array.from(userHabits);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update sort order
    const updatedItems = items.map((item, index) => ({
      ...item,
      sort_order: index
    }));

    setUserHabits(updatedItems);

    // Save to backend
    try {
      for (const item of updatedItems) {
        await fetch(`/api/habits/user-habits/${item.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sort_order: item.sort_order })
        });
      }
    } catch (error) {
      console.error('Error updating habit order:', error);
    }
  };

  const toggleHabitActive = async (habitId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/habits/user-habits/${habitId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: isActive })
      });

      if (response.ok) {
        setUserHabits(prev => 
          prev.map(habit => 
            habit.id === habitId ? { ...habit, is_active: isActive } : habit
          )
        );
      }
    } catch (error) {
      console.error('Error toggling habit active state:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      health: '🏥',
      self_development: '🧠', 
      moderation: '🛡️',
      relationships: '🤝'
    };
    return icons[category as keyof typeof icons] || '📝';
  };

  const getStreakEmoji = (streak?: number) => {
    if (!streak || streak === 0) return '😴';
    if (streak < 3) return '🔥';
    if (streak < 7) return '💪';
    if (streak < 14) return '🚀';
    return '👑';
  };

  const getSuccessRateColor = (rate?: number) => {
    if (!rate) return 'text-gray-400';
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">내 습관 관리</h2>
          <p className="text-sm text-gray-600 mt-1">
            {userHabits.filter(h => h.is_active).length}개의 활성 습관
          </p>
        </div>
        <button
          onClick={onAddHabit}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          + 습관 추가
        </button>
      </div>

      {userHabits.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">아직 습관이 없습니다</h3>
          <p className="text-gray-600 mb-6">
            습관 라이브러리에서 습관을 추가하거나 직접 만들어보세요
          </p>
          <button
            onClick={onAddHabit}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            첫 번째 습관 추가하기
          </button>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="habits">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {userHabits.map((habit, index) => (
                  <Draggable key={habit.id} draggableId={habit.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`bg-white border border-gray-200 rounded-lg p-4 transition-all ${
                          snapshot.isDragging ? 'shadow-lg scale-105' : 'hover:shadow-md'
                        } ${!habit.is_active ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-center space-x-4">
                          {/* Drag handle */}
                          <div
                            {...provided.dragHandleProps}
                            className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing p-1"
                          >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 16a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                            </svg>
                          </div>

                          {/* Habit icon and info */}
                          <div className="flex items-center space-x-3 flex-1">
                            <span className="text-2xl">
                              {habit.custom_emoji || habit.template?.emoji || '📝'}
                            </span>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h3 className="font-medium text-gray-900">
                                  {habit.custom_name || habit.template?.name || 'Unknown Habit'}
                                </h3>
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                  {getCategoryIcon(habit.template?.category || 'other')} 
                                  {habit.template?.category || 'other'}
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span className="flex items-center space-x-1">
                                  {getStreakEmoji(habit.streak)}
                                  <span>{habit.streak || 0}일 연속</span>
                                </span>
                                <span className={`font-medium ${getSuccessRateColor(habit.weeklySuccessRate)}`}>
                                  이번 주 {habit.weeklySuccessRate || 0}% 성공
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Points */}
                          <div className="text-right text-sm">
                            <div className="text-green-600 font-medium">+{habit.success_points}</div>
                            <div className="text-red-600 font-medium">{habit.failure_points}</div>
                          </div>

                          {/* Active toggle */}
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={habit.is_active ?? true}
                              onChange={(e) => toggleHabitActive(habit.id, e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>

                          {/* Edit button */}
                          <button
                            onClick={() => onEditHabit(habit)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Tips */}
      {userHabits.length > 0 && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <span className="text-green-500">💡</span>
            <div className="text-sm">
              <h4 className="font-medium text-green-900 mb-1">습관 관리 팁</h4>
              <ul className="text-green-800 space-y-1">
                <li>• 드래그하여 습관 순서를 변경할 수 있습니다</li>
                <li>• 토글 스위치로 습관을 일시적으로 비활성화할 수 있습니다</li>
                <li>• 연속 기록을 유지하여 더 높은 점수를 획득하세요</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}