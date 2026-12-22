# CourtMatch — Tennis KDK Scheduler (MVP)

한국어 테니스 KDK 대진표 생성 웹앱입니다. Supabase PostgreSQL + Auth와 Vercel 정적 배포에 맞춰 제작했습니다. 설치 패키지 없이 ES 모듈 및 Web Worker로 실행합니다.

## 로컬 실행

```sh
python3 -m http.server 8080 --directory public
```

브라우저에서 http://localhost:8080 을 엽니다. 테스트는 `node tests/engine.test.mjs` 입니다.

## Vercel 배포

GitHub에 이 폴더의 파일을 그대로 등록합니다. Vercel에서 New Project → 저장소 import → Other 프레임워크, Output Directory public을 선택합니다. `vercel.json`에 설정도 포함되어 있습니다. Supabase 공개용 publishable key만 config.mjs에 들어 있으며 관리자 키는 사용하지 않습니다. 데이터는 RLS로 로그인 사용자의 행만 허용합니다.

배포 도메인이 정해지면 Supabase Authentication → URL Configuration에서 Site URL 및 허용 리다이렉트 URL을 배포 주소로 설정한 후, 이메일 가입 및 로그인·저장·조회 테스트를 실행해야 합니다.

## 구현 범위
- 자유로운 선수 ID, 종목, 코트 예약, 경기·휴식 시간, 랠리 설정
- 예선 조합 및 시간 배정: 필수 조건 검증을 통과한 결과만 제공, 제한 시간 초과 시 미확정 표시
- 개인별 출전 횟수/휴식 검증, 예선 점수에 따른 승점/득실차 집계
- 결승 슬롯 예약; 최종 진출자 순위 확인 및 복수 종목 진출/동률 경고
- Excel 호환 CSV, PNG, 인쇄 출력
- 개인 대회 저장/조회, Supabase 인증 API 사용

## 현재 제한
- 34명, 4개 코트 예시는 30분 경기 및 결승 17:20, 20분 이상 휴식 기준으로 검증되었습니다. 35분·17:00 결승 사례의 해 존재 여부는 확정되지 않았습니다.
- 스킬 원본의 모든 기능을 아직 구현한 것은 아닙니다. 이미지 OCR, 진짜 XLSX, 고정 페어/참가 가능 시간, 준결승, 자유로운 코트 시간 구간 및 완전한 최적해 보장, 결승 점수 기록은 후속 개발 대상입니다.
- 서버 저장 API와 보안 정책은 구성했으나 실제 배포 URL에서 이메일 인증·저장 왕복 테스트는 미완료입니다.
- 검색 엔진은 시간 제한 휴리스틱이므로 실패해도 조건이 불가능하다고 단정하지 않습니다.
