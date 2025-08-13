"use client";

import DynamicDailyTrackerV2 from "@/components/dashboard/DynamicDailyTrackerV2";
import { useAuth } from "@/components/providers/AuthProvider";

export default function ClientDashboard() {
  const { user } = useAuth();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <DynamicDailyTrackerV2 
          userId={user?.id || ''} 
          userPoints={285}
        />
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">내 레벨</h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary-600 mb-2">
              Lv.1
            </div>
            <div className="text-gray-600">
              총 100점
            </div>
            <div className="mt-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `0%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2">
                다음 레벨까지 10점
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">이번 주 요약</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">성공한 날</span>
              <span className="font-medium">0일</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">연속 기록</span>
              <span className="font-medium">0일</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">주간 점수</span>
              <span className="font-medium text-primary-600">+0점</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}