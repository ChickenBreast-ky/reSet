"use client";

import { useState } from "react";

interface AddHabitModalProps {
  onClose: () => void;
  onSave: (habit: any) => void;
}

export default function AddHabitModal({ onClose, onSave }: AddHabitModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    emoji: '🎯',
    category: 'self_development',
    description: '',
    successPoints: 1.0,
    failurePoints: -0.5
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = [
    { key: 'health', label: '🏥 건강', color: 'bg-green-50 text-green-700' },
    { key: 'self_development', label: '🧠 자기계발', color: 'bg-blue-50 text-blue-700' },
    { key: 'moderation', label: '🛡️ 절제', color: 'bg-red-50 text-red-700' },
    { key: 'relationships', label: '🤝 관계', color: 'bg-purple-50 text-purple-700' }
  ];

  const recommendedEmojis = {
    health: ['💪', '🏃‍♂️', '🥗', '💧', '😴', '⚖️', '🚭', '🏥'],
    self_development: ['📚', '✍️', '🧘', '💻', '🎨', '🌱', '🎯', '📝'],
    moderation: ['🚫', '⏰', '🛡️', '💰', '📱', '🎮', '☕', '🍔'],
    relationships: ['👨‍👩‍👧‍👦', '📞', '💝', '🤝', '💌', '🎉', '🤲', '💬']
  };

  const pointPresets = [
    { label: '쉬움', success: 1.0, failure: -0.5, description: '매일 할 수 있는 간단한 습관' },
    { label: '보통', success: 2.0, failure: -1.0, description: '적당한 노력이 필요한 습관' },
    { label: '어려움', success: 3.0, failure: -2.0, description: '상당한 의지력이 필요한 습관' }
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = '습관 이름을 입력해주세요';
    }

    if (formData.successPoints <= 0) {
      newErrors.successPoints = '성공 점수는 0보다 커야 합니다';
    }

    if (formData.failurePoints > 0) {
      newErrors.failurePoints = '실패 점수는 0 이하여야 합니다';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        id: Date.now().toString(), // 임시 ID
        isCustom: true
      });
    }
  };

  const applyPreset = (preset: typeof pointPresets[0]) => {
    setFormData(prev => ({
      ...prev,
      successPoints: preset.success,
      failurePoints: preset.failure
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">새 습관 추가</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 습관 이름 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              습관 이름 *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="예: 매일 30분 운동하기"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* 카테고리 & 이모지 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 카테고리 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                카테고리
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(cat => (
                  <option key={cat.key} value={cat.key}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* 이모지 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                이모지
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={formData.emoji}
                  onChange={(e) => setFormData(prev => ({ ...prev, emoji: e.target.value }))}
                  className="w-16 px-2 py-2 border border-gray-300 rounded-lg text-center text-xl"
                  maxLength={2}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap gap-1">
                    {recommendedEmojis[formData.category as keyof typeof recommendedEmojis]?.map((emoji, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, emoji }))}
                        className={`w-8 h-8 text-lg hover:bg-gray-100 rounded transition-colors ${
                          formData.emoji === emoji ? 'bg-blue-100' : ''
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 설명 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              설명 (선택사항)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="이 습관에 대한 간단한 설명을 입력하세요"
            />
          </div>

          {/* 점수 설정 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              점수 설정
            </label>
            
            {/* 프리셋 버튼들 */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {pointPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`p-3 border rounded-lg text-center transition-colors ${
                    formData.successPoints === preset.success && formData.failurePoints === preset.failure
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">{preset.label}</div>
                  <div className="text-xs text-gray-600 mt-1">
                    +{preset.success} / {preset.failure}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>

            {/* 커스텀 점수 입력 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  성공시 점수
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="10"
                  value={formData.successPoints}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    successPoints: parseFloat(e.target.value) || 0 
                  }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.successPoints ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.successPoints && (
                  <p className="text-red-500 text-xs mt-1">{errors.successPoints}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  실패시 점수
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="-10"
                  max="0"
                  value={formData.failurePoints}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    failurePoints: parseFloat(e.target.value) || 0 
                  }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.failurePoints ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.failurePoints && (
                  <p className="text-red-500 text-xs mt-1">{errors.failurePoints}</p>
                )}
              </div>
            </div>
          </div>

          {/* 미리보기 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">미리보기</h4>
            <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{formData.emoji}</span>
                <div>
                  <h5 className="font-medium text-gray-900">{formData.name || '습관 이름'}</h5>
                  {formData.description && (
                    <p className="text-sm text-gray-600">{formData.description}</p>
                  )}
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="text-green-600 font-medium">+{formData.successPoints}</div>
                <div className="text-red-600 font-medium">{formData.failurePoints}</div>
              </div>
            </div>
          </div>

          {/* 버튼들 */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              습관 추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}