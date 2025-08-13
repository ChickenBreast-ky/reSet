"use client";

import { useState } from "react";
import { format, subDays, isToday, isSameDay } from "date-fns";
import { ko } from "date-fns/locale";

interface RetroactiveRecordModalProps {
  onClose: () => void;
  onSelectDate: (date: Date) => void;
  userPoints: number;
}

export default function RetroactiveRecordModal({ onClose, onSelectDate, userPoints }: RetroactiveRecordModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'points' | 'ad'>('points');

  const today = new Date();
  const availableDates = Array.from({ length: 4 }, (_, i) => subDays(today, i));

  const getDateStatus = (date: Date) => {
    const daysDiff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (isToday(date)) {
      return { cost: 0, method: 'free', label: '오늘', color: 'bg-blue-100 text-blue-700' };
    }
    
    const costMap = { 1: 50, 2: 100, 3: 200 };
    const cost = costMap[daysDiff as keyof typeof costMap] || 999;
    
    return { 
      cost, 
      method: 'paid' as const, 
      label: `${daysDiff}일 전`,
      color: cost <= userPoints ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
    };
  };

  const handleDateSelect = (date: Date) => {
    const status = getDateStatus(date);
    
    if (status.method === 'free') {
      onSelectDate(date);
      return;
    }
    
    if (status.cost > userPoints) {
      alert(`포인트가 부족합니다. 필요: ${status.cost}점, 보유: ${userPoints}점`);
      return;
    }
    
    setSelectedDate(date);
    setShowPointsModal(true);
  };

  const handlePayment = async () => {
    if (!selectedDate) return;
    
    try {
      const response = await fetch('/api/retroactive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetDate: selectedDate.toISOString().split('T')[0],
          accessMethod: paymentMethod,
          cost: getDateStatus(selectedDate).cost
        })
      });

      if (response.ok) {
        onSelectDate(selectedDate);
        setShowPointsModal(false);
      } else {
        const error = await response.json();
        alert(error.error || '과거 기록 액세스에 실패했습니다.');
      }
    } catch (error) {
      console.error('Error accessing retroactive date:', error);
      alert('과거 기록 액세스 중 오류가 발생했습니다.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">과거 기록하기</h2>
              <p className="text-sm text-gray-600 mt-1">
                실수로 놓친 기록을 추가할 수 있습니다
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* 사용자 포인트 */}
          <div className="p-4 bg-blue-50 border-b">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900">보유 포인트</span>
              <span className="text-lg font-bold text-blue-600">{userPoints}점</span>
            </div>
          </div>

          {/* 날짜 선택 */}
          <div className="p-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">기록할 날짜를 선택하세요</h3>
            
            <div className="space-y-3">
              {availableDates.map((date) => {
                const status = getDateStatus(date);
                const isSelected = selectedDate && isSameDay(date, selectedDate);
                
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateSelect(date)}
                    className={`w-full p-4 border rounded-lg text-left transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : status.cost <= userPoints || status.method === 'free'
                        ? 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                        : 'border-red-200 bg-red-50 cursor-not-allowed opacity-75'
                    }`}
                    disabled={status.cost > userPoints && status.method !== 'free'}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {format(date, 'M월 d일 (E)', { locale: ko })}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {isToday(date) ? '오늘 기록' : '과거 기록'}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${status.color}`}>
                          {status.label}
                        </span>
                        {status.method === 'paid' && (
                          <div className="text-sm font-medium text-gray-900 mt-1">
                            {status.cost <= userPoints ? (
                              <span className="text-green-600">{status.cost}점</span>
                            ) : (
                              <span className="text-red-600">{status.cost}점 (부족)</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 안내사항 */}
            <div className="mt-6 bg-yellow-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-yellow-900 mb-2">💡 안내사항</h4>
              <ul className="text-xs text-yellow-800 space-y-1">
                <li>• 과거 3일까지만 기록 가능합니다</li>
                <li>• 1일 전: 50점, 2일 전: 100점, 3일 전: 200점</li>
                <li>• 광고 시청으로도 과거 기록 권한을 얻을 수 있습니다</li>
                <li>• 프리미엄 회원은 무제한 과거 기록이 가능합니다</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 결제 모달 */}
      {showPointsModal && selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {format(selectedDate, 'M월 d일', { locale: ko })} 기록하기
              </h3>
              
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  이 날짜를 기록하려면 다음 중 하나를 선택하세요:
                </p>
                
                <div className="space-y-3">
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      value="points"
                      checked={paymentMethod === 'points'}
                      onChange={(e) => setPaymentMethod(e.target.value as 'points')}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        포인트 사용
                      </div>
                      <div className="text-xs text-gray-600">
                        {getDateStatus(selectedDate).cost}점 차감
                      </div>
                    </div>
                  </label>
                  
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      value="ad"
                      checked={paymentMethod === 'ad'}
                      onChange={(e) => setPaymentMethod(e.target.value as 'ad')}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        광고 시청
                      </div>
                      <div className="text-xs text-gray-600">
                        30초 광고 {Math.ceil(getDateStatus(selectedDate).cost / 25)}회 시청
                      </div>
                    </div>
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowPointsModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handlePayment}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  {paymentMethod === 'points' ? '포인트 사용' : '광고 시청'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}