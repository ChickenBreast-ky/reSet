'use client';

import AuthGuard from "@/components/auth/AuthGuard";
import Header from "@/components/common/Header";

export default function HistoryPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">기록 히스토리 📈</h1>
            <p className="text-gray-600 mt-2">나의 성장 과정을 돌아보세요</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🚧</div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">곧 출시됩니다!</h2>
              <p className="text-gray-600">히스토리 기능을 준비 중입니다.</p>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}