# 🔧 Google 로그인 오류 해결 가이드

## 📍 문제: "서버 설정 오류가 발생했습니다"

이 오류는 Google OAuth 설정이 완전하지 않을 때 발생합니다.

## ✅ 해결 방법

### 1. Google Cloud Console 설정 확인

1. **https://console.cloud.google.com/** 접속
2. 프로젝트 선택 (RESET 프로젝트)
3. 좌측 메뉴 → **"APIs & Services"** → **"Credentials"**

### 2. OAuth 2.0 Client 설정 확인

생성한 OAuth 클라이언트를 클릭하여 편집 모드로 들어가서:

#### ✔️ **Authorized JavaScript origins** (중요!)
다음 URL들을 추가:
- `http://localhost`
- `http://localhost:3000`

#### ✔️ **Authorized redirect URIs**
다음 URL을 추가:
- `http://localhost:3000/api/auth/callback/google`

### 3. OAuth 동의 화면 확인

1. 좌측 메뉴 → **"OAuth consent screen"**
2. **Publishing status**가 **"Testing"** 상태인지 확인
3. **Test users** 섹션에서:
   - **"+ ADD USERS"** 클릭
   - 본인의 Gmail 주소 추가
   - **"SAVE"** 클릭

### 4. API 활성화 확인

1. 좌측 메뉴 → **"Enabled APIs & services"**
2. 다음 API가 활성화되어 있는지 확인:
   - **Google+ API** 또는 **Google Identity Toolkit API**
3. 없다면 **"+ ENABLE APIS AND SERVICES"** 클릭하여 추가

### 5. 설정 저장 후 재시도

1. 모든 설정 저장 (**"SAVE"** 버튼 클릭)
2. **1-2분 대기** (Google 서버에 반영되는 시간)
3. 브라우저 캐시 삭제 또는 시크릿 모드로 테스트
4. http://localhost:3000 에서 다시 로그인 시도

## 🎯 체크리스트

- [ ] Authorized JavaScript origins에 `http://localhost:3000` 추가됨
- [ ] Authorized redirect URIs에 `/api/auth/callback/google` 경로 추가됨
- [ ] Test users에 본인 이메일 추가됨
- [ ] 모든 설정 저장 완료
- [ ] 1-2분 대기 후 재시도

## 💡 추가 디버깅

문제가 계속되면 브라우저 개발자 도구(F12)의 Console 탭에서 오류 메시지를 확인하세요.

일반적인 오류:
- **"redirect_uri_mismatch"**: Redirect URI가 정확히 일치하지 않음
- **"invalid_client"**: Client ID/Secret이 잘못됨
- **"access_denied"**: Test users에 추가되지 않음