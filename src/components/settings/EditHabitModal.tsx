"use client";

import { useState } from "react";

interface EditHabitModalProps {
  habit: any;
  onClose: () => void;
  onSave: (habit: any) => void;
  onDelete: (habitId: string) => void;
}

export default function EditHabitModal({ habit, onClose, onSave, onDelete }: EditHabitModalProps) {
  const [formData, setFormData] = useState({
    customName: habit.customName || '',
    customEmoji: habit.customEmoji || '',
    successPoints: habit.successPoints,
    failurePoints: habit.failurePoints,
    isActive: habit.isActive
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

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
        ...habit,
        ...formData
      });
    }
  };

  const handleDelete = () => {
    onDelete(habit.id);
  };

  const displayName = formData.customName || habit.name;
  const displayEmoji = formData.customEmoji || habit.emoji;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">습관 편집</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Current Habit Display */}
        <div className="p-6 border-b bg-gray-50">
          <h3 className="text-sm font-medium text-gray-700 mb-2">현재 습관</h3>
          <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{habit.emoji}</span>
              <div>
                <h4 className="font-medium text-gray-900">{habit.name}</h4>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>연속 {habit.streak}일</span>
                  <span>성공률 {habit.weeklySuccessRate}%</span>
                </div>
              </div>
            </div>
            <div className="text-right text-sm">
              <div className="text-green-600 font-medium">+{habit.successPoints}</div>
              <div className="text-red-600 font-medium">{habit.failurePoints}</div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 활성 상태 */}
          <div>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                활성 상태 (비활성화하면 일일 기록에서 제외됩니다)
              </span>
            </label>
          </div>

          {/* 커스텀 이름 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              커스텀 이름 (선택사항)
            </label>
            <input
              type="text"
              value={formData.customName}
              onChange={(e) => setFormData(prev => ({ ...prev, customName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`기본값: ${habit.name}`}
            />
            <p className="text-xs text-gray-500 mt-1">
              비워두면 기본 이름이 사용됩니다
            </p>
          </div>

          {/* 커스텀 이모지 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              커스텀 이모지 (선택사항)
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={formData.customEmoji}
                onChange={(e) => setFormData(prev => ({ ...prev, customEmoji: e.target.value }))}
                className="w-16 px-2 py-2 border border-gray-300 rounded-lg text-center text-xl"
                placeholder={habit.emoji}
                maxLength={2}
              />
              <p className="text-xs text-gray-500">
                비워두면 기본 이모지 {habit.emoji}가 사용됩니다
              </p>
            </div>
          </div>

          {/* 점수 설정 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              점수 설정
            </label>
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
            <h4 className="text-sm font-medium text-gray-700 mb-2">변경 후 미리보기</h4>
            <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{displayEmoji}</span>
                <div>
                  <h5 className="font-medium text-gray-900">{displayName}</h5>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>연속 {habit.streak}일</span>
                    <span className={formData.isActive ? 'text-green-600' : 'text-red-600'}>
                      {formData.isActive ? '활성' : '비활성'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="text-green-600 font-medium">+{formData.successPoints}</div>
                <div className="text-red-600 font-medium">{formData.failurePoints}</div>
              </div>
            </div>
          </div>

          {/* 통계 정보 */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">📊 습관 통계</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">연속 기록:</span>
                <span className="ml-2 font-medium">{habit.streak}일</span>
              </div>
              <div>
                <span className="text-blue-700">이번 주 성공률:</span>
                <span className="ml-2 font-medium">{habit.weeklySuccessRate}%</span>
              </div>
              <div>
                <span className="text-blue-700">마지막 기록:</span>
                <span className="ml-2 font-medium">{habit.lastRecord}</span>
              </div>
              <div>
                <span className="text-blue-700">카테고리:</span>
                <span className="ml-2 font-medium">{habit.category}</span>
              </div>
            </div>
          </div>

          {/* 버튼들 */}
          <div className="flex justify-between pt-4 border-t">
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
            >
              삭제
            </button>
            <div className="flex space-x-3">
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
                저장
              </button>
            </div>
          </div>
        </form>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">습관 삭제</h3>
              <p className="text-gray-600 mb-4">
                정말로 이 습관을 삭제하시겠습니까? 모든 기록이 함께 삭제되며 복구할 수 없습니다.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  삭제
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}