"use client";

import { useState, useEffect } from "react";
import { UserPoints, PointTransaction } from "@/lib/supabase/types";

interface PointsData {
  points: UserPoints & { level: number; nextLevelThreshold: number };
  transactions: PointTransaction[];
}

export default function PointsDisplayV2() {
  const [data, setData] = useState<PointsData | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPointsData();
  }, []);

  const loadPointsData = async () => {
    try {
      const response = await fetch('/api/points');
      if (response.ok) {
        const pointsData = await response.json();
        setData(pointsData);
      } else {
        console.error('Failed to load points data');
      }
    } catch (error) {
      console.error('Error loading points data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded mb-3"></div>
          <div className="h-4 bg-gray-100 rounded mb-2"></div>
          <div className="h-2 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="text-center text-gray-500">
          포인트 정보를 불러올 수 없습니다
        </div>
      </div>
    );
  }

  const { points, transactions } = data;
  const progressToNext = Math.min((points.total_earned || 0) / points.nextLevelThreshold * 100, 100);

  const getLevelIcon = (level: number) => {
    if (level >= 10) return '👑';
    if (level >= 7) return '💎';
    if (level >= 5) return '⭐';
    if (level >= 3) return '🔥';
    return '🌱';
  };

  const getLevelColor = (level: number) => {
    if (level >= 10) return 'from-yellow-400 to-orange-500';
    if (level >= 7) return 'from-purple-400 to-pink-500';
    if (level >= 5) return 'from-blue-400 to-indigo-500';
    if (level >= 3) return 'from-green-400 to-blue-500';
    return 'from-gray-400 to-gray-500';
  };

  const getTransactionIcon = (reason: string) => {
    const icons: Record<string, string> = {
      habit_completion: '🎯',
      habit_penalty: '⚠️',
      retroactive_access: '📅',
      ad_reward: '📺',
      bonus: '🎁',
      friend_invite: '👥'
    };
    return icons[reason] || '📝';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      {/* 포인트 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">💰</span>
          <div>
            <h3 className="font-semibold text-gray-900">포인트</h3>
            <p className="text-xs text-gray-600">과거 기록 및 특별 기능에 사용</p>
          </div>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
        >
          {showDetails ? '간략히' : '자세히'}
        </button>
      </div>

      {/* 현재 포인트 */}
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-blue-600">
          {points.balance || 0}
        </div>
        <div className="text-sm text-gray-600">보유 포인트</div>
      </div>

      {/* 레벨 정보 */}
      <div className="mb-4">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <span className="text-2xl">{getLevelIcon(points.level)}</span>
          <div className="text-center">
            <div className={`text-lg font-bold bg-gradient-to-r ${getLevelColor(points.level)} bg-clip-text text-transparent`}>
              레벨 {points.level}
            </div>
            <div className="text-xs text-gray-600">
              다음 레벨까지 {points.nextLevelThreshold - (points.total_earned || 0)}점
            </div>
          </div>
        </div>
        
        {/* 레벨 진행률 바 */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full bg-gradient-to-r ${getLevelColor(points.level)} transition-all duration-500`}
            style={{ width: `${progressToNext}%` }}
          />
        </div>
      </div>

      {showDetails && (
        <div className="space-y-4 border-t pt-4">
          {/* 포인트 통계 */}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-green-600 font-bold text-lg">
                +{points.total_earned || 0}
              </div>
              <div className="text-xs text-green-700">총 획득</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-red-600 font-bold text-lg">
                -{points.total_spent || 0}
              </div>
              <div className="text-xs text-red-700">총 사용</div>
            </div>
          </div>

          {/* 최근 거래 내역 */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">최근 거래</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {transactions.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-2">
                  아직 거래 내역이 없습니다
                </p>
              ) : (
                transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">
                        {getTransactionIcon(transaction.reason)}
                      </span>
                      <div>
                        <div className="text-xs font-medium text-gray-900">
                          {transaction.reason === 'habit_completion' && '습관 완료'}
                          {transaction.reason === 'habit_penalty' && '습관 패널티'}
                          {transaction.reason === 'retroactive_access' && '과거 기록'}
                          {transaction.reason === 'ad_reward' && '광고 시청'}
                          {transaction.reason === 'bonus' && '보너스'}
                          {transaction.reason === 'friend_invite' && '친구 초대'}
                          {!['habit_completion', 'habit_penalty', 'retroactive_access', 'ad_reward', 'bonus', 'friend_invite'].includes(transaction.reason) && transaction.reason}
                        </div>
                        <div className="text-xs text-gray-600">
                          {new Date(transaction.created_at || '').toLocaleDateString('ko-KR', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-medium ${
                      transaction.type === 'earned' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'earned' ? '+' : '-'}{transaction.amount}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 포인트 획득 팁 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <h4 className="text-sm font-medium text-blue-900 mb-1">💡 포인트 획득 방법</h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• 습관 완료: 설정한 성공 점수만큼 획득</li>
              <li>• 연속 완료: 보너스 포인트 추가 획득</li>
              <li>• 친구 초대: 100포인트 획득</li>
              <li>• 광고 시청: 15포인트 획득</li>
            </ul>
          </div>
        </div>
      )}

      {/* 간단한 액션 버튼들 */}
      {!showDetails && (
        <div className="flex space-x-2 mt-3">
          <button 
            onClick={() => window.open('/settings', '_self')}
            className="flex-1 text-xs py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            친구 초대 (+100)
          </button>
          <button 
            onClick={() => console.log('Ad watching feature')}
            className="flex-1 text-xs py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            광고 시청 (+15)
          </button>
        </div>
      )}
    </div>
  );
}