# 🎯 습관 관리 및 커스터마이징 시스템 명세서

## 📊 현재 상황 분석

### 현재 문제점
1. **하드코딩된 습관**: 금주, 게임절제, 적정식사 3개 습관만 고정
2. **고정된 점수**: 각 습관의 성공/실패 점수가 코드에 하드코딩
3. **커스터마이징 불가**: 사용자가 자신만의 습관을 설정할 수 없음
4. **확장성 부족**: 새로운 습관 추가 시 코드 수정 필요

### 현재 시스템
```typescript
// DailyTracker.tsx - 하드코딩된 상태
const calculateScore = () => {
  let score = 0;
  score += formData.noAlcohol ? 1 : -2;    // 금주
  score += formData.noGaming ? 1 : -1;     // 게임절제  
  score += formData.noOvereating ? 1 : -1; // 적정식사
  return score;
};
```

## 🎯 새로운 습관 관리 시스템

### 1. 습관 설정 기능

#### 1.1 기본 습관 라이브러리
```
📚 건강 카테고리
- 🚭 금연 (+2/-3점)
- 🍺 금주 (+1/-2점)  
- 💪 운동하기 (+2/-1점)
- 🥗 건강한 식사 (+1/-1점)
- 💧 물 충분히 마시기 (+1/-0.5점)
- 😴 충분한 수면 (+1/-1점)

🧠 자기계발 카테고리
- 📚 독서하기 (+2/-1점)
- ✍️ 일기 쓰기 (+1/-0.5점)
- 🧘 명상하기 (+1/-0.5점)
- 💻 새로운 기술 학습 (+2/-1점)
- 🎨 창작 활동 (+2/-1점)

🎮 절제 카테고리  
- 🎮 게임 절제 (+1/-1점)
- 📱 스마트폰 절제 (+1/-1점)
- 🛒 과소비 방지 (+2/-2점)
- 🍔 과식 방지 (+1/-1점)
- ☕ 카페인 절제 (+1/-0.5점)

🤝 관계 카테고리
- 👨‍👩‍👧‍👦 가족 시간 (+2/-1점)
- 📞 친구와 연락 (+1/-0.5점)
- 💝 감사 표현하기 (+1/-0.5점)
```

#### 1.2 커스텀 습관 생성
- 사용자 정의 습관명, 이모지, 점수 설정 가능
- 긍정적 습관 vs 부정적 습관(절제) 구분
- 난이도별 점수 권장 시스템

### 2. 습관 설정 화면 (Settings)

#### 2.1 내 습관 관리
```
┌─────────────────────────────────────┐
│  📋 내 습관 관리                    │
│                                     │
│  ✅ 현재 추적 중인 습관 (3/10)      │
│  ┌─────────────────────────────────┐ │
│  │ 🍺 금주        +1점 | -2점     │ │
│  │ 🎮 게임 절제   +1점 | -1점     │ │
│  │ 🥗 적정식사    +1점 | -1점     │ │
│  └─────────────────────────────────┘ │
│                                     │
│  [+ 새 습관 추가]  [습관 라이브러리] │
└─────────────────────────────────────┘
```

#### 2.2 습관 추가 플로우
1. **방법 선택**
   - 습관 라이브러리에서 선택
   - 커스텀 습관 직접 생성

2. **습관 상세 설정**
   ```
   ┌─────────────────────────────────┐
   │  새 습관 추가                   │
   │                                 │
   │  습관명: [독서하기_______]      │
   │  이모지: [📚] [변경]           │
   │  카테고리: [자기계발 ▼]        │
   │                                 │
   │  점수 설정:                     │
   │  성공시: [+2] 점               │
   │  실패시: [-1] 점               │
   │                                 │
   │  [저장하기] [취소]              │
   └─────────────────────────────────┘
   ```

3. **점수 가이드라인**
   - 쉬움: +1점/-0.5점
   - 보통: +2점/-1점  
   - 어려움: +3점/-2점

#### 2.3 습관 편집/삭제
- 기존 습관의 점수 수정
- 습관 비활성화 (삭제 대신 숨김)
- 습관 순서 변경

### 3. 동적 기록 화면

#### 3.1 개선된 DailyTracker
```typescript
// 동적으로 생성되는 습관 목록
{userHabits.map((habit) => (
  <HabitCheckbox
    key={habit.id}
    habit={habit}
    checked={formData[habit.id]}
    onChange={handleHabitChange}
  />
))}
```

#### 3.2 반응형 레이아웃
- 습관 개수에 따른 자동 레이아웃 조정
- 10개 이상 시 스크롤 또는 페이지네이션
- 카테고리별 그룹화 옵션

### 4. 데이터베이스 스키마 재설계

#### 4.1 새로운 테이블 구조
```sql
-- 습관 마스터 테이블 (기본 라이브러리)
CREATE TABLE habit_templates (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    emoji VARCHAR(10),
    category VARCHAR(50),
    default_success_points DECIMAL(3,1),
    default_failure_points DECIMAL(3,1),
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 사용자별 습관 설정
CREATE TABLE user_habits (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    template_id UUID REFERENCES habit_templates(id),
    custom_name VARCHAR(100),
    custom_emoji VARCHAR(10),
    success_points DECIMAL(3,1),
    failure_points DECIMAL(3,1),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, template_id)
);

-- 일별 습관 기록 (기존 테이블 대체)
CREATE TABLE daily_habit_records (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    user_habit_id UUID REFERENCES user_habits(id),
    date DATE,
    completed BOOLEAN DEFAULT FALSE,
    is_retroactive BOOLEAN DEFAULT FALSE,
    recorded_at TIMESTAMP DEFAULT NOW(),
    auto_marked_incomplete BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, user_habit_id, date)
);
```

#### 4.2 마이그레이션 계획
1. **Phase 1**: 새 테이블 생성
2. **Phase 2**: 기존 데이터 마이그레이션
   - 금주 → habit_templates에 추가
   - 게임절제 → habit_templates에 추가
   - 적정식사 → habit_templates에 추가
3. **Phase 3**: 기존 DailyRecord 테이블 deprecated

### 5. API 설계

#### 5.1 습관 관리 API
```typescript
// GET /api/habits/templates - 습관 라이브러리
// GET /api/habits/user - 사용자 습관 목록
// POST /api/habits/user - 새 습관 추가
// PUT /api/habits/user/:id - 습관 수정
// DELETE /api/habits/user/:id - 습관 삭제

// 일별 기록 API
// GET /api/daily-record/:date - 특정 날짜 기록
// POST /api/daily-record - 일별 기록 저장
// PUT /api/daily-record/:date - 기록 수정
```

#### 5.2 점수 계산 로직
```typescript
const calculateDailyScore = (habits: UserHabit[], records: DailyRecord[]) => {
  return habits.reduce((total, habit) => {
    const record = records.find(r => r.user_habit_id === habit.id);
    const points = record?.completed 
      ? habit.success_points 
      : habit.failure_points;
    return total + points;
  }, 0);
};
```

### 6. 사용자 경험 개선

#### 6.1 온보딩 프로세스
1. **첫 가입 시**: 기본 습관 3-5개 추천
2. **습관 선택**: 카테고리별로 습관 제안
3. **목표 설정**: 주간/월간 목표점수 설정
4. **알림 설정**: 기록 알림 시간 선택

#### 6.2 진행 상황 시각화
```
📈 이번 주 진행률
┌─────────────────────────────────────┐
│ 🍺 금주        ████████░░  80%     │
│ 📚 독서        ██████░░░░  60%     │  
│ 💪 운동        ██████████ 100%     │
│ 🎮 게임절제    ████░░░░░░  40%     │
└─────────────────────────────────────┘
```

#### 6.3 습관 추천 시스템
- AI 기반 개인화된 습관 추천
- 유사한 사용자들의 성공 습관 분석
- 계절/상황별 습관 제안

### 7. 고급 기능

#### 7.1 습관 체인 시스템
- 연속 성공일 추적
- 체인 유지 보너스 점수
- 체인 복구 시스템 (포인트로 복구 가능)

#### 7.2 습관 의존성
- 전제 조건 습관 설정
- 복합 습관 (A와 B 모두 성공시 보너스)
- 상호 배타적 습관 (A 또는 B 중 하나만)

#### 7.3 데이터 분석
```sql
-- 습관별 성공률 분석
SELECT 
    h.name,
    COUNT(CASE WHEN dr.completed THEN 1 END) * 100.0 / COUNT(*) as success_rate
FROM user_habits uh
JOIN habit_templates h ON uh.template_id = h.id
LEFT JOIN daily_habit_records dr ON uh.id = dr.user_habit_id
WHERE uh.user_id = $1 
GROUP BY h.name;
```

### 8. 구현 우선순위

#### Phase 1: 기본 구조 (3주)
1. **Week 1**: 데이터베이스 스키마 & API
   - 새 테이블 생성
   - 기본 CRUD API 구현
   - 기존 데이터 마이그레이션

2. **Week 2**: 습관 설정 화면
   - 습관 라이브러리 화면
   - 습관 추가/편집 모달
   - 내 습관 관리 페이지

3. **Week 3**: 동적 기록 화면
   - DailyTracker 리팩토링
   - 동적 점수 계산
   - 기존 기능 테스트

#### Phase 2: 고급 기능 (2주)  
1. **Week 4**: 과거 기록 통합
   - 과거 기록 기능과 연동
   - 포인트 시스템 통합
   - 자동 미수행 처리 개선

2. **Week 5**: UX 개선
   - 온보딩 프로세스
   - 진행률 시각화
   - 성능 최적화

#### Phase 3: 확장 기능 (1주)
1. **Week 6**: 분석 & 추천
   - 습관 성공률 분석
   - 개인화된 추천
   - A/B 테스트 설정

### 9. 기존 사용자 마이그레이션

#### 9.1 데이터 보존
```typescript
// 기존 DailyRecord 데이터를 새 구조로 마이그레이션
const migrateExistingRecords = async () => {
  const oldRecords = await prisma.dailyRecord.findMany();
  
  for (const record of oldRecords) {
    // 금주 기록
    if (record.noAlcohol !== null) {
      await createHabitRecord(record.userId, 'alcohol', record.date, record.noAlcohol);
    }
    // 게임절제 기록  
    if (record.noGaming !== null) {
      await createHabitRecord(record.userId, 'gaming', record.date, record.noGaming);
    }
    // 적정식사 기록
    if (record.noOvereating !== null) {
      await createHabitRecord(record.userId, 'overeating', record.date, record.noOvereating);
    }
  }
};
```

#### 9.2 점진적 전환
1. **호환성 모드**: 기존 API 유지하며 새 시스템 병행
2. **사용자 안내**: 새 기능 소개 및 마이그레이션 가이드
3. **데이터 백업**: 마이그레이션 전 전체 데이터 백업

### 10. 예상 효과

#### 10.1 사용자 참여도 증가
- 개인화된 습관으로 몰입도 향상
- 다양한 습관으로 지루함 방지
- 성취감 증대로 장기 사용 유도

#### 10.2 데이터 품질 개선
- 사용자별 맞춤 점수로 공정성 향상  
- 더 정확한 진행률 측정
- 개인별 특성을 반영한 분석

#### 10.3 비즈니스 가치
- 사용자 리텐션 증가
- 프리미엄 기능 차별화 포인트
- 데이터 기반 개인화 서비스

---

*이 시스템을 통해 사용자는 자신만의 습관을 설정하고, 점수를 커스터마이징하며, 과거 데이터 기록과 함께 통합된 경험을 제공받을 수 있습니다.*