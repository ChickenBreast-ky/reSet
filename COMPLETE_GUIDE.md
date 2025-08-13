# 🎉 RESET 앱 실행 완료!

## ✅ 모든 설정이 완료되었습니다!

### 📱 앱 접속하기

**브라우저에서 다음 주소로 접속하세요:**
## 👉 http://localhost:3000

### 🚀 사용 방법

1. **시작하기**
   - 홈페이지에서 "시작하기" 버튼 클릭
   - "Google로 시작하기" 클릭
   - Google 계정으로 로그인

2. **대시보드 사용**
   - 매일의 습관 체크 (술, 게임, 과식)
   - 체중 기록 (선택사항)
   - 오늘의 한 줄 메모 작성
   - 실시간 점수 확인

3. **점수 시스템**
   - 🍺 술 안 마심: +1점 / 마심: -2점
   - 🎮 게임 안 함: +1점 / 함: -1점
   - 🍔 과식 안 함: +1점 / 함: -1점

4. **레벨 시스템**
   - 10점마다 레벨 업!
   - Lv.1 새싹 → Lv.10 레전드까지

## ⚠️ 중요: Google Console 설정 확인

Google Cloud Console에서 다음 설정을 확인하세요:

1. **Authorized redirect URIs**에 추가되어 있어야 함:
   - `http://localhost:3000/api/auth/callback/google`

2. 만약 포트가 다르다면 (예: 3001):
   - `.env` 파일의 `NEXTAUTH_URL` 수정
   - Google Console의 redirect URI도 동일하게 수정

## 🛠 유용한 명령어

```bash
# 서버 실행
npm run dev

# 데이터베이스 보기 (Prisma Studio)
npm run db:studio

# 빌드 테스트
npm run build
```

## 📊 데이터베이스 관리

Prisma Studio로 데이터 확인:
```bash
npm run db:studio
```
브라우저에서 http://localhost:5555 접속

## 🎯 다음 단계 추천

1. **기록 보기 페이지** - 캘린더 뷰와 리스트 뷰 구현
2. **통계 그래프** - 주간/월간 통계 시각화
3. **알림 기능** - 매일 정해진 시간에 기록 알림
4. **소셜 기능** - 친구와 진행 상황 공유

## 💡 문제 해결

- **로그인이 안 되는 경우**: Google Console의 Client ID/Secret 확인
- **데이터가 저장 안 되는 경우**: `npx prisma db push` 재실행
- **서버 에러**: `npm run dev` 재시작

---

🎊 **축하합니다! RESET 앱이 성공적으로 실행되었습니다!**