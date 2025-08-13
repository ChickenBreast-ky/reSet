"use client";

import { useState } from "react";

interface PointsDisplayProps {
  currentPoints: number;
  totalEarned: number;
  totalSpent: number;
  level: number;
  nextLevelThreshold: number;
}

export default function PointsDisplay({ 
  currentPoints, 
  totalEarned, 
  totalSpent,
  level,
  nextLevelThreshold
}: PointsDisplayProps) {
  const [showDetails, setShowDetails] = useState(false);
  const progressToNext = Math.min((totalEarned / nextLevelThreshold) * 100, 100);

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
          {showDetails ? '간단히' : '자세히'}
        </button>
      </div>

      {/* 현재 포인트 */}
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-blue-600">
          {currentPoints.toLocaleString()}점
        </div>
        <div className="text-sm text-gray-600">사용 가능한 포인트</div>
      </div>

      {/* 레벨 정보 */}
      <div className={`bg-gradient-to-r ${getLevelColor(level)} rounded-lg p-3 mb-4`}>
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-2">
            <span className="text-xl">{getLevelIcon(level)}</span>
            <div>
              <div className="font-semibold">레벨 {level}</div>
              <div className="text-xs opacity-90">
                {level >= 10 ? '최고 레벨!' : `다음 레벨까지 ${nextLevelThreshold - totalEarned}점`}
              </div>
            </div>
          </div>
        </div>
        
        {level < 10 && (
          <div className="mt-2">
            <div className="w-full bg-white bg-opacity-30 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressToNext}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 상세 정보 */}
      {showDetails && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-green-600 font-medium">총 획득</div>
              <div className="text-lg font-bold text-green-700">
                +{totalEarned.toLocaleString()}
              </div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <div className="text-red-600 font-medium">총 사용</div>
              <div className="text-lg font-bold text-red-700">
                -{totalSpent.toLocaleString()}
              </div>
            </div>
          </div>

          {/* 포인트 획득/사용 방법 */}
          <div className="bg-blue-50 rounded-lg p-3">
            <h4 className="text-sm font-medium text-blue-900 mb-2">💡 포인트 활용법</h4>
            
            <div className="space-y-2 text-xs">
              <div>
                <div className="font-medium text-blue-800">획득 방법:</div>
                <ul className="text-blue-700 mt-1 space-y-0.5 ml-2">
                  <li>• 일일 출석: +10점</li>
                  <li>• 7일 연속 기록: +50점</li>
                  <li>• 목표 달성: +20점</li>
                  <li>• 광고 시청: +15점</li>
                </ul>
              </div>
              
              <div>
                <div className="font-medium text-blue-800">사용처:</div>
                <ul className="text-blue-700 mt-1 space-y-0.5 ml-2">
                  <li>• 1일 전 기록: 50점</li>
                  <li>• 2일 전 기록: 100점</li>
                  <li>• 3일 전 기록: 200점</li>
                  <li>• 특별 테마: 100-300점</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 포인트 획득 버튼들 */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded-lg hover:bg-green-200 transition-colors">
          📺 광고 시청
        </button>
        <button className="px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded-lg hover:bg-blue-200 transition-colors">
          🎯 목표 설정
        </button>
      </div>
    </div>
  );
}