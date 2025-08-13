"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ko } from "date-fns/locale";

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

interface CalendarViewProps {
  records: DailyRecord[];
}

export default function CalendarView({ records }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // 캘린더 그리드를 위해 이전/다음 달의 날짜들도 포함
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - monthStart.getDay());
  
  const endDate = new Date(monthEnd);
  endDate.setDate(endDate.getDate() + (6 - monthEnd.getDay()));

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getRecordForDate = (date: Date) => {
    return records.find(record => isSameDay(new Date(record.date), date));
  };

  const getScoreColor = (score: number) => {
    if (score >= 2) return "bg-green-500";
    if (score === 1) return "bg-green-300";
    if (score === 0) return "bg-yellow-300";
    if (score === -1) return "bg-orange-300";
    if (score === -2) return "bg-red-300";
    return "bg-red-500";
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentDate(subMonths(currentDate, 1));
    } else {
      setCurrentDate(addMonths(currentDate, 1));
    }
  };

  return (
    <div>
      {/* 월 네비게이션 */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigateMonth('prev')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          ←
        </button>
        
        <h3 className="text-lg font-semibold">
          {format(currentDate, "yyyy년 M월", { locale: ko })}
        </h3>
        
        <button
          onClick={() => navigateMonth('next')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          →
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["일", "월", "화", "수", "목", "금", "토"].map((day, index) => (
          <div
            key={day}
            className={`text-center text-sm font-medium py-2 ${
              index === 0 ? "text-red-500" : index === 6 ? "text-blue-500" : "text-gray-700"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 캘린더 그리드 */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((date) => {
          const record = getRecordForDate(date);
          const isCurrentMonth = isSameMonth(date, currentDate);
          const isToday = isSameDay(date, new Date());

          return (
            <div
              key={date.toISOString()}
              className={`
                aspect-square relative p-1 border rounded-lg transition-all hover:shadow-md
                ${isCurrentMonth ? "bg-white" : "bg-gray-50"}
                ${isToday ? "ring-2 ring-primary-500" : ""}
              `}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span
                  className={`text-sm font-medium ${
                    isCurrentMonth ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {format(date, "d")}
                </span>
                
                {record && (
                  <div className="mt-1">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${getScoreColor(record.dailyScore)}`}
                      title={`점수: ${record.dailyScore}점`}
                    >
                      {record.dailyScore > 0 ? "+" : ""}{record.dailyScore}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 범례 */}
      <div className="mt-6 flex flex-wrap gap-2 justify-center text-xs">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
          <span>+3점 이상</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-green-300 rounded-full"></div>
          <span>+1~2점</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-yellow-300 rounded-full"></div>
          <span>0점</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-orange-300 rounded-full"></div>
          <span>-1점</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-red-300 rounded-full"></div>
          <span>-2점</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
          <span>-3점 이하</span>
        </div>
      </div>
    </div>
  );
}