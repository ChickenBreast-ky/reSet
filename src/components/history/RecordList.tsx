"use client";

import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { useState } from "react";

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

interface RecordListProps {
  records: DailyRecord[];
}

export default function RecordList({ records }: RecordListProps) {
  const [filter, setFilter] = useState<'all' | 'positive' | 'negative'>('all');

  const filteredRecords = records.filter(record => {
    if (filter === 'positive') return record.dailyScore > 0;
    if (filter === 'negative') return record.dailyScore < 0;
    return true;
  });

  const getScoreColor = (score: number) => {
    if (score > 0) return "text-green-600 bg-green-50";
    if (score === 0) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getHabitIcon = (completed: boolean) => {
    return completed ? "✅" : "❌";
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 text-4xl mb-4">📝</div>
        <p className="text-gray-500">아직 기록이 없습니다.</p>
        <p className="text-gray-400 text-sm mt-2">대시보드에서 첫 기록을 작성해보세요!</p>
      </div>
    );
  }

  return (
    <div>
      {/* 필터 버튼 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-full text-sm transition-colors ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          전체 ({records.length})
        </button>
        <button
          onClick={() => setFilter('positive')}
          className={`px-3 py-1 rounded-full text-sm transition-colors ${
            filter === 'positive'
              ? 'bg-green-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          좋은 날 ({records.filter(r => r.dailyScore > 0).length})
        </button>
        <button
          onClick={() => setFilter('negative')}
          className={`px-3 py-1 rounded-full text-sm transition-colors ${
            filter === 'negative'
              ? 'bg-red-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          아쉬운 날 ({records.filter(r => r.dailyScore < 0).length})
        </button>
      </div>

      {/* 기록 리스트 */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            해당하는 기록이 없습니다.
          </div>
        ) : (
          filteredRecords.map((record) => (
            <div
              key={record.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">
                    {format(new Date(record.date), "M월 d일 (EEE)", { locale: ko })}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(record.dailyScore)}`}
                  >
                    {record.dailyScore > 0 ? "+" : ""}{record.dailyScore}점
                  </span>
                </div>
              </div>

              {/* 습관 체크 상태 */}
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="flex items-center gap-1 text-sm">
                  <span>{getHabitIcon(record.noAlcohol)}</span>
                  <span className={record.noAlcohol ? "text-green-600" : "text-red-600"}>
                    금주
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <span>{getHabitIcon(record.noGaming)}</span>
                  <span className={record.noGaming ? "text-green-600" : "text-red-600"}>
                    게임 절제
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <span>{getHabitIcon(record.noOvereating)}</span>
                  <span className={record.noOvereating ? "text-green-600" : "text-red-600"}>
                    적정 식사
                  </span>
                </div>
              </div>

              {/* 체중과 메모 */}
              <div className="text-sm text-gray-600 space-y-1">
                {record.weight && (
                  <div className="flex items-center gap-1">
                    <span>⚖️</span>
                    <span>체중: {record.weight}kg</span>
                  </div>
                )}
                {record.memo && (
                  <div className="flex items-start gap-1">
                    <span>💭</span>
                    <span className="italic">"{record.memo}"</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {filteredRecords.length > 0 && filteredRecords.length !== records.length && (
        <div className="text-center mt-4 text-sm text-gray-500">
          {filteredRecords.length}개 기록을 표시 중 (전체 {records.length}개)
        </div>
      )}
    </div>
  );
}