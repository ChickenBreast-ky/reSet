"use client";

import { useState } from "react";

// Mock data - 실제로는 Supabase에서 가져올 데이터
const MOCK_HABIT_TEMPLATES = [
  // 건강 카테고리
  { id: '1', name: '금연', emoji: '🚭', category: 'health', defaultSuccessPoints: 3.0, defaultFailurePoints: -3.0, description: '담배를 피우지 않기' },
  { id: '2', name: '금주', emoji: '🍺', category: 'health', defaultSuccessPoints: 1.0, defaultFailurePoints: -2.0, description: '술을 마시지 않기' },
  { id: '3', name: '운동하기', emoji: '💪', category: 'health', defaultSuccessPoints: 2.0, defaultFailurePoints: -1.0, description: '규칙적인 운동 실시' },
  { id: '4', name: '건강한 식사', emoji: '🥗', category: 'health', defaultSuccessPoints: 1.0, defaultFailurePoints: -1.0, description: '균형잡힌 식사 섭취' },
  { id: '5', name: '충분한 수분 섭취', emoji: '💧', category: 'health', defaultSuccessPoints: 1.0, defaultFailurePoints: -0.5, description: '하루 8잔 이상 물 마시기' },
  { id: '6', name: '충분한 수면', emoji: '😴', category: 'health', defaultSuccessPoints: 1.0, defaultFailurePoints: -1.0, description: '7-8시간 규칙적인 수면' },
  { id: '7', name: '체중 측정', emoji: '⚖️', category: 'health', defaultSuccessPoints: 0.5, defaultFailurePoints: -0.5, description: '매일 체중 측정 및 기록' },
  
  // 자기계발 카테고리
  { id: '8', name: '독서하기', emoji: '📚', category: 'self_development', defaultSuccessPoints: 2.0, defaultFailurePoints: -1.0, description: '매일 일정량 독서' },
  { id: '9', name: '일기 쓰기', emoji: '✍️', category: 'self_development', defaultSuccessPoints: 1.0, defaultFailurePoints: -0.5, description: '하루를 돌아보는 일기 작성' },
  { id: '10', name: '명상하기', emoji: '🧘', category: 'self_development', defaultSuccessPoints: 1.0, defaultFailurePoints: -0.5, description: '마음챙김 명상 실천' },
  { id: '11', name: '새로운 기술 학습', emoji: '💻', category: 'self_development', defaultSuccessPoints: 2.0, defaultFailurePoints: -1.0, description: '새로운 기술이나 지식 학습' },
  { id: '12', name: '창작 활동', emoji: '🎨', category: 'self_development', defaultSuccessPoints: 2.0, defaultFailurePoints: -1.0, description: '글쓰기, 그림, 음악 등 창작' },
  
  // 절제 카테고리  
  { id: '13', name: '게임 절제', emoji: '🎮', category: 'moderation', defaultSuccessPoints: 1.0, defaultFailurePoints: -1.0, description: '게임 시간 제한하기' },
  { id: '14', name: '스마트폰 절제', emoji: '📱', category: 'moderation', defaultSuccessPoints: 1.0, defaultFailurePoints: -1.0, description: '무의미한 스마트폰 사용 줄이기' },
  { id: '15', name: '과소비 방지', emoji: '🛒', category: 'moderation', defaultSuccessPoints: 2.0, defaultFailurePoints: -2.0, description: '불필요한 소비 자제' },
  { id: '16', name: '과식 방지', emoji: '🍔', category: 'moderation', defaultSuccessPoints: 1.0, defaultFailurePoints: -1.0, description: '적정량 식사 유지' },
  
  // 관계 카테고리
  { id: '17', name: '가족 시간', emoji: '👨‍👩‍👧‍👦', category: 'relationships', defaultSuccessPoints: 2.0, defaultFailurePoints: -1.0, description: '가족과 함께하는 시간 갖기' },
  { id: '18', name: '친구와 연락', emoji: '📞', category: 'relationships', defaultSuccessPoints: 1.0, defaultFailurePoints: -0.5, description: '친구들과 소통하고 안부 묻기' },
  { id: '19', name: '감사 표현하기', emoji: '💝', category: 'relationships', defaultSuccessPoints: 1.0, defaultFailurePoints: -0.5, description: '주변 사람들에게 감사 인사' },
];

const CATEGORY_LABELS = {
  health: '🏥 건강',
  self_development: '🧠 자기계발',
  moderation: '🛡️ 절제',
  relationships: '🤝 관계'
};

interface HabitLibraryProps {
  onAddHabit: () => void;
}

export default function HabitLibrary({ onAddHabit }: HabitLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHabits = MOCK_HABIT_TEMPLATES.filter(habit => {
    const matchesCategory = selectedCategory === 'all' || habit.category === selectedCategory;
    const matchesSearch = habit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         habit.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categorizedHabits = Object.entries(CATEGORY_LABELS).reduce((acc, [key, label]) => {
    acc[key] = filteredHabits.filter(habit => habit.category === key);
    return acc;
  }, {} as Record<string, typeof MOCK_HABIT_TEMPLATES>);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">습관 라이브러리</h2>
          <p className="text-gray-600 mt-1">다양한 습관 중에서 선택하세요</p>
        </div>
        <button
          onClick={onAddHabit}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          ➕ 커스텀 습관 추가
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">모든 카테고리</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        {/* Search */}
        <div className="flex-1">
          <input
            type="text"
            placeholder="습관 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4">
        <span className="text-sm text-gray-600">
          {filteredHabits.length}개의 습관을 찾았습니다
        </span>
      </div>

      {/* Habits by Category */}
      <div className="space-y-8">
        {Object.entries(categorizedHabits).map(([categoryKey, habits]) => {
          if (habits.length === 0) return null;
          
          return (
            <div key={categoryKey}>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {CATEGORY_LABELS[categoryKey as keyof typeof CATEGORY_LABELS]}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({habits.length}개)
                </span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {habits.map((habit) => (
                  <div key={habit.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{habit.emoji}</span>
                        <div>
                          <h4 className="font-medium text-gray-900">{habit.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{habit.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          console.log('Adding habit from library:', habit);
                          // 실제로는 이 습관을 사용자 습관에 추가
                        }}
                        className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                      >
                        추가
                      </button>
                    </div>
                    
                    <div className="mt-3 flex items-center space-x-4 text-sm">
                      <span className="text-green-600 font-medium">
                        성공: +{habit.defaultSuccessPoints}점
                      </span>
                      <span className="text-red-600 font-medium">
                        실패: {habit.defaultFailurePoints}점
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filteredHabits.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">검색 결과가 없습니다</h3>
          <p className="text-gray-600">다른 검색어를 사용해보세요</p>
        </div>
      )}
    </div>
  );
}