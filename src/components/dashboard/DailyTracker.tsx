"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface DailyTrackerProps {
  userId: string;
  initialRecord: any;
}

export default function DailyTracker({ userId, initialRecord }: DailyTrackerProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    noAlcohol: initialRecord?.noAlcohol || false,
    noGaming: initialRecord?.noGaming || false,
    noOvereating: initialRecord?.noOvereating || false,
    weight: initialRecord?.weight || "",
    memo: initialRecord?.memo || "",
  });

  const calculateScore = () => {
    let score = 0;
    score += formData.noAlcohol ? 1 : -2;
    score += formData.noGaming ? 1 : -1;
    score += formData.noOvereating ? 1 : -1;
    return score;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/daily-record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          weight: formData.weight ? parseFloat(formData.weight) : null,
          dailyScore: calculateScore(),
        }),
      });

      if (response.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Error saving record:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const score = calculateScore();
  const scoreColor = score > 0 ? "text-green-600" : score < 0 ? "text-red-600" : "text-gray-600";

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">오늘의 기록 🔥</h2>
        <p className="text-gray-600 mt-1">
          {format(new Date(), "yyyy년 M월 d일 EEEE", { locale: ko })}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noAlcohol}
              onChange={(e) => setFormData({ ...formData, noAlcohol: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
            />
            <span className="text-lg">🍺 금주 성공</span>
            <span className="ml-auto text-sm text-gray-500">
              {formData.noAlcohol ? "+1점" : "-2점"}
            </span>
          </label>

          <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noGaming}
              onChange={(e) => setFormData({ ...formData, noGaming: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
            />
            <span className="text-lg">🎮 게임 절제 성공</span>
            <span className="ml-auto text-sm text-gray-500">
              {formData.noGaming ? "+1점" : "-1점"}
            </span>
          </label>

          <label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.noOvereating}
              onChange={(e) => setFormData({ ...formData, noOvereating: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
            />
            <span className="text-lg">🍔 적정 식사량 유지 성공</span>
            <span className="ml-auto text-sm text-gray-500">
              {formData.noOvereating ? "+1점" : "-1점"}
            </span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ⚖️ 체중 (선택사항)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.weight}
            onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
            placeholder="예: 70.5"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            🧠 오늘의 한 줄 (선택사항)
          </label>
          <textarea
            value={formData.memo}
            onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
            placeholder="오늘 하루를 돌아보며..."
            rows={3}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-2xl font-bold">
            오늘의 점수: <span className={scoreColor}>{score > 0 ? "+" : ""}{score}점</span>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "저장 중..." : initialRecord ? "수정하기" : "저장하기"}
          </button>
        </div>
      </form>
    </div>
  );
}