"use client";

interface DailyRecord {
  id: string;
  date: Date;
  noAlcohol: boolean;
  noGaming: boolean;
  noOvereating: boolean;
  weight?: number;
  memo?: string;
  dailyScore: number;
}

interface StatsOverviewProps {
  records: DailyRecord[];
}

export default function StatsOverview({ records }: StatsOverviewProps) {
  if (records.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-gray-400 text-2xl mb-2">-</div>
            <div className="text-gray-500 text-sm">데이터 없음</div>
          </div>
        ))}
      </div>
    );
  }

  // 통계 계산
  const totalDays = records.length;
  const totalScore = records.reduce((sum, record) => sum + record.dailyScore, 0);
  const averageScore = totalScore / totalDays;
  
  const positiveScoreDays = records.filter(r => r.dailyScore > 0).length;
  const positiveScoreRate = (positiveScoreDays / totalDays) * 100;

  // 연속 성공일 계산 (최근 기록부터)
  const sortedRecords = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let currentStreak = 0;
  for (const record of sortedRecords) {
    if (record.dailyScore > 0) {
      currentStreak++;
    } else {
      break;
    }
  }

  // 최고 연속 성공일 계산
  let maxStreak = 0;
  let tempStreak = 0;
  for (const record of records) {
    if (record.dailyScore > 0) {
      tempStreak++;
      maxStreak = Math.max(maxStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  // 습관별 성공률
  const alcoholSuccessRate = (records.filter(r => r.noAlcohol).length / totalDays) * 100;
  const gamingSuccessRate = (records.filter(r => r.noGaming).length / totalDays) * 100;
  const eatingSuccessRate = (records.filter(r => r.noOvereating).length / totalDays) * 100;

  const stats = [
    {
      icon: "📊",
      title: "평균 점수",
      value: averageScore.toFixed(1),
      subtitle: `${totalDays}일 기준`,
      color: averageScore > 0 ? "text-green-600" : averageScore < 0 ? "text-red-600" : "text-yellow-600",
    },
    {
      icon: "🎯",
      title: "성공률",
      value: `${positiveScoreRate.toFixed(0)}%`,
      subtitle: `${positiveScoreDays}/${totalDays}일`,
      color: positiveScoreRate >= 70 ? "text-green-600" : positiveScoreRate >= 50 ? "text-yellow-600" : "text-red-600",
    },
    {
      icon: "🔥",
      title: "현재 연속",
      value: `${currentStreak}일`,
      subtitle: currentStreak > 0 ? "진행 중!" : "새 시작!",
      color: currentStreak > 0 ? "text-green-600" : "text-gray-600",
    },
    {
      icon: "🏆",
      title: "최고 기록",
      value: `${maxStreak}일`,
      subtitle: "연속 성공",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 주요 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className={`text-2xl font-bold ${stat.color} mb-1`}>
              {stat.value}
            </div>
            <div className="text-sm text-gray-500">{stat.title}</div>
            <div className="text-xs text-gray-400 mt-1">{stat.subtitle}</div>
          </div>
        ))}
      </div>

      {/* 습관별 성공률 */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">습관별 성공률</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>🍺</span>
              <span className="text-sm font-medium">금주 성공</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${alcoholSuccessRate}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-600 w-12">
                {alcoholSuccessRate.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>🎮</span>
              <span className="text-sm font-medium">게임 절제 성공</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${gamingSuccessRate}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-600 w-12">
                {gamingSuccessRate.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>🍔</span>
              <span className="text-sm font-medium">적정 식사량 유지 성공</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${eatingSuccessRate}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-600 w-12">
                {eatingSuccessRate.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}