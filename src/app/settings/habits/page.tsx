"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MyHabitsManagerV2 from "@/components/settings/MyHabitsManagerV2";
import HabitLibraryV2 from "@/components/settings/HabitLibraryV2";
import AddHabitModalV2 from "@/components/settings/AddHabitModalV2";
import EditHabitModal from "@/components/settings/EditHabitModal";

type TabType = 'my-habits' | 'library';

export default function HabitsSettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('my-habits');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<any>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  const handleEditHabit = (habit: any) => {
    setSelectedHabit(habit);
    setShowEditModal(true);
  };

  const handleAddFromTemplate = (template: any) => {
    setSelectedTemplate(template);
    setShowAddModal(true);
  };

  const handleAddCustomHabit = () => {
    setSelectedTemplate(null);
    setShowAddModal(true);
  };

  const handleModalClose = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedHabit(null);
    setSelectedTemplate(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-4 mb-2">
                <button
                  onClick={() => router.back()}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <span className="text-lg">←</span>
                  <span>뒤로</span>
                </button>
                <div className="w-px h-6 bg-gray-300"></div>
                <h1 className="text-3xl font-bold text-gray-900">습관 관리</h1>
              </div>
              <p className="text-gray-600">
                나만의 습관을 설정하고 점수를 커스터마이징하세요
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => router.push('/settings')}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                설정으로
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                대시보드로
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('my-habits')}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'my-habits'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📋 내 습관 관리
            </button>
            <button
              onClick={() => setActiveTab('library')}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'library'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📚 습관 라이브러리
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {activeTab === 'my-habits' && (
            <MyHabitsManagerV2 
              onAddHabit={handleAddCustomHabit}
              onEditHabit={handleEditHabit}
            />
          )}
          {activeTab === 'library' && (
            <HabitLibraryV2 onAddHabit={handleAddFromTemplate} />
          )}
        </div>

        {/* Modals */}
        {showAddModal && (
          <AddHabitModalV2
            template={selectedTemplate}
            onClose={handleModalClose}
            onSave={() => {
              handleModalClose();
              // Force refresh of data
              window.location.reload();
            }}
          />
        )}

        {showEditModal && selectedHabit && (
          <EditHabitModal 
            habit={selectedHabit}
            onClose={handleModalClose}
            onSave={() => {
              handleModalClose();
              window.location.reload();
            }}
            onDelete={() => {
              handleModalClose();
              window.location.reload();
            }}
          />
        )}
      </div>
    </div>
  );
}