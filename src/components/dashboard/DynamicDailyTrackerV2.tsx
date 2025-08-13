"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import RetroactiveRecordModal from "./RetroactiveRecordModal";
import { UserHabit, DailyHabitRecord } from "@/lib/supabase/types";

interface DynamicDailyTrackerV2Props {
  userId: string;
  selectedDate?: Date;
  userPoints?: number;
}

export default function DynamicDailyTrackerV2({ 
  userId, 
  selectedDate = new Date(),
  userPoints = 150 
}: DynamicDailyTrackerV2Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showRetroModal, setShowRetroModal] = useState(false);
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const [userHabits, setUserHabits] = useState<UserHabit[]>([]);
  const [dailyRecords, setDailyRecords] = useState<Record<string, boolean>>({});
  const [loadingData, setLoadingData] = useState(true);
  
  // Load user habits and daily records
  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      // Load user habits
      const habitsResponse = await fetch('/api/habits/user-habits');
      if (habitsResponse.ok) {
        const { userHabits: habits } = await habitsResponse.json();
        setUserHabits(habits);

        // Load daily records for current date
        const dateStr = currentDate.toISOString().split('T')[0];
        const recordsResponse = await fetch(`/api/daily-record-v2?date=${dateStr}`);
        if (recordsResponse.ok) {
          const { records } = await recordsResponse.json();
          
          // Convert records to form data format
          const recordsMap: Record<string, boolean> = {};
          habits.forEach((habit: UserHabit) => {
            const record = records.find((r: DailyHabitRecord) => r.user_habit_id === habit.id);
            recordsMap[habit.id] = record?.completed || false;
          });
          setDailyRecords(recordsMap);
        } else {
          // Initialize empty records for all habits
          const recordsMap: Record<string, boolean> = {};
          habits.forEach((habit: UserHabit) => {
            recordsMap[habit.id] = false;
          });
          setDailyRecords(recordsMap);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const calculateScore = () => {
    return userHabits.reduce((total, habit) => {
      const isCompleted = dailyRecords[habit.id];
      return total + (isCompleted ? habit.success_points : habit.failure_points);
    }, 0);
  };

  const calculateMaxPossibleScore = () => {
    return userHabits.reduce((total, habit) => {
      return total + habit.success_points;
    }, 0);
  };

  const handleHabitChange = (habitId: string, completed: boolean) => {
    setDailyRecords(prev => ({
      ...prev,
      [habitId]: completed
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/daily-record-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: currentDate.toISOString().split('T')[0],
          habits: dailyRecords,
          totalScore: calculateScore(),
        }),
      });

      if (response.ok) {
        console.log('Record saved successfully');
        router.refresh();
      } else {
        console.error('Failed to save record');
      }
    } catch (error) {
      console.error("Error saving record:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateSelect = (date: Date) => {
    setCurrentDate(date);
    setShowRetroModal(false);
  };

  if (loadingData) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const score = calculateScore();
  const maxPossibleScore = calculateMaxPossibleScore();
  const scoreColor = score > 0 ? "text-green-600" : score < 0 ? "text-red-600" : "text-gray-600";
  const completedHabits = Object.values(dailyRecords).filter(Boolean).length;
  const totalHabits = userHabits.length;
  const completionRate = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  // Group habits by category
  const habitsByCategory = userHabits.reduce((acc, habit) => {
    const category = habit.template?.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(habit);
    return acc;
  }, {} as Record<string, UserHabit[]>);

  const categoryLabels = {
    health: '🏥 건강',
    self_development: '🧠 자기계발',
    moderation: '🛡️ 절제',
    relationships: '🤝 관계',
    other: '📝 기타'
  };

  const isToday = currentDate.toDateString() === new Date().toDateString();

  if (userHabits.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">습관을 추가해보세요</h3>
          <p className="text-gray-600 mb-6">
            아직 설정된 습관이 없습니다. 습관을 추가하여 점수를 쌓아보세요!
          </p>
          <button
            onClick={() => router.push('/settings/habits')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            🎯 습관 추가하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {isToday ? '오늘의 기록' : '과거 기록'} 🔥
            </h2>
            <button
              onClick={() => setShowRetroModal(true)}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
            >
              📅 날짜 변경
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              {format(currentDate, "yyyy년 M월 d일 EEEE", { locale: ko })}
            </p>
            {!isToday && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                과거 기록
              </span>
            )}
          </div>
        </div>

        {/* Progress Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-gray-900">진행 상황</h3>
            <span className="text-2xl font-bold text-blue-600">{completionRate}%</span>
          </div>
          <div className="w-full bg-white rounded-full h-3 mb-2">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                completionRate >= 80 ? 'bg-green-500' :
                completionRate >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>{completedHabits}/{totalHabits} 습관 완료</span>
            <span className={`font-medium ${scoreColor}`}>
              예상 점수: {score > 0 ? '+' : ''}{score}점
            </span>
          </div>
          {maxPossibleScore > 0 && (
            <div className="flex items-center justify-center text-sm">
              <span className="text-indigo-600 font-medium">
                🎯 {isToday ? '오늘' : '이 날'} 최대 점수: +{maxPossibleScore}점
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Habits by Category */}
          <div className="space-y-6">
            {Object.entries(habitsByCategory).map(([category, habits]) => (
              <div key={category}>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  {categoryLabels[category as keyof typeof categoryLabels]}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({habits.filter(h => dailyRecords[h.id]).length}/{habits.length})
                  </span>
                </h3>
                
                <div className="space-y-3">
                  {habits.map((habit) => (
                    <label
                      key={habit.id}
                      className={`flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition-all ${
                        dailyRecords[habit.id]
                          ? 'border-green-300 bg-green-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={dailyRecords[habit.id] || false}
                        onChange={(e) => handleHabitChange(habit.id, e.target.checked)}
                        className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                      />
                      
                      <div className="flex items-center space-x-3 flex-1">
                        <span className="text-2xl">
                          {habit.custom_emoji || habit.template?.emoji || '📝'}
                        </span>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">
                            {habit.custom_name || habit.template?.name || 'Unknown Habit'}
                          </h4>
                          <div className="flex items-center space-x-2 text-sm">
                            <span className={dailyRecords[habit.id] ? 'text-green-600' : 'text-gray-500'}>
                              {dailyRecords[habit.id] ? `+${habit.success_points}점` : `${habit.failure_points}점`}
                            </span>
                            {dailyRecords[habit.id] && (
                              <span className="text-green-600">✓ 완료</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right text-sm">
                        <div className="text-green-600 font-medium">+{habit.success_points}</div>
                        <div className="text-red-600 font-medium">{habit.failure_points}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* 습관 관리 바로가기 */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">습관 추가하기</h4>
                <p className="text-sm text-gray-600">더 많은 습관으로 점수를 높여보세요</p>
              </div>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => router.push('/settings')}
                  className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors"
                >
                  ⚙️ 설정
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/settings/habits')}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  🎯 습관 관리
                </button>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between pt-6 border-t mt-6">
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{completedHabits}</div>
                <div className="text-xs text-gray-600">완료</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-400">{totalHabits - completedHabits}</div>
                <div className="text-xs text-gray-600">미완료</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${scoreColor}`}>
                  {score > 0 ? "+" : ""}{score}
                </div>
                <div className="text-xs text-gray-600">점수</div>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className={`px-8 py-3 rounded-lg font-medium transition-all ${
                score >= 0
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-orange-500 hover:bg-orange-600 text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? "저장 중..." : isToday ? "오늘 기록 저장" : "과거 기록 저장"}
            </button>
          </div>
        </form>

        {/* 팁 */}
        {score < 0 && (
          <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <span className="text-orange-500">⚠️</span>
              <div>
                <h4 className="text-sm font-medium text-orange-900">점수가 마이너스입니다</h4>
                <p className="text-xs text-orange-800 mt-1">
                  더 많은 습관을 완료하거나, 습관 설정에서 점수를 조정해보세요.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Retroactive Record Modal */}
      {showRetroModal && (
        <RetroactiveRecordModal
          onClose={() => setShowRetroModal(false)}
          onSelectDate={handleDateSelect}
          userPoints={userPoints}
        />
      )}
    </>
  );
}