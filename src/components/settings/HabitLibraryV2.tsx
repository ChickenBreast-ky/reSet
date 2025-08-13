"use client";

import { useState, useEffect } from "react";
import { HabitTemplate } from "@/lib/supabase/types";

const CATEGORY_LABELS = {
  health: '🏥 건강',
  self_development: '🧠 자기계발',
  moderation: '🛡️ 절제',
  relationships: '🤝 관계'
};

interface HabitLibraryV2Props {
  onAddHabit: (template: HabitTemplate) => void;
}

export default function HabitLibraryV2({ onAddHabit }: HabitLibraryV2Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [templates, setTemplates] = useState<Record<string, HabitTemplate[]>>({});
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await fetch('/api/habits/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates);
        setTotal(data.total);
      } else {
        console.error('Failed to load templates');
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  // Flatten templates for filtering
  const allTemplates = Object.values(templates).flat();
  
  const filteredHabits = allTemplates.filter(habit => {
    const matchesCategory = selectedCategory === 'all' || habit.category === selectedCategory;
    const matchesSearch = habit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         habit.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = Object.keys(CATEGORY_LABELS);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-10 bg-gray-100 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-32 bg-gray-100 rounded"></div>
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
          <h2 className="text-xl font-semibold text-gray-900">습관 라이브러리</h2>
          <p className="text-sm text-gray-600 mt-1">
            총 {total}개의 습관 템플릿
          </p>
        </div>
        <button
          onClick={() => onAddHabit({} as HabitTemplate)} // Open custom habit modal
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
        >
          ✨ 직접 만들기
        </button>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">🔍</span>
          </div>
          <input
            type="text"
            placeholder="습관 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex space-x-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            🎯 전체 ({total})
          </button>
          {categories.map(category => {
            const count = templates[category]?.length || 0;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filteredHabits.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-2">😅</div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">검색 결과가 없습니다</h3>
          <p className="text-gray-600">다른 검색어나 카테고리를 시도해보세요</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHabits.map((template) => (
            <div
              key={template.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{template.emoji}</span>
                  <div>
                    <h3 className="font-medium text-gray-900">{template.name}</h3>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {CATEGORY_LABELS[template.category as keyof typeof CATEGORY_LABELS]}
                    </span>
                  </div>
                </div>
              </div>

              {template.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {template.description}
                </p>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-green-600 font-medium">
                    +{template.default_success_points}점
                  </span>
                  <span className="text-red-600 font-medium">
                    {template.default_failure_points}점
                  </span>
                </div>
              </div>

              <button
                onClick={() => onAddHabit(template)}
                className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
              >
                + 내 습관으로 추가
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tips */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <span className="text-blue-500">💡</span>
          <div className="text-sm">
            <h4 className="font-medium text-blue-900 mb-1">습관 라이브러리 활용 팁</h4>
            <ul className="text-blue-800 space-y-1">
              <li>• 습관을 추가한 후 개인에 맞게 점수와 이름을 커스터마이징할 수 있습니다</li>
              <li>• '직접 만들기' 버튼으로 완전히 새로운 습관을 만들 수 있습니다</li>
              <li>• 성공 점수는 높게, 실패 점수는 적절하게 설정하여 동기부여를 유지하세요</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}