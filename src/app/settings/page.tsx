"use client";

import { useRouter } from "next/navigation";
import PointsDisplayV2 from "@/components/common/PointsDisplayV2";

// Mock data
const MOCK_USER_DATA = {
  points: {
    current: 285,
    totalEarned: 1240,
    totalSpent: 955,
    level: 4,
    nextLevelThreshold: 1500
  },
  settings: {
    theme: 'light',
    notifications: true,
    emailNotifications: true,
    language: 'ko'
  }
};

export default function SettingsPage() {
  const router = useRouter();

  const settingsMenu = [
    {
      id: 'habits',
      title: '습관 관리',
      description: '나만의 습관 추가 및 점수 설정',
      icon: '🎯',
      href: '/settings/habits',
      color: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'profile',
      title: '프로필 설정',
      description: '개인 정보 및 계정 관리',
      icon: '👤',
      href: '/settings/profile',
      color: 'bg-green-50 text-green-700'
    },
    {
      id: 'notifications',
      title: '알림 설정',
      description: '푸시 알림 및 이메일 설정',
      icon: '🔔',
      href: '/settings/notifications',
      color: 'bg-yellow-50 text-yellow-700'
    },
    {
      id: 'themes',
      title: '테마 & 외관',
      description: '다크 모드 및 테마 선택',
      icon: '🎨',
      href: '/settings/themes',
      color: 'bg-purple-50 text-purple-700'
    },
    {
      id: 'backup',
      title: '데이터 백업',
      description: '데이터 내보내기 및 복원',
      icon: '💾',
      href: '/settings/backup',
      color: 'bg-indigo-50 text-indigo-700'
    },
    {
      id: 'premium',
      title: '프리미엄',
      description: '프리미엄 기능 및 구독 관리',
      icon: '👑',
      href: '/settings/premium',
      color: 'bg-orange-50 text-orange-700'
    }
  ];

  const quickActions = [
    {
      title: '어제 기록 추가',
      description: '놓친 기록을 추가하세요',
      icon: '📝',
      action: () => console.log('Add yesterday record'),
      cost: 50
    },
    {
      title: '친구 초대',
      description: '100 포인트 보너스',
      icon: '👥',
      action: () => console.log('Invite friend'),
      bonus: 100
    },
    {
      title: '광고 시청',
      description: '15 포인트 획득',
      icon: '📺',
      action: () => console.log('Watch ad'),
      bonus: 15
    }
  ];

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
                <h1 className="text-3xl font-bold text-gray-900">설정</h1>
              </div>
              <p className="text-gray-600">
                앱을 더 나에게 맞게 설정하세요
              </p>
            </div>
            
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              대시보드로
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 포인트 시스템 */}
          <div className="lg:col-span-1">
            <PointsDisplayV2 />

            {/* 빠른 액션들 */}
            <div className="bg-white rounded-lg shadow-sm p-4 mt-6">
              <h3 className="font-semibold text-gray-900 mb-4">⚡ 빠른 액션</h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={action.action}
                    className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{action.icon}</span>
                      <div className="text-left">
                        <div className="font-medium text-gray-900">{action.title}</div>
                        <div className="text-xs text-gray-600">{action.description}</div>
                      </div>
                    </div>
                    <div className="text-sm">
                      {action.cost && (
                        <span className="text-red-600 font-medium">-{action.cost}점</span>
                      )}
                      {action.bonus && (
                        <span className="text-green-600 font-medium">+{action.bonus}점</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 설정 메뉴 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">설정 메뉴</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settingsMenu.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => router.push(item.href)}
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all text-left"
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 rounded-lg ${item.color} flex items-center justify-center text-xl`}>
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                        <p className="text-sm text-gray-600">{item.description}</p>
                      </div>
                      <div className="text-gray-400">
                        →
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 앱 정보 */}
            <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">앱 정보</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">버전</span>
                  <span className="font-medium">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">마지막 업데이트</span>
                  <span className="font-medium">2025.08.10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">가입일</span>
                  <span className="font-medium">2025.07.14</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">총 기록일</span>
                  <span className="font-medium text-blue-600">28일</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="grid grid-cols-2 gap-4">
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                    도움말
                  </button>
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                    피드백
                  </button>
                </div>
              </div>
            </div>

            {/* 계정 관리 */}
            <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">계정 관리</h2>
              
              <div className="space-y-3">
                <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  로그아웃
                </button>
                <button className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  계정 삭제
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}