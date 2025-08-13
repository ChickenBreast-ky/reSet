# 📝 과거 데이터 기록 기능 명세서

## 1. 개요
사용자가 실수로 기록하지 못한 과거 데이터를 소급하여 기록할 수 있는 기능

## 2. 핵심 기능

### 2.1 과거 데이터 기록
- **기본 제한**: 오늘 기준 최대 3일 전까지만 기록 가능
- **예시**: 8월 10일 기준 → 8월 7일, 8일, 9일 데이터 기록 가능

### 2.2 과거 기록 권한 시스템

#### 무료 사용자
- **당일 기록**: 제한 없음
- **1일 전 기록**: 50 포인트 소비 또는 광고 시청 1회
- **2일 전 기록**: 100 포인트 소비 또는 광고 시청 2회
- **3일 전 기록**: 200 포인트 소비 또는 프리미엄 회원 전용

#### 프리미엄 사용자
- **당일 기록**: 제한 없음
- **1-3일 전 기록**: 추가 비용 없이 이용 가능

### 2.3 자동 미수행 처리
- **적용 시점**: 매일 자정 (00:00)
- **처리 로직**:
  - 기록되지 않은 활동 → 자동으로 "미수행" 상태로 전환
  - 미수행 페널티 점수 적용
- **페널티 점수**:
  - 각 활동별로 사전 설정된 실패 점수 적용
  - 예시:
    - 금주 실패: -2점
    - 운동 미수행: -1점
    - 독서 미수행: -1점
    - 명상 미수행: -0.5점
  - 사용자가 습관 설정 화면에서 커스터마이징 가능
  - 새로운 습관 관리 시스템과 연동 (habit-management-system.md 참조)

## 3. 사용자 경험 (UX)

### 3.1 과거 날짜 선택
```
[달력 UI]
- 오늘: 하이라이트 (기본 선택)
- 기록 가능 날짜: 활성화 상태
- 기록 불가 날짜: 비활성화 상태 (회색 처리)
- 이미 기록된 날짜: 체크 마크 표시
```

### 3.2 과거 기록 접근 플로우
1. 기록 화면에서 날짜 선택 버튼 클릭
2. 과거 날짜 선택 시:
   - 무료 기록 가능: 즉시 기록 화면 진입
   - 포인트/광고 필요: 권한 획득 모달 표시
3. 권한 획득 후 기록 화면 진입
4. 기록 완료 시 해당 날짜 상태 업데이트

### 3.3 권한 획득 모달
```
┌─────────────────────────────────┐
│  2025년 8월 8일 기록하기        │
│                                 │
│  이 날짜를 기록하려면:          │
│                                 │
│  ○ 50 포인트 사용              │
│  ○ 광고 시청 (1회)             │
│                                 │
│  [포인트 사용] [광고 시청]      │
└─────────────────────────────────┘
```

## 4. 포인트 시스템

### 4.1 포인트 획득 방법
- 일일 출석: +10 포인트
- 7일 연속 기록: +50 포인트
- 목표 달성: +20 포인트
- 광고 시청: +15 포인트
- 친구 초대: +100 포인트

### 4.2 포인트 사용처
- 과거 데이터 기록
- 테마 구매
- 분석 리포트 생성
- 데이터 내보내기 (고급)

## 5. 데이터베이스 스키마 제안

### 5.1 새로운 테이블
```sql
-- 포인트 관리 테이블
CREATE TABLE user_points (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    balance INTEGER DEFAULT 0,
    total_earned INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    updated_at TIMESTAMP
);

-- 포인트 거래 내역
CREATE TABLE point_transactions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    amount INTEGER,
    type VARCHAR(50), -- 'earned', 'spent'
    reason VARCHAR(100), -- 'daily_check', 'past_record', etc.
    metadata JSONB,
    created_at TIMESTAMP
);

-- 과거 기록 권한 로그
CREATE TABLE retroactive_access_logs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    target_date DATE,
    access_method VARCHAR(50), -- 'points', 'ad', 'premium'
    cost INTEGER,
    created_at TIMESTAMP
);
```

### 5.2 기존 테이블 수정
```sql
-- 활동 테이블에 필드 추가 (실패 시 차감 점수)
ALTER TABLE activities ADD COLUMN 
    failure_points DECIMAL(3,1) DEFAULT 0;

-- 활동 기록 테이블에 필드 추가
ALTER TABLE activity_records ADD COLUMN 
    is_retroactive BOOLEAN DEFAULT FALSE,
    recorded_at TIMESTAMP DEFAULT NOW(),
    auto_marked_incomplete BOOLEAN DEFAULT FALSE;
```

## 6. 비즈니스 로직

### 6.1 자동 미수행 처리 (크론잡)
```javascript
// 매일 00:05에 실행
async function markIncompleteActivities() {
    const yesterday = getYesterday();
    const activeUsers = await getActiveUsers();
    
    for (const user of activeUsers) {
        const activities = await getUserActivities(user.id);
        const recordedActivities = await getRecordedActivities(user.id, yesterday);
        
        const unrecordedActivities = activities.filter(
            activity => !recordedActivities.includes(activity.id)
        );
        
        for (const activity of unrecordedActivities) {
            await createAutoIncompleteRecord(user.id, activity.id, yesterday);
            // 각 활동에 설정된 고유 실패 점수 적용
            await applyPenaltyPoints(user.id, activity.failure_points);
        }
    }
}
```

### 6.2 과거 기록 권한 체크
```javascript
async function canAccessPastDate(userId, targetDate) {
    const daysDiff = getDaysDifference(new Date(), targetDate);
    
    if (daysDiff === 0) return { allowed: true, cost: 0 };
    if (daysDiff > 3) return { allowed: false, reason: 'too_old' };
    
    const user = await getUser(userId);
    if (user.is_premium) return { allowed: true, cost: 0 };
    
    const costMap = { 1: 50, 2: 100, 3: 200 };
    const requiredPoints = costMap[daysDiff];
    
    return {
        allowed: user.points >= requiredPoints,
        cost: requiredPoints,
        alternative: 'watch_ad'
    };
}
```

## 7. 광고 시스템 통합

### 7.1 광고 리워드 설정
- 보상형 비디오 광고: 15-30초
- 시청 완료 시 즉시 권한 부여
- 일일 광고 시청 제한: 10회

### 7.2 광고 수익 모델
- 과거 기록용 광고: 높은 eCPM 기대
- 포인트 획득용 광고: 일반 eCPM
- 프리미엄 전환 유도 배너

## 8. 분석 지표

### 8.1 추적 메트릭
- 과거 기록 사용률
- 평균 소급 기록 일수
- 포인트 vs 광고 선택 비율
- 자동 미수행 처리 비율
- 프리미엄 전환율

### 8.2 A/B 테스트 제안
- 포인트 비용 최적화
- 광고 횟수 vs 포인트 비용
- 무료 소급 기록 일수 (1일 vs 0일)

## 9. 예외 처리

### 9.1 특별 상황
- **신규 사용자**: 가입 후 7일간 1일 전 기록 무료
- **재참여 사용자**: 30일 이상 미접속 후 복귀 시 3일 전까지 무료
- **시스템 장애**: 장애 기간 동안의 기록은 패널티 없이 소급 가능

### 9.2 부정 사용 방지
- 동일 날짜 반복 수정 제한 (최대 3회)
- 비정상적 패턴 감지 시 계정 검토
- 포인트 어뷰징 방지 로직

## 10. 향후 확장 가능성

### 10.1 단기 (3개월)
- 팀/그룹 과거 기록 권한 공유
- 주간 과거 기록 패스 판매
- 특정 활동 자동 기록 기능

### 10.2 장기 (6개월+)
- AI 기반 활동 예측 및 자동 제안
- 웨어러블 기기 연동으로 자동 기록
- 과거 데이터 복구 서비스 (프리미엄)

## 11. 구현 우선순위

1. **Phase 1** (2주)
   - 기본 과거 날짜 선택 UI
   - 포인트 시스템 기본 구현
   - 자동 미수행 처리 로직

2. **Phase 2** (2주)
   - 광고 시스템 통합
   - 권한 관리 시스템
   - 분석 대시보드

3. **Phase 3** (1주)
   - A/B 테스트 설정
   - 성능 최적화
   - 사용자 피드백 반영

## 12. 예상 효과

### 12.1 긍정적 효과
- 사용자 리텐션 증가 (기록 누락 스트레스 감소)
- 수익화 다각화 (포인트, 광고, 프리미엄)
- 데이터 완성도 향상

### 12.2 리스크 및 대응
- **리스크**: 과도한 과거 수정으로 데이터 신뢰성 저하
- **대응**: 수정 이력 추적 및 제한

- **리스크**: 광고 피로도 증가
- **대응**: 일일 광고 제한 및 대체 옵션 제공

---

*이 문서는 과거 데이터 기록 기능의 전체적인 구조를 제안합니다. 실제 구현 시 기술 스택과 사용자 피드백에 따라 조정될 수 있습니다.*