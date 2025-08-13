"use client";

import { useState } from "react";
import { HabitTemplate } from "@/lib/supabase/types";

interface AddHabitModalV2Props {
  onClose: () => void;
  onSave: () => void;
  template?: HabitTemplate | null; // If provided, pre-fill from template
}

export default function AddHabitModalV2({ onClose, onSave, template }: AddHabitModalV2Props) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    emoji: template?.emoji || '🎯',
    category: template?.category || 'self_development',
    description: template?.description || '',
    successPoints: template?.default_success_points || 1.0,
    failurePoints: template?.default_failure_points || -0.5,
    customName: '',
    customEmoji: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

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

    if (formData.failurePoints >= 0) {
      newErrors.failurePoints = '실패 점수는 0보다 작아야 합니다';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setSaving(true);
    try {
      // If we have a template, we're adding from library
      if (template) {
        const response = await fetch('/api/habits/user-habits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            template_id: template.id,
            custom_name: formData.customName || null,
            custom_emoji: formData.customEmoji || null,
            success_points: formData.successPoints,
            failure_points: formData.failurePoints
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('API Error:', response.status, response.statusText, errorData);
          throw new Error(`Failed to add habit from template: ${errorData.error || response.statusText}`);
        }
      } else {
        // Create custom habit - first create template, then user habit
        const templateResponse = await fetch('/api/habits/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            emoji: formData.emoji,
            category: formData.category,
            description: formData.description,
            default_success_points: formData.successPoints,
            default_failure_points: formData.failurePoints,
            is_active: true
          })
        });

        if (!templateResponse.ok) {
          throw new Error('Failed to create custom template');
        }

        const { template: newTemplate } = await templateResponse.json();

        // Now create user habit from this template
        const habitResponse = await fetch('/api/habits/user-habits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            template_id: newTemplate.id,
            success_points: formData.successPoints,
            failure_points: formData.failurePoints
          })
        });

        if (!habitResponse.ok) {
          throw new Error('Failed to create user habit');
        }
      }

      onSave(); // Refresh parent component
    } catch (error) {
      console.error('Error saving habit:', error);
      setErrors({ submit: '습관 저장 중 오류가 발생했습니다.' });
    } finally {
      setSaving(false);
    }
  };

  const currentEmojis = recommendedEmojis[formData.category as keyof typeof recommendedEmojis] || [];
  const currentEmoji = formData.customEmoji || formData.emoji;
  const displayName = formData.customName || formData.name;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {template ? '습관 추가하기' : '새 습관 만들기'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {template && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">{template.emoji}</span>
                <div>
                  <h3 className="font-medium text-blue-900">{template.name}</h3>
                  <p className="text-sm text-blue-700">{template.description}</p>
                </div>
              </div>
              <p className="text-xs text-blue-600">
                이 템플릿을 기반으로 개인화된 습관을 만들 수 있습니다
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Preview */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700 mb-2">미리보기</h3>
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{currentEmoji}</span>
                <div>
                  <h4 className="font-medium text-gray-900">{displayName || '습관 이름'}</h4>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-green-600 font-medium">+{formData.successPoints}점</span>
                    <span className="text-red-600 font-medium">{formData.failurePoints}점</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom name (if from template) */}
            {template && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  사용자 지정 이름 (선택사항)
                </label>
                <input
                  type="text"
                  value={formData.customName}
                  onChange={(e) => setFormData({...formData, customName: e.target.value})}
                  placeholder={`기본값: ${template.name}`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}

            {/* Name (if custom habit) */}
            {!template && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  습관 이름 *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="예: 매일 운동하기"
                />
                {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
              </div>
            )}

            {/* Custom Emoji */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {template ? '사용자 지정 이모지 (선택사항)' : '이모지'}
              </label>
              <div className="flex items-center space-x-3 mb-3">
                <input
                  type="text"
                  value={template ? formData.customEmoji : formData.emoji}
                  onChange={(e) => template 
                    ? setFormData({...formData, customEmoji: e.target.value})
                    : setFormData({...formData, emoji: e.target.value})
                  }
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center text-xl"
                  placeholder="🎯"
                />
                {template && (
                  <span className="text-sm text-gray-500">
                    기본값: {template.emoji}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {currentEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => template
                      ? setFormData({...formData, customEmoji: emoji})
                      : setFormData({...formData, emoji: emoji})
                    }
                    className="p-2 text-xl hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Category (if custom habit) */}
            {!template && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  카테고리
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      onClick={() => setFormData({...formData, category: category.key})}
                      className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                        formData.category === category.key
                          ? category.color + ' ring-2 ring-blue-300'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description (if custom habit) */}
            {!template && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  설명 (선택사항)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="이 습관에 대한 간단한 설명"
                />
              </div>
            )}

            {/* Point presets */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                난이도 프리셋
              </label>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {pointPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      successPoints: preset.success,
                      failurePoints: preset.failure
                    })}
                    className="p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="font-medium text-sm text-gray-900">{preset.label}</div>
                    <div className="text-xs text-gray-600 mt-1">{preset.description}</div>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-green-600 text-xs">+{preset.success}</span>
                      <span className="text-red-600 text-xs">{preset.failure}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom points */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  성공 점수
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.successPoints}
                  onChange={(e) => setFormData({...formData, successPoints: parseFloat(e.target.value) || 0})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.successPoints ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.successPoints && <p className="text-red-600 text-sm mt-1">{errors.successPoints}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  실패 점수
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.failurePoints}
                  onChange={(e) => setFormData({...formData, failurePoints: parseFloat(e.target.value) || 0})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.failurePoints ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.failurePoints && <p className="text-red-600 text-sm mt-1">{errors.failurePoints}</p>}
              </div>
            </div>

            {errors.submit && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{errors.submit}</p>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? '저장 중...' : (template ? '습관 추가' : '습관 생성')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}