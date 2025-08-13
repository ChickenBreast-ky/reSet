"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

// Mock data - 실제로는 사용자의 습관 데이터
const MOCK_USER_HABITS = [
  {
    id: '1',
    templateId: '2',
    name: '금주',
    emoji: '🍺',
    customName: null,
    customEmoji: null,
    successPoints: 1.0,
    failurePoints: -2.0,
    isActive: true,
    sortOrder: 0,
    category: 'health',
    streak: 7, // 연속 성공일
    lastRecord: '2025-08-09',
    weeklySuccessRate: 85.7 // 이번 주 성공률
  },
  {
    id: '2', 
    templateId: '13',
    name: '게임 절제',
    emoji: '🎮',
    customName: null,
    customEmoji: null,
    successPoints: 1.0,
    failurePoints: -1.0,
    isActive: true,
    sortOrder: 1,
    category: 'moderation',
    streak: 3,
    lastRecord: '2025-08-09',
    weeklySuccessRate: 71.4
  },
  {
    id: '3',
    templateId: '16', 
    name: '과식 방지',
    emoji: '🍔',
    customName: '적정 식사량 유지',
    customEmoji: null,
    successPoints: 1.0,
    failurePoints: -1.0,
    isActive: true,
    sortOrder: 2,
    category: 'moderation',
    streak: 12,
    lastRecord: '2025-08-09',
    weeklySuccessRate: 100
  },
  {
    id: '4',
    templateId: '8',
    name: '독서하기',
    emoji: '📚',
    customName: null,
    customEmoji: null,
    successPoints: 2.0,
    failurePoints: -1.0,
    isActive: false, // 비활성화된 습관
    sortOrder: 3,
    category: 'self_development',
    streak: 0,
    lastRecord: '2025-08-05',
    weeklySuccessRate: 42.8
  }
];

interface MyHabitsManagerProps {
  onAddHabit: () => void;
  onEditHabit: (habit: any) => void;
}

export default function MyHabitsManager({ onAddHabit, onEditHabit }: MyHabitsManagerProps) {
  const [habits, setHabits] = useState(MOCK_USER_HABITS);
  const [showInactive, setShowInactive] = useState(false);

  const activeHabits = habits.filter(h => h.isActive);
  const inactiveHabits = habits.filter(h => !h.isActive);
  const displayHabits = showInactive ? habits : activeHabits;

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(displayHabits);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // sortOrder 업데이트
    const updatedItems = items.map((item, index) => ({
      ...item,
      sortOrder: index
    }));

    setHabits(prevHabits => {
      const otherHabits = prevHabits.filter(h => 
        showInactive ? false : !h.isActive || !activeHabits.includes(h)
      );
      return [...updatedItems, ...otherHabits].sort((a, b) => a.sortOrder - b.sortOrder);
    });
  };

  const toggleHabitStatus = (habitId: string) => {
    setHabits(prevHabits =>
      prevHabits.map(h =>
        h.id === habitId ? { ...h, isActive: !h.isActive } : h
      )
    );
  };

  const getSuccessRateColor = (rate: number) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600'; 
    return 'text-red-600';
  };

  const getStreakBadge = (streak: number) => {
    if (streak >= 30) return '🔥'; // 30일 이상
    if (streak >= 7) return '⭐'; // 7일 이상
    if (streak >= 3) return '✨'; // 3일 이상
    return '';
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">내 습관 관리</h2>
          <p className="text-gray-600 mt-1">
            현재 추적 중: {activeHabits.length}/10개 
            {inactiveHabits.length > 0 && (
              <span className="text-gray-500"> (비활성: {inactiveHabits.length}개)</span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`px-3 py-1 text-sm rounded-lg transition-colors ${
              showInactive 
                ? 'bg-gray-200 text-gray-700' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {showInactive ? '활성화만 보기' : '전체 보기'}
          </button>
          <button
            onClick={onAddHabit}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            ➕ 습관 추가
          </button>
        </div>
      </div>

      {/* 주간 성과 요약 */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-6">
        <h3 className="font-medium text-gray-900 mb-2">📊 이번 주 성과</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {Math.round(activeHabits.reduce((sum, h) => sum + h.weeklySuccessRate, 0) / activeHabits.length)}%
            </div>
            <div className="text-sm text-gray-600">평균 성공률</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {activeHabits.filter(h => h.streak >= 7).length}
            </div>
            <div className="text-sm text-gray-600">7일+ 연속</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {activeHabits.reduce((sum, h) => sum + Math.max(0, h.successPoints), 0)}
            </div>
            <div className="text-sm text-gray-600">최대 일일 점수</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {Math.max(...activeHabits.map(h => h.streak))}
            </div>
            <div className="text-sm text-gray-600">최고 연속일</div>
          </div>
        </div>
      </div>

      {/* 습관 목록 */}
      {displayHabits.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">습관을 추가해보세요</h3>
          <p className="text-gray-600 mb-4">라이브러리에서 선택하거나 직접 만들어보세요</p>
          <button
            onClick={onAddHabit}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            첫 습관 추가하기
          </button>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="habits">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {displayHabits.map((habit, index) => (
                  <Draggable key={habit.id} draggableId={habit.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`bg-white border rounded-lg p-4 transition-all ${
                          snapshot.isDragging ? 'shadow-lg' : 'hover:shadow-md'
                        } ${!habit.isActive ? 'opacity-60 bg-gray-50' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {/* Drag Handle */}
                            <div className="text-gray-400 cursor-move">
                              ⋮⋮
                            </div>

                            {/* Habit Info */}
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl">{habit.customEmoji || habit.emoji}</span>
                              <div>
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                  {habit.customName || habit.name}
                                  {getStreakBadge(habit.streak) && (
                                    <span className="text-lg">{getStreakBadge(habit.streak)}</span>
                                  )}
                                  {!habit.isActive && (
                                    <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                                      비활성
                                    </span>
                                  )}
                                </h4>
                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                  <span>연속 {habit.streak}일</span>
                                  <span className={getSuccessRateColor(habit.weeklySuccessRate)}>
                                    이번 주 {habit.weeklySuccessRate}%
                                  </span>
                                  <span>최근: {habit.lastRecord}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            {/* 점수 정보 */}
                            <div className="text-right text-sm">
                              <div className="text-green-600 font-medium">+{habit.successPoints}</div>
                              <div className="text-red-600 font-medium">{habit.failurePoints}</div>
                            </div>

                            {/* 액션 버튼들 */}
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => toggleHabitStatus(habit.id)}
                                className={`px-3 py-1 text-xs rounded transition-colors ${
                                  habit.isActive
                                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                }`}
                              >
                                {habit.isActive ? '일시정지' : '활성화'}
                              </button>
                              <button
                                onClick={() => onEditHabit(habit)}
                                className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200 transition-colors"
                              >
                                편집
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* 주간 진행률 바 */}
                        {habit.isActive && (
                          <div className="mt-3">
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                              <span>이번 주 진행률</span>
                              <span>{habit.weeklySuccessRate}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  habit.weeklySuccessRate >= 80 ? 'bg-green-500' :
                                  habit.weeklySuccessRate >= 60 ? 'bg-yellow-500' :
                                  'bg-red-500'
                                }`}
                                style={{ width: `${habit.weeklySuccessRate}%` }}
                              />
                            </div>
                          </div>
                        )}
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

      {/* 팁 */}
      <div className="mt-8 bg-blue-50 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">💡 팁</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• 습관을 드래그해서 순서를 변경할 수 있습니다</li>
          <li>• 점수를 조정해서 습관의 중요도를 설정하세요</li>
          <li>• 일시정지된 습관은 기록에서 제외되지만 삭제되지 않습니다</li>
          <li>• 연속 기록을 유지하면 특별 배지를 받을 수 있습니다</li>
        </ul>
      </div>
    </div>
  );
}