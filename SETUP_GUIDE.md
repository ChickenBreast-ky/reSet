# 🚀 RESET 프로젝트 설정 가이드

## ✅ 이미 완료된 설정
- Next.js 프로젝트 초기화
- 모든 필요한 패키지 설치
- Prisma 스키마 설정
- NextAuth.js 설정
- 대시보드 및 로그인 페이지 구현
- NextAuth 시크릿 키 생성 완료

## ⚠️ 당신이 해야 할 설정 (5분 소요)

### 1️⃣ Google OAuth 설정 (필수)

1. **Google Cloud Console 접속**
   - https://console.cloud.google.com/ 로 이동
   - Google 계정으로 로그인

2. **프로젝트 생성**
   - 상단의 프로젝트 선택 드롭다운 클릭
   - "새 프로젝트" 클릭
   - 프로젝트 이름: "RESET" 입력
   - "만들기" 클릭

3. **OAuth 동의 화면 설정**
   - 좌측 메뉴에서 "APIs & Services" → "OAuth consent screen" 클릭
   - User Type: "External" 선택 → "CREATE" 클릭
   - 앱 정보 입력:
     - App name: RESET
     - User support email: 본인 이메일
     - Developer contact: 본인 이메일
   - "SAVE AND CONTINUE" 클릭
   - Scopes 페이지: 그대로 "SAVE AND CONTINUE"
   - Test users 페이지: 그대로 "SAVE AND CONTINUE"
   - "BACK TO DASHBOARD" 클릭

4. **OAuth 2.0 클라이언트 ID 생성**
   - 좌측 메뉴에서 "Credentials" 클릭
   - 상단의 "+ CREATE CREDENTIALS" → "OAuth client ID" 클릭
   - Application type: "Web application" 선택
   - Name: "RESET Web Client" 입력
   - **Authorized redirect URIs** 섹션에서 "ADD URI" 클릭
   - 다음 URI 추가: `http://localhost:3000/api/auth/callback/google`
   - "CREATE" 클릭

5. **생성된 정보 복사**
   - 팝업에 표시되는 정보를 복사:
     - **Client ID**: `xxxxx.apps.googleusercontent.com` 형태
     - **Client Secret**: 긴 문자열

### 2️⃣ 환경 변수 설정

`.env` 파일을 열고 다음 두 줄을 수정:

```env
GOOGLE_CLIENT_ID="위에서 복사한 Client ID"
GOOGLE_CLIENT_SECRET="위에서 복사한 Client Secret"
```

예시:
```env
GOOGLE_CLIENT_ID="123456789012-abcdefghijklmnop.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-1234567890abcdefghijk"
```

### 3️⃣ 데이터베이스 설정

터미널에서 다음 명령어 실행:

```bash
# 1. 데이터베이스 마이그레이션 (테이블 생성)
npx prisma db push

# 2. 레벨 데이터 초기화
npm run db:seed
```

### 4️⃣ 앱 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 🎉 완료!

이제 다음과 같이 사용할 수 있습니다:
1. 홈페이지에서 "시작하기" 클릭
2. "Google로 시작하기" 클릭
3. Google 계정으로 로그인
4. 대시보드에서 매일 습관 체크!

## 🔧 문제 해결

### "Error: Client ID not found" 오류
→ `.env` 파일의 `GOOGLE_CLIENT_ID`와 `GOOGLE_CLIENT_SECRET`을 확인하세요

### 로그인 후 리다이렉트 오류
→ Google Console에서 Redirect URI가 정확히 `http://localhost:3000/api/auth/callback/google`인지 확인

### 데이터베이스 연결 오류
→ `npx prisma db push` 명령을 다시 실행해보세요

## 📝 추가 명령어

```bash
# 데이터베이스 관리 UI 열기
npm run db:studio

# 빌드 테스트
npm run build

# 린트 실행
npm run lint
```