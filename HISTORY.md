# HISTORY.md

## 2026-11-20 - 헌금 등록 이력과 등록 건 삭제

### Summary
- 거래 저장마다 계좌, 시각, 작업자와 건수를 기록하고, 확인 후 등록 건 전체를 삭제하도록 구현했다.
### Changed Files
- `app/(protected)/admin/offerings/page.tsx`, `lib/offering-api.ts`, `supabase/migrations/202611200002_offering_import_batches.sql`, DB 테스트, 관련 docs와 `HISTORY.md`
### Reason
- 잘못된 계좌에 입력한 거래를 구분해 삭제하고 등록·삭제 이력을 남기기 위해서다.
### Checks
- 타입 검사, lint 및 거래 분리·합계 테스트 6건 통과. 로컬 PostgreSQL/Docker가 없어 신규 DB 권한·삭제 테스트는 실행하지 못했다.
### Remaining TODOs
- 후속 migration 적용과 관리자·셀리더·비로그인 권한 및 저장·삭제 검증이 필요하다. 기존 거래는 한 건씩 별도 이력으로 표시된다.

## 2026-11-20 - 관리자 헌금 정리 화면

### Summary
- 계좌 관리, 마스킹된 거래표 분리와 확인 후 저장, 분류 수정, 월별 거래와 성도별 연간 계좌 합계를 구현했다.
### Changed Files
- `app/(protected)/admin/offerings/page.tsx`, `components/app-shell.tsx`, `lib/offering-api.ts`, `lib/bank-statement-parser.ts`, 관련 단위·RLS 테스트, Supabase migration, 관련 docs와 `HISTORY.md`
### Reason
- 관리자가 여러 계좌의 헌금과 기타 입출금을 구분하고 확인해 관리할 수 있도록 한다.
### Checks
- 타입 검사와 lint, 거래 분리와 계좌 합계 테스트 6건 통과. 개발 서버 시작은 확인했으나 Supabase URL/공개 키가 없어 화면 요청은 500으로 실패했다. Docker 미설치로 DB RLS 테스트는 실행하지 못함.
### Remaining TODOs
- 운영 DB migration 적용 전 RLS와 백업을 검증한다. 동일 거래로 판별되는 실제 거래가 여러 건인 경우의 처리 방안과 보관 기간 정책이 필요하다.

## 2026-11-20 - 계좌별 헌금 합계 기초 작업

### Summary
- 일반 헌금과 공간헌금 계좌 용도 및 계좌 수 제한 없는 관리 요구사항을 기록하고 성도·연도별 계좌 합계 함수를 추가했다.
### Changed Files
- `lib/offering-summary.ts`, `lib/offering-summary.test.ts`, `docs/01_REQUIREMENTS.md`, `HISTORY.md`
### Reason
- 계좌가 늘어나도 계좌별 금액과 전체 합계를 구분하기 위해서다.
### Checks
- 계좌 합계 단위 테스트를 실행한다.
### Remaining TODOs
- 계좌 관리 화면과 영구 저장, 확인된 헌금 연결, 권한 검증 및 계좌별 조회 화면을 구현해야 한다.

## 2026-11-20 - 교회 계좌 수 확인

### Summary
- 현재 교회 계좌 두 개와 계좌별 거래 구분, 성도별 연간 합산 요구사항을 기록했다.
### Changed Files
- `docs/01_REQUIREMENTS.md`, `HISTORY.md`
### Reason
- 거래를 올바른 계좌에 연결하고 계좌 간 헌금 내역을 합산하기 위해서다.
### Checks
- 문서 변경으로 별도 실행 검사는 생략했다.
### Remaining TODOs
- 계좌 선택과 거래 저장, 계좌별 중복 확인 및 연간 합산을 구현하고 검증한다.

## 2026-11-20 - 거래 용도와 명목 요구사항 추가

### Summary
- 확인이 필요한 거래에 관리자가 종류와 용도·명목을 입력하고 확인된 헌금만 성도별 합계에 포함하도록 요구사항을 기록했다.
### Changed Files
- `docs/01_REQUIREMENTS.md`, `HISTORY.md`
### Reason
- 은행 입금 내역만으로 헌금인지 판단할 수 없는 경우를 처리한다.
### Checks
- 문서 변경으로 별도 실행 검사는 생략했다.
### Remaining TODOs
- 거래 분류·용도 입력 화면, 저장, 관리자 권한 및 연간 합계 구현과 검증이 필요하다.

## 2026-11-20 - 헌금 정리 기초 작업

### Summary
- 여러 교회 계좌, 관리자 전용 접근과 확인 후 저장 요구사항을 기록하고 거래 텍스트 분리 함수를 추가했다.
### Changed Files
- `lib/bank-statement-parser.ts`, `lib/bank-statement-parser.test.ts`, `docs/01_REQUIREMENTS.md`, `docs/07_PRIVACY_POLICY.md`, `HISTORY.md`
### Reason
- 줄바꿈된 거래 내역을 분리하고 민감한 금융 정보의 처리 범위를 명확히 한다.
### Checks
- 거래 분리 단위 테스트 및 정적 검사를 실행한다.
### Remaining TODOs
- 계좌 관리, 중복 확인, 사용자 확인 화면, 서버 권한 및 RLS, 저장과 월별·연간 조회를 구현하고 검증한다.

BLC Care 개발 이력을 기록하는 문서입니다.

이 문서는 세션이 바뀌어도 프로젝트 맥락을 유지하기 위해 사용합니다.

민감정보는 기록하지 않습니다.

---

## 기록 규칙

각 작업 후 아래 형식으로 기록합니다.

```md
## YYYY-MM-DD - 작업 제목

### Summary
- 무엇을 작업했는지 요약

### Changed Files
- 변경된 파일 목록

### Reason
- 왜 이 작업을 했는지

### Checks
- 실행한 테스트 또는 확인 사항

### TODO
- 남은 작업
```

---

## 2026-06-12 - Initial project documentation

### Summary

* BLC Care 프로젝트 문서 구조를 정리했다.
* 요구사항, DB Schema, 화면 흐름, API 명세, 권한 규칙, 기도제목 파서 규칙, 개인정보 처리 원칙, 개발 계획 문서를 작성했다.
* Codex Agent 작업 지침을 위한 `AGENTS.md` 방향을 정리했다.

### Changed Files

* `AGENTS.md`
* `README.md`
* `docs/01_REQUIREMENTS.md`
* `docs/02_DB_SCHEMA.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/06_PRAYER_PARSER_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `docs/08_DEVELOPMENT_PLAN.md`

### Reason

* Codex Agent가 요구사항과 설계 의도를 잃지 않고 단계적으로 개발할 수 있도록 하기 위함.
* 개인정보와 기도제목을 다루는 앱이므로 권한, 문서, 이력 관리 기준을 먼저 확정하기 위함.

### Checks

* 문서 간 주요 구조 정합성 확인

  * 복수 role 지원
  * `admin,cell_leader` 겸임 지원
  * `user_cell_assignments` 기반 셀 배정
  * 규칙 기반 기도제목 파서
  * mock data 우선 개발 원칙

### TODO

* Phase 1 mock UI 구현
* TypeScript 타입 정의
* 권한 helper 구현
* 기도제목 parser 로컬 함수 구현
* mock API client 구현

---

## 2026-06-12 - Phase 1 mock UI 기본 구조 구현

### Summary

* Next.js App Router, TypeScript, Tailwind CSS 기반 앱을 구성했다.
* mock 사용자 역할 전환, mock data, mock API adapter와 주요 Phase 1 화면을 구현했다.
* 선택된 셀 인원만 대상으로 하는 규칙 기반 prayer parser와 저장 전 확인 UI를 구현했다.
* 데스크톱 사이드바와 모바일 하단 내비게이션을 적용했다.
* 기존 `doc/` 및 오타 파일명을 문서 기준의 `docs/` 표준 경로로 정리했다.

### Changed Files

* `app/`
* `components/`
* `lib/`
* `package.json`
* `README.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `HISTORY.md`
* `doc/` → `docs/`

### Reason

* 실제 API 및 실제 개인정보 없이 Phase 1 화면 흐름과 로컬 parser를 검증하기 위함.
* 코드와 문서 참조 경로를 일치시키기 위함.

### Checks

* `npm run test` - prayer parser 4개 테스트 통과
* `npm run typecheck` - 통과
* `npm run lint` - 통과
* `npm run build` - 통과
* `npm run dev` - `/`, `/reports/new` HTTP 200 확인
* `npm audit --omit=dev --audit-level=moderate` - Next.js 내부 PostCSS 관련 moderate 2건 확인. 자동 수정이 파괴적 다운그레이드를 제안해 적용하지 않음.

### TODO

* `/reports/[id]`, `/newcomer`, `/admin/dashboard` 등 남은 Phase 1 화면 구현
* mock route guard 및 권한 없음 상태 보강
* 폼 검증과 UI 상호작용 테스트 추가
* Phase 2 도메인 로직 확장
* Next.js 의존성 업데이트 시 PostCSS 보안 권고 재확인

---

## 2026-06-12 - 나눔 일괄 분리 기능 추가

### Summary

* 기도제목 전용 이름 매칭 로직을 재사용 가능한 사람별 내용 parser로 분리했다.
* `/reports/new`에 나눔 일괄 입력, 자동 분리, 확인 후 개인별 나눔 입력 반영 흐름을 추가했다.
* 나눔과 기도제목이 각각 독립적인 입력 및 확인 상태를 유지하도록 구성했다.

### Changed Files

* `components/member-content-bulk-input.tsx`
* `components/report-form.tsx`
* `lib/member-content-parser.ts`
* `lib/prayer-parser.ts`
* `lib/types.ts`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/06_PRAYER_PARSER_RULES.md`
* `docs/09_DESIGN_SYSTEM.md`
* `README.md`

### Reason

* 셀리더가 기도제목뿐 아니라 여러 사람의 나눔도 한 번에 붙여넣고 개인별로 분리할 수 있도록 하기 위함.

### Checks

* `npm run test` - 기존 기도제목 4건 및 나눔 분리 1건 통과
* `npm run typecheck` - 통과
* `npm run lint` - 통과
* `npm run build` - 통과
* `npm run dev` - `/reports/new` 응답 확인

### TODO

* 동명이인과 미매칭 항목을 UI에서 직접 선택해 반영하는 기능

---

## 2026-06-12 - Phase 1 2순위 화면 구현

### Summary

* 비로그인 새신자 등록 및 완료 화면을 구현했다.
* React Hook Form과 Zod로 필수값 및 개인정보 수집 동의를 검증했다.
* Admin 대시보드, 새신자 관리, 장기결석자 관리 화면을 구현했다.
* Admin 전용 mock 접근 가드와 역할 기반 메뉴를 추가했다.
* 새신자 상태 변경·성도 전환 및 장기결석 확인·해결 mock 동작을 추가했다.

### Changed Files

* `app/newcomer/`
* `app/(protected)/admin/`
* `components/admin-guard.tsx`
* `components/newcomer-form.tsx`
* `components/app-shell.tsx`
* `components/status-badge.tsx`
* `lib/types.ts`
* `lib/mock-data.ts`
* `lib/api.ts`
* `package.json`
* `README.md`
* `docs/08_DEVELOPMENT_PLAN.md`

### Reason

* Phase 1 2순위 화면 흐름을 실제 API와 실제 개인정보 없이 검증하기 위함.

### Checks

* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - parser 및 새신자 폼 검증 테스트 통과
* `npm run build` - 통과
* `npm run dev` - 신규 공개 및 Admin 라우트 응답 확인

### TODO

* `/reports/[id]` 상세 화면
* Phase 1 3순위 Admin 화면
* 실제 비로그인 세션 기반 보호 route guard
* mock UI 상호작용 테스트 보강

---

## 2026-06-12 - Phase 1 1순위 및 3순위 화면 구현

### Summary

* `/reports/[id]` 상세 조회와 권한별 mock 수정 화면을 구현했다.
* Admin 셀·사용자·설정·백업 관리 화면을 구현했다.
* 셀 생성·수정, 사용자 등록·역할·배정·해제, 설정 저장, 백업 생성 mock 동작을 추가했다.
* 리포트 수정 권한 helper 테스트를 추가했다.

### Changed Files

* `app/(protected)/reports/[id]/page.tsx`
* `app/(protected)/admin/cells/page.tsx`
* `app/(protected)/admin/users/page.tsx`
* `app/(protected)/admin/settings/page.tsx`
* `app/(protected)/admin/backup/page.tsx`
* `components/app-shell.tsx`
* `lib/types.ts`
* `lib/mock-data.ts`
* `lib/api.ts`
* `lib/permissions.ts`
* `lib/permissions.test.ts`
* `docs/04_API_SPEC.md`
* `docs/06_PRAYER_PARSER_RULES.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `README.md`

### Reason

* Phase 1의 남은 1순위 및 3순위 화면 흐름을 실제 외부 API 없이 검증하기 위함.

### Checks

* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 10개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료
* `npm run dev` - 리포트 상세 및 3순위 Admin 라우트 응답 확인

### TODO

* 실제 비로그인 세션 기반 보호 route guard
* 동명이인·미매칭 일괄 입력 항목 직접 선택
* UI 상호작용 테스트 보강

---

## 2026-06-12 - Phase 2 타입 및 도메인 로직 구현

### Summary

* DB Schema 기준으로 12개 Sheet 엔티티 타입과 화면 파생 타입을 정리했다.
* roles와 name_aliases의 DB 쉼표 문자열 변환 helper를 추가했다.
* 권한 helper를 배정 목록과 기준일을 받는 순수 함수로 정리했다.
* 날짜, 주차 계산, 장기결석자 계산, 리포트 수정 가능 여부 helper를 구현했다.
* 기도제목 parser의 구분자, 정규화, invalid 안내 및 테스트를 보강했다.
* mock data를 새 필수 타입과 날짜·관계 필드에 맞게 정리했다.

### Changed Files

* `lib/types.ts`
* `lib/date.ts`
* `lib/absence.ts`
* `lib/permissions.ts`
* `lib/member-content-parser.ts`
* `lib/prayer-parser.ts`
* `lib/mock-data.ts`
* `lib/api.ts`
* `lib/*.test.ts`
* Phase 1 UI 선택 필드 표시 처리
* `docs/01_REQUIREMENTS.md`
* `docs/02_DB_SCHEMA.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/06_PRAYER_PARSER_RULES.md`
* `docs/08_DEVELOPMENT_PLAN.md`

### Reason

* Phase 3 API 구현 전에 DB 타입과 핵심 비즈니스 규칙을 테스트 가능한 형태로 확정하기 위함.

### Checks

* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 30개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료
* `npm run dev` - 홈, 성도 상세, 리포트 작성·상세, Admin 화면 HTTP 200 확인

### TODO

* Phase 3 Google Apps Script API 구현
* API payload 변환 타입 및 테스트
* 서버/API 계층에서 권한 helper 재검증 적용

---

## 2026-06-12 - Phase 3-1 Apps Script 기본 구조 및 Auth API

### Summary

* Google Apps Script Web App의 `doGet` / `doPost` action 라우터와 공통 응답·에러 처리를 구현했다.
* Script Properties의 `SHEET_ID`로 Spreadsheet를 열고 Sheet를 헤더 기반 객체로 읽는 helper를 구현했다.
* 이메일 기준 활성 사용자 확인, roles 배열 변환, 현재 담당 셀 조합을 수행하는 `verifyUser` API를 구현했다.
* Phase 3-1 API 계약과 Apps Script 설정 방법을 문서화했다.

### Changed Files

* `gas-backend/Code.gs`
* `gas-backend/Router.gs`
* `gas-backend/Response.gs`
* `gas-backend/Errors.gs`
* `gas-backend/Config.gs`
* `gas-backend/Sheets.gs`
* `gas-backend/Auth.gs`
* `gas-backend/Utils.gs`
* `docs/04_API_SPEC.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `README.md`
* `HISTORY.md`

### Reason

* 실제 Google Apps Script 데이터 API 구현 전에 공통 백엔드 구조와 사용자 검증 계약을 확정하기 위함.

### Checks

* Apps Script `.gs` 파일 JavaScript 구문 검사
* 로컬 Apps Script stub으로 겸임 역할, 담당 셀, 미등록·비활성 계정, 라우터 응답 확인
* `npm run lint`
* `npm run typecheck`
* `npm run test` - 30개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료

### TODO

* 실제 Apps Script 프로젝트에서 테스트용 Sheet와 `SHEET_ID`를 설정해 Web App 호출 확인
* Google OAuth 신원 검증
* Phase 3 후속 Users / Cells / Members / Reports API
* 프론트엔드 실제 API 연결

---

## 2026-06-12 - Phase 3-2 Members 및 Prayer Parser API

### Summary

* Admin 전체 범위와 셀리더 활성 배정 셀 범위를 서버에서 검증하는 성도 접근 helper를 구현했다.
* 필터, 이름 검색, 정렬, 페이지네이션과 셀 이름·마지막 출석일·미해결 특이사항 수를 제공하는 `getMembers`를 구현했다.
* 성도 기본 정보와 개인별 주차 기록·특이사항을 반환하는 `getMemberDetail`을 구현했다.
* 선택된 셀의 활동 성도만 대상으로 동작하며 결과를 저장하지 않는 규칙 기반 `parsePrayerRequests`를 구현했다.
* Phase 3-2 API 계약과 Apps Script 설정 Sheet 목록을 문서화했다.

### Changed Files

* `gas-backend/Router.gs`
* `gas-backend/Auth.gs`
* `gas-backend/Sheets.gs`
* `gas-backend/Utils.gs`
* `gas-backend/Members.gs`
* `gas-backend/PrayerParser.gs`
* `docs/04_API_SPEC.md`
* `docs/06_PRAYER_PARSER_RULES.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `README.md`
* `HISTORY.md`

### Reason

* Members와 Prayer Parser를 실제 Google Sheets 기반 API로 구현하면서 민감 정보의 서버 측 접근 범위를 강제하기 위함.

### Checks

* Apps Script `.gs` 파일 JavaScript 구문 검사
* 로컬 Apps Script stub 기반 Members 권한·필터·상세·parser 흐름 확인 - 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 30개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료

### TODO

* 실제 Apps Script Web App에서 테스트용 Sheet 호출 확인
* Google OAuth 신원 검증
* Reports / Users / Cells / Newcomers API
* 프론트엔드 실제 API 연결

---

## 2026-06-12 - Phase 3-3 Apps Script Web App 배포 가이드

### Summary

* 실제 ID와 URL을 저장하지 않고 Apps Script Web App을 mock 데이터로 배포하는 절차를 문서화했다.
* `SHEET_ID` Script Property, 최소 mock Sheet 데이터, `/dev`와 `/exec` 배포 차이를 정리했다.
* `verifyUser`, `getMembers`, `parsePrayerRequests`의 PowerShell `curl.exe` 호출과 확인 항목을 작성했다.
* `ContentService` JSON 리다이렉트, `curl -L`, `TextOutput` CORS 제약과 Next.js 서버 proxy 원칙을 기록했다.

### Changed Files

* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `docs/04_API_SPEC.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `README.md`
* `HISTORY.md`

### Reason

* Phase 3 백엔드를 격리된 mock 환경에서 실제 Web App으로 배포하고 호출 가능 여부를 안전하게 확인할 수 있도록 하기 위함.

### Checks

* Apps Script Web App, ContentService, TextOutput 공식 문서 기준 배포·JSON·CORS 제약 확인
* JSON MIME type 및 공통 응답 구조 로컬 stub 검사 - 통과
* Apps Script 10개 파일 JavaScript 구문 검사 - 통과
* 문서 내 실제 Sheet ID, 배포 URL, 실제 개인정보 미포함 확인
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 30개 테스트 통과

### TODO

* 격리된 mock Spreadsheet와 임시 Web App URL을 사용한 실제 `/exec` 호출
* Next.js 서버 Route Handler 또는 proxy 구현
* Google OAuth 신원 검증

---

## 2026-06-12 - Phase 3-4 주차별 셀 리포트 API

### Summary

* 리포트 목록·상세·주차 draft 조회와 저장 API를 구현했다.
* `weekly_cell_reports`와 `weekly_member_records`를 안정 ID 및 복합 유니크 키 기준으로 생성·수정하도록 구현했다.
* `LockService` 안에서 동일 셀·주차와 동일 리포트·성도 중복을 차단했다.
* Admin 전체 접근과 잠금 리포트 수정, 셀리더 활성 배정 셀·해당 주차·잠금 제한을 서버에서 검증했다.
* 새 리포트는 활성 셀에만 생성하고 기존 비활성 셀 리포트는 Admin이 수정할 수 있도록 처리했다.
* 새 주차 기록은 새 리포트 아래 누적하고, 수정 요청에서 빠진 기존 개인 기록은 삭제하지 않도록 했다.

### Changed Files

* `gas-backend/Reports.gs`
* `gas-backend/Router.gs`
* `gas-backend/Sheets.gs`
* `gas-backend/Auth.gs`
* `gas-backend/Utils.gs`
* `gas-backend/Errors.gs`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `README.md`
* `HISTORY.md`

### Reason

* 주차별 셀 리포트와 개인별 기록을 권한·기간·잠금 규칙에 맞춰 Google Sheets에 누적하기 위함.

### Checks

* Apps Script Reports 통합 stub으로 목록 권한, draft 병합, 수정 기간, 잠금, upsert, 중복 방지, 기록 보존 확인 - 통과
* 기존 비활성 셀 리포트 Admin 수정 및 새 리포트 활성 셀 제한 집중 stub - 통과
* Apps Script 11개 파일 JavaScript 구문 검사 - 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 30개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료

### TODO

* 격리된 mock Spreadsheet에서 Reports API 실제 저장 호출
* 다중 Sheet 쓰기 중 실패 시 운영 복구 절차와 audit log
* Next.js 서버 proxy 및 실제 프론트엔드 연결
* Google OAuth 신원 검증

---

## 2026-06-12 - Members 직장·직업·직책 긴급 추가

### Summary

* `members` 개인 상세 선택 필드로 `workplace`, `occupation`, `job_title`을 추가했다.
* TypeScript 타입과 mock data, 성도 상세 화면, Apps Script 상세 정규화를 업데이트했다.
* 세 필드는 성도 목록에 노출하지 않고 권한 검증된 개인 상세에서만 반환·표시하도록 문서화했다.
* 기존 `members` Sheet에 추가할 컬럼명과 빈 값 허용 규칙을 기록했다.

### Changed Files

* `AGENTS.md`
* `lib/types.ts`
* `lib/types.test.ts`
* `lib/mock-data.ts`
* `app/(protected)/members/[id]/page.tsx`
* `gas-backend/Members.gs`
* `docs/01_REQUIREMENTS.md`
* `docs/02_DB_SCHEMA.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/09_DESIGN_SYSTEM.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `README.md`
* `HISTORY.md`

### Reason

* 성도 개인 돌봄 및 관리에 필요한 직장 관련 기본 정보를 상세 화면에서 확인할 수 있도록 하기 위함.

### Checks

* Apps Script `getMemberDetail` 직장 필드 반환 및 목록 미노출 stub - 통과
* Apps Script 11개 파일 JavaScript 구문 검사 - 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 31개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료

### TODO

* 기존 실제 배포 전 `members` Sheet 첫 행에 `workplace`, `occupation`, `job_title` 컬럼 추가
* 향후 성도 수정 API 구현 시 세 필드 저장 validation 추가

---

## 2026-06-12 - Phase 3-5 Admin 관리 API

### Summary

* Admin 전용 Users, Cells, Newcomers 관리 API를 구현했다.
* 복수 역할 배열 변환, 셀 배정 재활성화와 soft unassign, 셀 비활성화를 지원한다.
* 공개 새신자 등록은 개인정보 수집 동의를 필수로 검증하고, 조회·상태 변경·성도 전환은 Admin으로 제한했다.
* 새신자 전환 시 `members`, 최초 `cell_member_history`, `newcomers`를 ID 기반으로 기록한다.
* 주요 관리 변경을 민감정보 원문 없이 `audit_logs`에 기록한다.

### Changed Files

* `gas-backend/AuditLogs.gs`
* `gas-backend/Users.gs`
* `gas-backend/Cells.gs`
* `gas-backend/Newcomers.gs`
* `gas-backend/Auth.gs`
* `gas-backend/Router.gs`
* `gas-backend/Sheets.gs`
* `gas-backend/Utils.gs`
* `docs/02_DB_SCHEMA.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `README.md`
* `HISTORY.md`

### Reason

* Phase 3-5 관리자 계정, 셀, 새신자 관리와 변경 추적을 Apps Script 서버 권한 검증 기반으로 제공하기 위함.

### Checks

* Apps Script 전체 `.gs` 파일 JavaScript 구문 검사 - 통과
* Apps Script 메모리 Sheet stub 통합 검사 - Admin 차단, 복수 역할, 배정, 동의 검증, 전환, 중복 전환 차단, 감사 로그 최소화 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 31개 테스트 통과
* `npm run build` - 전체 18개 라우트 생성 완료

### TODO

* 격리된 mock Spreadsheet에서 Phase 3-5 API 실제 Web App 호출 검증
* Google OAuth 신원 검증
* 다중 Sheet 쓰기 중간 실패 복구 절차
* Next.js 서버 proxy 및 실제 프론트엔드 API 연결

---

## 2026-06-12 - Phase 4 Apps Script 실제 API 연결

### Summary

* `lib/api.ts`를 비동기 GAS API client와 개발용 mock fallback 구조로 정리했다.
* `NEXT_PUBLIC_GAS_API_URL`과 Next.js `/api/gas` 서버 proxy를 추가했다.
* verifyUser, Cells, Members, Reports, Newcomers API를 주요 프론트엔드 화면에 연결했다.
* 실제 API URL이 없을 때만 mock fallback을 사용하며, 실제 호출 오류는 사용자 친화적 메시지로 표시한다.
* 공통 loading, error, empty 상태를 추가했다.
* 나눔과 기도제목 일괄 분리는 선택 셀 인원을 사용하는 로컬 rule parser로 유지했다.

### Changed Files

* `.env.example`
* `app/api/gas/route.ts`
* `lib/api.ts`
* `lib/types.ts`
* `hooks/use-api-data.ts`
* `components/ui.tsx`
* `components/mock-auth-provider.tsx`
* `components/app-shell.tsx`
* `components/member-card.tsx`
* `components/newcomer-form.tsx`
* `components/report-form.tsx`
* `app/login/page.tsx`
* `app/(protected)/dashboard/page.tsx`
* `app/(protected)/admin/dashboard/page.tsx`
* `app/(protected)/admin/newcomers/page.tsx`
* `app/(protected)/members/page.tsx`
* `app/(protected)/members/[id]/page.tsx`
* `app/(protected)/reports/page.tsx`
* `app/(protected)/reports/[id]/page.tsx`
* `README.md`
* `docs/04_API_SPEC.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `HISTORY.md`

### Reason

* Phase 4 범위에 따라 mock 중심 데이터 흐름을 실제 Apps Script Web App 호출 구조로 전환하기 위함.

### Checks

* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 33개 테스트 통과
* `npm run build` - `/api/gas` 포함 전체 19개 라우트 생성 완료

### TODO

* 격리된 mock Spreadsheet와 실제 배포 URL로 Phase 4 통합 호출 검증
* Google OAuth 신원 검증
* Users / Cells 관리 화면 및 Absence / Settings / Backup 실제 API 연동
* `admin,cell_leader` 겸임자의 leaderMode 서버 조회 범위 분리

---

## 2026-06-14 - Supabase 전환 1단계 기반 준비

### Summary

* 서비스 중단을 허용하는 Supabase 일괄 전환 계획을 `TODOLIST.md`에 기록했다.
* Supabase CLI를 개발 의존성으로 설치하고 로컬 실행 스크립트를 추가했다.
* `supabase/config.toml`, migration 디렉터리, 프로젝트 연결 안내를 추가했다.
* 환경변수 템플릿과 핵심 요구사항, DB, 권한, 개인정보, 개발 계획 문서를 Supabase 전환 결정에 맞게 동기화했다.
* 기존 Apps Script 런타임은 Supabase 전환 완료 전까지 유지한다.

### Changed Files

* `TODOLIST.md`
* `supabase/config.toml`
* `supabase/migrations/.gitkeep`
* `supabase/README.md`
* `.env.example`
* `.gitignore`
* `AGENTS.md`
* `README.md`
* `docs/01_REQUIREMENTS.md`
* `docs/02_DB_SCHEMA.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `package.json`
* `package-lock.json`
* `HISTORY.md`

### Reason

* Google Apps Script 호출 지연 문제를 해결하고 PostgreSQL 인덱스, 관계형 제약조건, RLS 기반 권한 검증을 적용하기 위함.

### Checks

* Supabase CLI `2.106.0` 실행 확인
* `npm run supabase:status -- --output json` - config 파싱 후 로컬 Docker daemon 미실행으로 중단
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 34개 테스트 통과
* `npm run build` - 전체 19개 라우트 생성 완료

### TODO

* Supabase hosted project 생성
* Project URL, publishable key, secret key를 `.env.local`과 Vercel에 등록
* CLI로 hosted project link 확인
* 2단계 PostgreSQL schema와 RLS migration 구현

---

## 2026-06-12 - Phase 5 Google OAuth 및 role 접근 제어

### Summary

* Auth.js Google OAuth provider와 암호화 JWT 로그인 세션을 적용했다.
* 로그인 및 세션 확인 시 Apps Script `verifyUser`를 호출해 미등록·비활성 계정을 차단한다.
* admin, cell_leader, 복수 role에 따라 로그인 redirect와 메뉴를 분기한다.
* middleware, 보호 layout, Admin layout에서 페이지 접근 권한을 서버 측으로 검증한다.
* `/api/gas`가 보호 요청 이메일을 세션 이메일로 강제하고, Apps Script가 `API_PROXY_SECRET`을 확인하도록 보강했다.

### Changed Files

* `auth.ts`
* `middleware.ts`
* `types/next-auth.d.ts`
* `lib/auth.ts`
* `lib/auth.test.ts`
* `lib/gas-server.ts`
* `components/auth-provider.tsx`
* `components/app-shell.tsx`
* `components/admin-guard.tsx`
* `app/layout.tsx`
* `app/login/page.tsx`
* `app/auth/after-login/page.tsx`
* `app/(protected)/layout.tsx`
* `app/(protected)/admin/layout.tsx`
* `app/api/auth/[...nextauth]/route.ts`
* `app/api/gas/route.ts`
* `gas-backend/Auth.gs`
* `gas-backend/Config.gs`
* `.env.example`
* `package.json`
* `package-lock.json`
* `README.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `HISTORY.md`

### Reason

* Google 로그인 이메일을 신뢰 가능한 세션 신원으로 사용하고 role 기반 페이지·API 접근 제어를 실제 적용하기 위함.

### Checks

* Apps Script 전체 `.gs` JavaScript 구문 검사 - 통과
* Apps Script trusted proxy secret guard stub - 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 35개 테스트 통과
* `npm run build` - Auth route와 middleware 포함 전체 21개 라우트 생성 완료
* `npm audit --omit=dev` - Next.js 내부 PostCSS 관련 moderate 2건 확인, 현재 설치 범위 내 비파괴 fix 없음

### TODO

* 실제 Google OAuth client와 격리된 mock Spreadsheet를 사용한 로그인 통합 검증
* `admin,cell_leader` 겸임자의 leaderMode 서버 조회 범위 분리
* OAuth 로그인·로그아웃 브라우저 자동화 테스트
* Auth.js middleware Edge Runtime 경고와 Next.js 내부 PostCSS advisory 후속 버전 점검

---

## 2026-06-12 - Apps Script DB 자동 초기화 함수

### Summary

* `initializeDatabase()`로 DB Schema 기준 12개 Sheet와 첫 행 헤더를 자동 생성하도록 구현했다.
* 반복 실행 시 기존 데이터와 헤더를 덮어쓰지 않고 문서화된 누락 헤더만 오른쪽에 추가하도록 했다.
* 알 수 없는 컬럼, 중복 컬럼, 중간 빈 컬럼은 자동 변경하지 않고 오류로 중단한다.
* `validateDatabaseSchema()`로 쓰기 없이 전체 Sheet 구성을 검사할 수 있도록 했다.
* 실제 사용자, 성도, 새신자 등 개인정보 데이터는 자동 생성하지 않는다.

### Changed Files

* `gas-backend/Initializer.gs`
* `gas-backend/Sheets.gs`
* `docs/02_DB_SCHEMA.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `README.md`
* `HISTORY.md`

### Reason

* Apps Script와 Spreadsheet를 처음 설정할 때 수동 Sheet·헤더 생성 과정의 누락과 오타를 줄이기 위함.

### Checks

* Apps Script 16개 `.gs` 파일 JavaScript 구문 검사 - 통과
* Apps Script 메모리 Spreadsheet stub - 최초 생성, 누락 헤더 추가, 기존 행 보존, 재실행 멱등성, 스키마 검증, 알 수 없는 헤더 차단 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 35개 테스트 통과
* `npm run build` - 통과, 기존 Auth.js middleware Edge Runtime 경고 유지

### TODO

* 실제 빈 테스트 Spreadsheet에서 `initializeDatabase()` 최초 실행 확인
* 최초 Admin 계정은 자동 생성하지 않고 운영자가 `users` Sheet에 직접 등록

---

## 2026-06-14 - Runtime mock 제거 및 운영 관리 API 연결

### Summary

* 사용자가 실제 빈 테스트 Spreadsheet에서 `initializeDatabase()` 실행을 검증했다.
* 프론트엔드 API client의 개발용 mock fallback과 관리자 화면의 mock 동작을 제거했다.
* Users, Cells 관리 화면을 기존 Apps Script 관리 API에 연결했다.
* Absence, Settings, Backup Apps Script API와 실제 관리자 화면 연동을 구현했다.
* 백업은 `BACKUP_FOLDER_ID`에 지정된 Google Drive 폴더에 CSV ZIP 또는 XLSX로 생성한다.

### Changed Files

* `lib/api.ts`
* `lib/api.test.ts`
* `lib/types.ts`
* `lib/mock-data.ts`
* `app/(protected)/admin/users/page.tsx`
* `app/(protected)/admin/cells/page.tsx`
* `app/(protected)/admin/absence/page.tsx`
* `app/(protected)/admin/settings/page.tsx`
* `app/(protected)/admin/backup/page.tsx`
* `app/newcomer/complete/page.tsx`
* `components/newcomer-form.tsx`
* `gas-backend/Absence.gs`
* `gas-backend/Settings.gs`
* `gas-backend/Backup.gs`
* `gas-backend/Config.gs`
* `gas-backend/Router.gs`
* `.env.example`
* `README.md`
* `docs/04_API_SPEC.md`
* `docs/08_DEVELOPMENT_PLAN.md`
* `docs/10_APPS_SCRIPT_DEPLOYMENT.md`
* `HISTORY.md`

### Reason

* 초기 mock UI 단계를 종료하고 Google Apps Script와 Google Sheets를 실제 런타임 데이터 계층으로 사용하기 위함.
* API 설정 누락이나 호출 실패가 mock 데이터로 조용히 대체되지 않도록 하기 위함.

### Checks

* Apps Script 전체 `.gs` 파일 JavaScript 구문 검사 - 통과
* 프로덕션 경로의 `mockApi`, `mock-data`, mock fallback 참조 없음 확인
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 34개 테스트 통과
* `npm run build` - 전체 19개 라우트 생성 완료, 기존 Auth.js Edge Runtime 경고 유지
* `npm run dev` 브라우저 확인 - 로컬 서버 실행 권한 미승인으로 미실행

### TODO

* Apps Script에 `BACKUP_FOLDER_ID`를 설정하고 CSV ZIP / XLSX 실제 Drive 생성 검증
* 새 Absence / Settings / Backup action을 포함해 Apps Script Web App 새 버전 배포
* 실제 Google OAuth 세션으로 관리자 Users / Cells / Absence / Settings / Backup 통합 확인
* `admin,cell_leader` 겸임자의 leaderMode 서버 조회 범위 분리

---

## 2026-06-14 - Supabase 초기 PostgreSQL 스키마 및 RLS

### Summary

* 기존 12개 Sheet 엔티티를 UUID 기반 PostgreSQL 초기 migration으로 변환했다.
* 외래키, enum/check/unique 제약, 주요 조회 인덱스, `updated_at` trigger와 기본 settings를 추가했다.
* `auth.users` 매핑과 Admin/셀리더 배정 셀 접근 helper 및 전체 RLS 정책을 구현했다.
* `anon` 직접 테이블 접근을 차단하고 공개 새신자 제출은 서버 전용 Route Handler를 사용하도록 설계했다.
* pgTAP 기반 스키마·Admin·셀리더·비활성·익명 권한 테스트 28개를 추가했다.

### Changed Files

* `supabase/migrations/202606140001_initial_schema_and_rls.sql`
* `supabase/tests/database/initial_schema_rls.test.sql`
* `supabase/README.md`
* `package.json`
* `README.md`
* `TODOLIST.md`
* `docs/02_DB_SCHEMA.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `HISTORY.md`

### Reason

* Google Apps Script / Google Sheets 런타임을 Supabase로 일괄 전환하기 위한 운영 데이터 계층과 서버 권한 경계를 먼저 확립하기 위함.

### Checks

* 12개 앱 테이블 및 12개 RLS 활성화 구문 정적 확인 - 통과
* pgTAP 테스트 정의 28개 정적 확인 - 통과
* `git diff --check` - 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 34개 테스트 통과
* `npm run build` - 전체 19개 라우트 생성 완료, 기존 Auth.js Edge Runtime 경고 유지
* `npm run supabase:reset`, `npm run supabase:test`, `npm run supabase:lint` - Docker/Postgres 미기동으로 미실행

### TODO

* Docker Desktop 실행 후 Supabase reset, pgTAP RLS 테스트, DB lint 통과 확인
* hosted Supabase 프로젝트 생성 및 link 후 migration 적용 확인
* 공개 새신자 제출용 Next.js Route Handler 구현

---

## 2026-06-14 - Hosted Supabase 초기 Migration 적용

### Summary

* Supabase CLI를 hosted 프로젝트에 연결했다.
* 초기 PostgreSQL schema와 RLS migration을 원격 DB에 적용했다.
* 로컬 및 원격 migration 버전이 `202606140001`로 일치함을 확인했다.
* 원격 `public`, `extensions` schema lint에서 오류가 없음을 확인했다.

### Changed Files

* `TODOLIST.md`
* `HISTORY.md`

### Reason

* Vercel의 후속 Supabase API 전환 전에 hosted 데이터베이스 기반과 RLS 정책을 배포하기 위함.

### Checks

* `supabase db push --include-all` - 통과
* `supabase migration list --linked` - 로컬/원격 `202606140001` 일치
* `supabase db lint --linked --level warning --fail-on error` - 오류 없음
* `supabase test db --linked` - Supabase CLI 테스트 러너가 Docker 이미지를 요구하여 미실행

### TODO

* Docker 사용 가능한 환경에서 pgTAP RLS 테스트 28개 실행
* Supabase browser/server client 구성
* 공개 새신자 제출용 Next.js Route Handler 구현

---

## 2026-06-14 - Supabase 12개 테이블 샘플 데이터

### Summary

* 12개 앱 테이블의 UUID, 외래키, 배열, enum, 날짜, jsonb 형식을 보여주는 참고용 SQL을 추가했다.
* 샘플은 명시적인 가짜 개인정보와 가짜 돌봄 내용만 사용하며 자동 실행되지 않는다.

### Changed Files

* `supabase/examples/sample-data.sql`
* `supabase/README.md`
* `HISTORY.md`

### Reason

* Supabase Table Editor와 SQL Editor에서 각 테이블에 데이터를 어떤 형식으로 입력해야 하는지 쉽게 확인하기 위함.

### Checks

* 12개 앱 테이블 insert 구문 포함 확인
* 외래키 입력 순서 및 migration 제약조건 정적 확인
* `git diff --check` - 통과

### TODO

* 실제 데이터 반입 전 CSV dry-run 검증 및 UUID 매핑 import 도구 구현

---

## 2026-06-14 - Admin 성도 CSV 일괄 등록

### Summary

* Admin이 CSV 템플릿을 내려받고 최대 500명의 성도를 검증·확인 후 일괄 등록하는 화면을 추가했다.
* 서버 Route Handler가 Admin 세션과 CSV를 재검증하고 Supabase secret을 브라우저에 노출하지 않도록 했다.
* service-role 전용 PostgreSQL RPC가 UUID 생성, 성도, 최초 셀 이력, 최소 audit log를 하나의 트랜잭션으로 저장한다.
* CSV 미리보기와 오류 메시지에서 민감정보 원문을 제외했다.

### Changed Files

* `app/(protected)/admin/members/import/page.tsx`
* `app/api/admin/members/import/route.ts`
* `components/app-shell.tsx`
* `lib/member-csv.ts`
* `lib/member-csv.test.ts`
* `lib/supabase-server.ts`
* `supabase/migrations/202606140002_member_csv_import.sql`
* `supabase/tests/database/member_csv_import.test.sql`
* 관련 요구사항, 스키마, 화면, API, 권한, 개인정보, Supabase 문서
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 성도 데이터를 Table Editor에서 한 명씩 입력하지 않고 앱에서 안전하게 대량 등록하기 위함.

### Checks

* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run test` - 38개 테스트 통과
* `git diff --check` - 통과

### TODO

* hosted Supabase에 CSV import RPC migration 적용
* Docker 사용 가능한 환경에서 RPC pgTAP 테스트 실행

---

## 2026-06-14 - 앱 런타임 Supabase 전환

### Summary

* Auth.js와 `/api/gas`를 제거하고 Supabase Auth Google OAuth와 `/api/supabase`로 교체했다.
* Members, Reports, Newcomers, Users, Cells, Absence, Settings 흐름을 Supabase PostgreSQL에 연결했다.
* 공개 새신자 제출과 Admin 성도 CSV 등록은 서버 전용 secret key 경로를 유지했다.
* 앱 내 Drive 백업 버튼을 비활성화하고 Supabase Dashboard 백업 안내로 교체했다.

### Changed Files

* `app/api/supabase/route.ts`, `app/auth/*`, 보호 layout과 로그인 화면
* `lib/api.ts`, `lib/supabase/*`, `middleware.ts`, `components/auth-provider.tsx`
* Admin 화면 문구, `README.md`, 관련 문서, `TODOLIST.md`

### Checks

* `npm run test` - 38개 테스트 통과
* `npm run lint` - 통과
* `npm run build` - 22개 route 생성 완료

### TODO

* Vercel에 `NEXT_PUBLIC_SITE_URL`과 Supabase 환경변수 등록
* Supabase Auth Redirect URL allow list에 배포 도메인의 `/auth/callback` 등록
* private Storage 사진 업로드와 앱 내 내보내기 기능 구현

---

## 2026-06-14 - Hosted Supabase Google OAuth 활성화

### Summary

* hosted Supabase Auth에서 Google provider를 활성화했다.
* 최초 Google 로그인 사용자가 `auth.users`에 생성될 수 있도록 signup을 허용했다.
* 앱 접근은 계속 `public.users`의 등록 상태, active, roles 검증으로 제한한다.

### Changed Files

* `supabase/config.toml`
* `README.md`
* `TODOLIST.md`
* `HISTORY.md`

### Checks

* hosted Auth config에서 `external_google_enabled = true`, `disable_signup = false` 확인
* Google authorize endpoint가 `302`로 Google OAuth 화면에 리디렉션됨을 확인

### TODO

* Vercel 배포 도메인의 `/auth/callback`을 Supabase Redirect URL allow list에 등록하고 실제 로그인 검증

---

## 2026-06-16 - UI-006 Admin+셀리더 조회 범위 일치

### Summary

* Admin+셀리더 사용자의 셀리더 모드가 서버 API 조회 scope에 반영되도록 했다.
* `/dashboard`, `/members`, `/reports`는 셀리더 모드에서 배정 셀 데이터만 요청한다.
* Admin 모드와 `/admin/*` 화면은 전체 데이터 조회를 유지한다.
* scope 해석 로직을 순수 함수로 분리하고 Admin, 셀리더, 겸임자 케이스를 테스트했다.

### Changed Files

* `lib/data-scope.ts`
* `lib/data-scope.test.ts`
* `lib/api.ts`
* `app/api/supabase/route.ts`
* `app/(protected)/dashboard/page.tsx`
* `app/(protected)/members/page.tsx`
* `app/(protected)/reports/page.tsx`
* `docs/03_SCREEN_FLOW.md`
* `docs/05_PERMISSION_RULES.md`
* `TODOLIST.md`
* `HISTORY.md`

### Checks

* `npm run test -- lib/data-scope.test.ts` - 3개 테스트 통과
* `npm run test` - 49개 테스트 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run build` - 전체 22개 route 생성 완료

### TODO

* `UI-007` 색상 외 상태 표현과 내비게이션 접근성 구현

---

## 2026-06-16 - UI-007 색상 외 상태 표현과 내비게이션 접근성

### Summary

* 공용 `Badge`가 상태 기호와 스크린리더용 상태 범주를 함께 렌더링할 수 있게 했다.
* 출결, 리포트, 새신자, 성도, 장기결석 상태 badge에 색상 외 기호를 추가했다.
* 출결 입력 명단 chip에 짧은 상태 코드를 표시해 색상 없이도 상태를 구분하게 했다.
* 사이드바, 모바일 전체 메뉴, 하단 탭의 현재 위치 표시를 `aria-current`와 visible `현재` 텍스트로 보강했다.

### Changed Files

* `components/ui.tsx`
* `components/status-badge.tsx`
* `components/attendance-status-badge.tsx`
* `components/attendance-overview.tsx`
* `components/app-shell.tsx`
* `lib/attendance.ts`
* `lib/attendance.test.ts`
* `components/ui.test.tsx`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Checks

* `npm run test` - 51개 테스트 통과
* `npm run lint` - 통과
* `npm run typecheck` - 통과
* `npm run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-008` 성도 목록 검색, 필터, 정렬, 페이지네이션 구현

---

## 2026-06-15 - 주간 리포트 출결 우선 작성 흐름

### Summary

* `/reports/new`를 출결 입력과 나눔 작성의 2단계 흐름으로 변경했다.
* 전체 인원의 출결을 촘촘한 목록에서 선택하고 현황을 즉시 확인할 수 있게 했다.
* 모두 출석 일괄 선택과 나눔 작성 단계의 출결 결과 요약 및 출결 수정 이동을 추가했다.
* 기존 리포트 상세 수정 화면은 인원별 출결·나눔 수정 흐름을 유지했다.

### Changed Files

* `components/attendance-overview.tsx`
* `components/report-form.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `HISTORY.md`

### Reason

* 최초 리포트 작성 시 성도별 긴 카드를 스크롤하며 출결을 입력하는 부담을 줄이기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료, 기존 Supabase Edge Runtime 경고 유지
* `git diff --check` - 통과

### TODO

* 실제 셀 인원 규모로 모바일 출결 입력 밀도 사용성 확인

---

## 2026-06-15 - 출결 명단 그리드 입력

### Summary

* 사람별 한 줄 입력 대신 이름 카드가 여러 열로 보이는 명단 그리드로 변경했다.
* 출석, 결석, 사유 결석, 미확인 입력 모드를 선택한 뒤 여러 사람을 연속으로 선택할 수 있게 했다.
* 기본 출석 모드에서 출석한 사람만 빠르게 선택할 수 있게 했다.
* 미선택 인원은 자동 결석 처리하지 않고 명시적인 버튼으로 결석 처리하도록 했다.

### Changed Files

* `components/attendance-overview.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `HISTORY.md`

### Reason

* 사람별 행을 반복하지 않고 전체 명단을 한눈에 보면서 상태별 인원을 빠르게 선택하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `git diff --check` - 통과

### TODO

* 실제 셀 인원 규모에서 명단 그리드 열 수와 카드 밀도 확인

---

## 2026-06-15 - 출결 명단 칩 고밀도 표시

### Summary

* 출결 명단의 큰 이름 카드를 작은 이름 칩으로 축소했다.
* 모바일 3열, 데스크톱 최대 6열로 한 화면에 더 많은 인원이 보이게 했다.
* 상태는 이름 옆 색상 점과 칩 배경으로 표시하도록 단순화했다.

### Changed Files

* `components/attendance-overview.tsx`
* `docs/09_DESIGN_SYSTEM.md`
* `HISTORY.md`

### Reason

* 출결 명단 카드가 불필요하게 큰 공간을 차지해 전체 인원을 한눈에 보기 어려운 문제를 개선하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `git diff --check` - 통과

### TODO

* 긴 이름의 말줄임 표시와 실제 모바일 터치 편의 확인

---

## 2026-06-15 - 출석 인원 중심 나눔 작성

### Summary

* 나눔 작성 단계에서 출석 인원의 개인 기록 카드만 기본 표시하도록 변경했다.
* 비출석 인원은 작은 기록 추가 목록으로 분리하고 필요할 때만 카드를 열 수 있게 했다.
* 기존 나눔 또는 기도제목이 있는 비출석 인원은 기록 보존을 위해 계속 표시한다.
* 나눔과 기도제목 일괄 입력의 이름 매칭 대상도 출석 인원으로 제한했다.

### Changed Files

* `components/report-form.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `HISTORY.md`

### Reason

* 결석한 사람의 빈 나눔·기도제목 입력 카드가 불필요한 스크롤과 작성 부담을 만드는 문제를 줄이기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `git diff --check` - 통과

### TODO

* 비출석 인원 기록 추가 후 다시 접는 동작 필요 여부 확인

---

## 2026-06-15 - 리포트 제출 후 대시보드 이동

### Summary

* `/reports/new`에서 확인 후 제출이 성공하면 셀리더 대시보드 `/dashboard`로 이동하도록 변경했다.
* 임시저장은 기존처럼 작성 화면에 머물며 초안을 다시 불러온다.
* 제출 실패 시 작성 화면에 머물며 오류를 표시한다.

### Changed Files

* `components/report-form.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `HISTORY.md`

### Reason

* 리포트 제출 완료 후 사용자가 대시보드에서 이번 주 리포트 상태를 바로 확인할 수 있도록 하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `git diff --check` - 통과

### TODO

* 브라우저에서 제출 성공 후 대시보드 상태 갱신 확인

---

## 2026-06-15 - Admin 및 셀리더 성도 정보 수정

### Summary

* 성도 상세 화면에 읽기·편집 전환과 성도 정보 수정 폼을 추가했다.
* Admin은 전체 성도의 기본 정보, 소속 셀, 상태를 수정할 수 있게 했다.
* 셀리더는 담당 셀 성도의 기본 정보만 수정할 수 있고 소속 셀과 상태 변경은 차단했다.
* 소속 셀 변경 시 셀 변경 이력을 남기고, 수정 시 개인정보 원문 없는 최소 감사 로그를 기록한다.
* 기존 성도 상세 화면의 깨진 한글 문구를 정상 문구로 정리했다.

### Changed Files

* `app/(protected)/members/[id]/page.tsx`
* `app/api/supabase/route.ts`
* `components/member-edit-form.tsx`
* `lib/api.ts`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `docs/07_PRIVACY_POLICY.md`
* `HISTORY.md`

### Reason

* Admin과 담당 셀리더가 성도 목록에서 상세 화면으로 이동해 최신 성도 정보를 직접 관리할 수 있도록 하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* 실제 Supabase 데이터로 Admin 소속 셀 변경과 셀리더 권한 차단 통합 확인

---

## 2026-06-15 - 성도 상세 요약 및 모바일 통화

### Summary

* 성도 상세 읽기 화면을 핵심 정보 요약 중심으로 재구성했다.
* 연락처, 직장·직업, 등록일, 최근 출석일, 신앙 상태만 기본 표시하도록 했다.
* 나머지 인적사항과 관리 메모는 `전체 정보 보기`에서 펼쳐 확인하도록 변경했다.
* 연락처 옆 통화 버튼을 `tel:` 링크로 연결해 모바일 전화 앱을 열 수 있게 했다.
* 상세 화면에 남아 있던 깨진 한글 문구를 정상 문구로 정리했다.

### Changed Files

* `app/(protected)/members/[id]/page.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `docs/07_PRIVACY_POLICY.md`
* `HISTORY.md`

### Reason

* 성도 상세 정보를 긴 목록으로 나열하지 않고 자주 필요한 정보만 빠르게 확인하며, 모바일에서 연락을 바로 시도할 수 있도록 하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 빌드 완료 후 재실행 통과
* `npm.cmd run test` - 38개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* 실제 모바일 기기에서 통화 앱 연결과 긴 이름·연락처 표시 확인

---

## 2026-06-15 - 리포트 상세 성도 이름 표시

### Summary

* 주차별 리포트 상세의 인원별 기록 제목에 UUID 대신 성도 표시 이름을 보여주도록 수정했다.
* `getReportDetail` 응답에 권한 검증된 성도 표시 이름을 결합했다.

### Changed Files

* `app/(protected)/reports/[id]/page.tsx`
* `app/api/supabase/route.ts`
* `lib/api.ts`
* `docs/03_SCREEN_FLOW.md`
* `docs/04_API_SPEC.md`
* `HISTORY.md`

### Reason

* 리포트 상세 화면에서 내부 UUID가 사용자에게 노출되는 문제를 해결하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `npm.cmd run build` - 타입 검사 포함 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* 기존 리포트와 신규 리포트 상세에서 성도 이름 표시 확인

---

## 2026-06-15 - UI/UX 개선 백로그 정리

### Summary

* 모바일 내비게이션과 로그아웃, 출결 상태 한글화, 사용자 문구, 아바타, 성도 목록, 대시보드, 접근성, 리포트 상세 밀도 개선을 우선순위별 TODO로 정리했다.
* Admin+셀리더 모드의 표시와 실제 서버 조회 범위가 일치하도록 별도 권한 검증 작업을 추가했다.
* 각 UI 개선을 한 항목씩 구현할 수 있도록 완료 기준과 검증 항목을 정의했다.

### Changed Files

* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 현재 UI 감사 결과와 문서 대비 누락 사항을 보존하고, 실사용 차단 문제부터 작은 단위로 안전하게 개선하기 위함.

### Checks

* `git diff --check` - 통과

### TODO

* `UI-001` 모바일 전체 메뉴, 사용자 정보, 로그아웃부터 구현

---

## 2026-06-15 - 모바일 전체 메뉴와 계정 접근 구현

### Summary

* 모바일 헤더에 역할별 전체 메뉴를 여는 버튼과 드로어를 추가했다.
* 모바일 전체 메뉴에서 사용자 이름·이메일·현재 모드, 전체 허용 메뉴, 모드 전환, 로그아웃에 접근할 수 있게 했다.
* 현재 메뉴에 `aria-current="page"`를 적용하고, `Escape`, 바깥 영역, 닫기 버튼, 메뉴 이동으로 드로어를 닫도록 구현했다.
* 드로어가 열린 동안 포커스를 내부에 유지하고 닫힌 뒤 기존 포커스로 돌아가도록 보강했다.

### Changed Files

* `components/app-shell.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 모바일 사용자가 로그아웃하거나 전체 Admin 메뉴에 접근할 수 없던 실사용 차단 문제를 해결하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 38개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-002` 출결 상태 한글화 및 공용 표시 규칙 구현

---

## 2026-06-15 - 출결 상태 한글화와 공용 표시 규칙 구현

### Summary

* 출결 상태별 한글 문구, 표시 순서, badge tone을 `lib/attendance.ts`에서 공용 관리하도록 구현했다.
* 공용 `AttendanceStatusBadge`를 추가하고 성도 상세, 리포트 작성, 리포트 상세에 적용했다.
* 성도 상세 최근 돌봄 기록에 노출되던 `present`, `absent` 등의 내부 enum을 제거했다.
* 모든 출결 상태의 한글 문구와 badge tone을 검증하는 단위 테스트를 추가했다.

### Changed Files

* `lib/attendance.ts`
* `lib/attendance.test.ts`
* `components/attendance-status-badge.tsx`
* `components/attendance-overview.tsx`
* `components/report-form.tsx`
* `app/(protected)/members/[id]/page.tsx`
* `app/(protected)/reports/[id]/page.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 화면별로 중복되던 출결 상태 표시 로직을 통일하고 사용자에게 내부 영문 enum이 노출되는 문제를 해결하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- lib/attendance.test.ts` - 5개 테스트 통과
* `npm.cmd run test` - 43개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-003` 리포트 상세 읽기 화면 간소화 구현

---

## 2026-06-15 - 리포트 상세 읽기 화면 간소화

### Summary

* 리포트 상세를 기본 읽기 모드와 명시적인 편집 모드로 분리했다.
* 읽기 모드에서 비활성 `select`, `textarea`를 제거하고 작성된 개인 기록만 간략한 요약 카드로 표시했다.
* 개인 기록이 없는 인원은 이름과 출결 상태만 표시해 모바일 세로 길이를 줄였다.
* 수정 가능 사용자는 `수정하기`로 편집 모드에 진입하며 저장 또는 취소 후 읽기 모드로 돌아가도록 구현했다.

### Changed Files

* `app/(protected)/reports/[id]/page.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 리포트를 조회할 때 큰 비활성 입력 필드와 빈 항목이 과도한 모바일 스크롤을 만드는 문제를 해결하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test` - 43개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-004` 사용자 화면 문구 정리 구현

---

## 2026-06-15 - 사용자 화면 문구 정리

### Summary

* 성도 검색, 새신자 검색·등록, 리포트 일괄 입력에서 사용자에게 보이던 `샘플` 문구를 제거했다.
* 대시보드, 리포트 목록, Admin 화면의 서버·DB 구현 중심 설명을 사용자가 확인하거나 수행할 내용 중심으로 변경했다.
* 새신자 방문 경로가 `샘플` 접두어 없이 정상 문구로 저장되도록 수정했다.
* 실제 운영 위치 안내가 필요한 백업 화면의 `Supabase Dashboard` 안내는 유지했다.

### Changed Files

* `app/(protected)/members/page.tsx`
* `app/(protected)/dashboard/page.tsx`
* `app/(protected)/reports/page.tsx`
* `app/(protected)/admin/dashboard/page.tsx`
* `app/(protected)/admin/newcomers/page.tsx`
* `app/(protected)/admin/absence/page.tsx`
* `app/(protected)/admin/cells/page.tsx`
* `app/(protected)/admin/backup/page.tsx`
* `app/(protected)/admin/settings/page.tsx`
* `app/(protected)/admin/users/page.tsx`
* `app/(protected)/admin/members/import/page.tsx`
* `components/newcomer-form.tsx`
* `components/report-form.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* mock 잔재와 구현 상세가 사용자 화면의 신뢰도와 이해도를 떨어뜨리는 문제를 해결하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- components/newcomer-form.test.ts` - 3개 테스트 통과
* `npm.cmd run test` - 43개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-005` 아바타 대체 문자 공용화 구현

---

## 2026-06-15 - 성도 아바타 대체 문자 공용화

### Summary

* 성도 표시 이름의 첫 글자를 반환하는 공용 이니셜 헬퍼를 추가했다.
* 목록과 상세 화면이 동일한 `MemberAvatar` 컴포넌트를 사용하도록 변경했다.
* 앞뒤 공백을 제거하고 이름이 비어 있으면 `?`를 표시하도록 안전한 fallback을 적용했다.
* 첫 글자, 공백, 빈 이름 동작을 검증하는 단위 테스트를 추가했다.

### Changed Files

* `lib/member-display.ts`
* `lib/member-display.test.ts`
* `components/member-avatar.tsx`
* `components/member-card.tsx`
* `app/(protected)/members/[id]/page.tsx`
* `docs/01_REQUIREMENTS.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 한국어 이름의 마지막 글자가 아바타로 표시되던 어색함을 해결하고 목록과 상세 화면의 대체 표시 규칙을 통일하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- lib/member-display.test.ts` - 3개 테스트 통과
* `npm.cmd run test` - 46개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-006` Admin+셀리더 모드의 실제 조회 범위 일치 구현

---

## 2026-06-17 - UI-006 상세·작성 화면 scope 보강

### Summary

* Admin+셀리더의 셀리더 모드 scope를 성도 상세, 성도 수정, 리포트 상세, 리포트 작성 초안, 리포트 저장까지 전달하도록 보강했다.
* 서버에서 `scope=leader`일 때는 Admin role이 있어도 Admin 전용 수정 우회 권한을 적용하지 않도록 했다.
* 셀리더 모드에서는 배정 셀 성도와 배정 셀 리포트만 조회·작성·수정할 수 있도록 상세/저장 경로를 맞췄다.
* data-scope helper에 leader scope와 Admin scope 판정 테스트를 추가했다.

### Changed Files

* `lib/data-scope.ts`
* `lib/data-scope.test.ts`
* `lib/api.ts`
* `app/api/supabase/route.ts`
* `app/(protected)/members/[id]/page.tsx`
* `app/(protected)/reports/[id]/page.tsx`
* `components/member-edit-form.tsx`
* `components/report-form.tsx`
* `docs/03_SCREEN_FLOW.md`
* `docs/05_PERMISSION_RULES.md`
* `HISTORY.md`

### Reason

* 기존 UI-006 구현이 목록 화면 중심이라 직접 상세 URL 접근, 리포트 작성, 저장·수정 흐름에서 현재 모드와 서버 권한 맥락이 다시 어긋날 수 있었기 때문.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- lib/data-scope.test.ts` - 4개 테스트 통과
* `npm.cmd run test` - 52개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-008` 성도 목록 검색, 필터, 정렬, 페이지네이션 구현

---

## 2026-06-17 - UI-008 성도 목록 검색·필터·페이지네이션

### Summary

* 성도 목록 화면에 이름/별칭 검색, 셀 필터, 상태 필터, 이름 정렬, 페이지네이션을 추가했다.
* 모바일은 카드형 목록을 유지하고, 데스크톱은 더 조밀한 테이블 목록으로 표시하도록 분리했다.
* `getMembers` 서버 응답에 페이지네이션 메타데이터를 추가하고, 목록 API가 연락처·주소 등 상세 개인정보를 반환하지 않도록 최소 컬럼 조회로 조정했다.
* 휴대폰 번호 검색은 성도 목록에서 제공하지 않는 것으로 개인정보 정책과 API 문서에 기록했다.

### Changed Files

* `app/(protected)/members/page.tsx`
* `app/api/supabase/route.ts`
* `lib/api.ts`
* `lib/api.test.ts`
* `docs/03_SCREEN_FLOW.md`
* `docs/04_API_SPEC.md`
* `docs/07_PRIVACY_POLICY.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 성도 수가 늘어날 때 전체 목록을 한 번에 렌더링하지 않고, Admin과 셀리더가 각자의 조회 범위 안에서 빠르게 성도를 찾도록 하기 위함.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- lib/api.test.ts` - 2개 테스트 통과
* `npm.cmd run test` - 53개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-009` 업무 중심 대시보드 보강

---

## 2026-06-18 - UI-009 업무 중심 대시보드 보강

### Summary

* 셀리더 대시보드를 이번 주 리포트 작성 상태, 미해결 특이사항, 장기결석 의심 인원 중심으로 재구성했다.
* 최근 리포트 항목을 `/reports/[id]` 상세로 이동 가능한 링크로 변경했다.
* 대시보드 계산 로직을 `lib/dashboard.ts`로 분리하고 이번 주 리포트 누락과 장기결석 의심 기준 테스트를 추가했다.
* 대시보드에는 기도제목, 나눔 요약, 특이사항 원문을 노출하지 않고 인원 수와 상세 이동만 제공하도록 문서화했다.

### Changed Files

* `app/(protected)/dashboard/page.tsx`
* `lib/dashboard.ts`
* `lib/dashboard.test.ts`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 기존 대시보드가 권한 설명과 단순 카운트 중심이라 셀리더가 바로 처리해야 할 업무를 파악하기 어려웠기 때문.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- lib/dashboard.test.ts` - 2개 테스트 통과
* `npm.cmd run test` - 55개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-010` 화면 맥락에 맞는 스켈레톤

---

## 2026-06-18 - UI-010 화면 맥락형 스켈레톤

### Summary

* 공용 `Skeleton`, `SkeletonPanel` primitive를 추가했다.
* 성도 목록, 셀리더 대시보드, Admin 대시보드, 리포트 목록, 리포트 상세에 화면 구조와 비슷한 스켈레톤을 적용했다.
* 스켈레톤은 장식 요소로 숨기고 `role="status"`와 스크린리더 문구로 로딩 상태를 알리도록 했다.
* 주요 카드·목록 화면은 구조형 스켈레톤을 우선 사용하도록 디자인 문서를 갱신했다.

### Changed Files

* `components/ui.tsx`
* `components/ui.test.tsx`
* `components/skeletons.tsx`
* `app/(protected)/dashboard/page.tsx`
* `app/(protected)/admin/dashboard/page.tsx`
* `app/(protected)/members/page.tsx`
* `app/(protected)/reports/page.tsx`
* `app/(protected)/reports/[id]/page.tsx`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 단순 문구형 로딩은 카드·목록 화면에서 레이아웃 이동이 크고 실제 화면 맥락을 파악하기 어렵기 때문.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- components/ui.test.tsx` - 2개 테스트 통과
* `npm.cmd run test` - 56개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* `UI-011` 카드 밀도와 정보 위계 정리

---

## 2026-06-18 - UI-011 카드 밀도와 정보 위계 정리

### Summary

* 공용 `Card`에 `summary`, `list`, `input`, `sensitive` 역할과 `compact`, `default`, `spacious` 밀도 옵션을 추가했다.
* 대시보드 지표는 `summary`, 목록형 카드와 반복 기록은 `list`/`compact`, 작성·수정 폼은 `input`, 기도제목·나눔·특이사항·개인정보 요약은 `sensitive`로 구분했다.
* 모바일 목록과 반복 기록 카드의 여백을 줄이고, 입력 카드는 터치 여백을 유지하도록 정리했다.
* 카드 역할과 밀도 기준을 디자인 문서에 기록했다.

### Changed Files

* `components/ui.tsx`
* `components/ui.test.tsx`
* `components/member-card.tsx`
* `components/attendance-overview.tsx`
* `components/member-content-bulk-input.tsx`
* `components/member-edit-form.tsx`
* `components/report-form.tsx`
* `components/skeletons.tsx`
* `app/(protected)/dashboard/page.tsx`
* `app/(protected)/admin/dashboard/page.tsx`
* `app/(protected)/members/[id]/page.tsx`
* `app/(protected)/reports/page.tsx`
* `app/(protected)/reports/[id]/page.tsx`
* `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`
* `HISTORY.md`

### Reason

* 대부분의 카드가 동일한 큰 흰색 박스로 보여 요약, 목록, 입력, 민감 정보의 시각적 역할이 구분되지 않았기 때문.

### Checks

* `npm.cmd run lint` - 통과
* `npm.cmd run typecheck` - 통과
* `npm.cmd run test -- components/ui.test.tsx` - 3개 테스트 통과
* `npm.cmd run test` - 57개 테스트 통과
* `npm.cmd run build` - 전체 22개 route 생성 완료
* `git diff --check` - 통과

### TODO

* 다음 UI 보강 항목 선정

---

## 2026-06-22 - 주차 기준 일요일~토요일 변경

### Summary

* 주차 계산 helper가 일요일부터 토요일까지의 범위를 반환하도록 변경했다.
* 리포트 작성, 대시보드 누락 리포트 판단, mock 리포트 데이터, 장기결석 테스트 기대값을 새 주차 기준에 맞췄다.
* API, 권한, DB 기본 설정 문서의 주차 기준과 리포트 수정 마감 기본값을 갱신했다.

### Changed Files

* `lib/date.ts`
* `lib/date.test.ts`
* `lib/dashboard.test.ts`
* `lib/absence.test.ts`
* `lib/mock-data.ts`
* `docs/02_DB_SCHEMA.md`
* `docs/04_API_SPEC.md`
* `docs/05_PERMISSION_RULES.md`
* `HISTORY.md`

### Reason

* 리포트 주차 표기가 일요일~토요일 기준으로 보여야 하며, 표시와 저장 기준이 서로 어긋나지 않도록 공용 주차 계산 기준을 맞추기 위함.

### Checks

* `npm.cmd run lint`
* `npm.cmd run typecheck`
* `npm.cmd run test`
* `git diff --check`

### TODO

* 없음

---

## 2026-11-09 - Supabase Keep Alive 환경변수 이름 통일

### Summary

* 워크플로의 환경변수, GitHub Secrets 참조, curl 변수명을 `.env.example`의 `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`에 맞췄다.
* GitHub Secrets 설정 방법과 로컬 env 파일이 Actions에 자동 전달되지 않는 점을 개발 계획에 기록했다.

### Changed Files

* `.github/workflows/supabase-keepalive.yml`
* `docs/08_DEVELOPMENT_PLAN.md`
* `HISTORY.md`

### Reason

* 프로젝트 환경변수 이름과 워크플로 설정의 불일치를 해소하기 위함. `.env.local`에는 레거시 변수만 있어 사용자 확인에 따라 `.env.example`을 기준으로 삼았다.

### Checks

* 워크플로 환경변수, Secrets 참조, curl 변수명과 `.env.example`의 일치 검사 통과.
* `git diff --check` 통과.
* `npm.cmd run lint`, `npm.cmd run typecheck` 통과.
* `npm.cmd run dev -- --hostname 127.0.0.1 --port 3100` 시작 확인. `/login`은 `.env.local`에 Supabase URL과 publishable key가 없어 HTTP 500 발생.

### TODO

* GitHub Actions Secrets에 `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` 값을 등록하거나 기존 등록 여부를 확인하고 워크플로를 실행한다. 원격 설정과 실제 Supabase 호출은 이번 작업에서 검증하지 않았다.
* 로컬 화면 확인에는 `.env.local`의 Supabase 환경변수 설정이 필요하다.

---

## 2026-12-07 - 운영 화면 개선 TODO 정리

### Summary

* 대시보드 문구, 성도 셀·상태 필터, 출석부 기호와 정렬, Admin 셀별 인원, 전체 메뉴 순서를 UI-012~UI-016 미완료 항목으로 정리했다.
* 새신자 QR·Google 스프레드시트 연동은 INT-001 확인 항목으로 분리했다. 앱 코드는 변경하지 않았다.

### Changed Files

* `TODOLIST.md`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `HISTORY.md`

### Reason

* 사용자 요청을 구현 전에 실행 가능한 체크리스트로 정리하고, 기존 완료 이력과 예정 요구사항을 구분하기 위함.

### Checks

* 요청 항목과 TODO 대조 및 `git diff --check` 통과.
* 문서만 변경하여 lint·typecheck·개발 서버 실행은 생략했다.

### TODO

* UI-012~UI-016 순차 구현. 셀 간 순서는 기존 `sort_order` 기준으로 가정했다.
* 전체 메뉴에서 성도 목록 위치, QR 대상 폼 및 시트 연동 방향·주기 확인.

---

## 2026-12-07 - UI-012 대시보드 장기결석 문구 변경

### Summary

* 대시보드 상단 요약 지표와 하단 목록 제목의 `장기결석 의심`을 `장기결석`으로 변경했다.
* TODO의 UI-012를 완료 처리하고 요구사항·화면 흐름·디자인 문서의 표시 문구와 진행 상태를 동기화했다.

### Changed Files

* `app/(protected)/dashboard/page.tsx`
* `TODOLIST.md`
* `docs/01_REQUIREMENTS.md`
* `docs/03_SCREEN_FLOW.md`
* `docs/09_DESIGN_SYSTEM.md`
* `HISTORY.md`

### Reason

* 운영 화면 개선 요청의 첫 항목에 따라 대시보드 장기결석 표현을 통일했다.

### Checks

* `npm.cmd run lint`, `npm.cmd run typecheck`, `git diff --check` 통과.
* `npm.cmd run dev -- --hostname 127.0.0.1 --port 3100` 준비 완료 확인 후 종료.
* 변경 diff로 두 표시 위치를 확인했다. 브라우저에서 로그인 후 모바일·데스크톱 렌더링은 확인하지 않았다.
* 문구만 변경하여 별도 테스트를 추가하지 않았다.

### TODO

* 다음 항목: UI-013 성도 목록 셀·상태 필터 정리.
* UI-014~UI-016 및 INT-001은 미완료 상태로 유지한다.

---

## 2026-12-07 - UI-013 성도 목록 셀·상태 필터 정리

### Summary

* 성도 목록 셀 필터를 표시 순서와 이름순으로 정렬하고 이름이 `미배정`인 셀을 마지막에 배치했다.
* 상태 필터·수정 폼을 `활동 → 장기결석 → 보관 → 타교` 순서로 통일하고 공용 배지에도 같은 상태명을 적용했다.
* 저장 enum과 셀 ID, API 요청 및 권한 범위는 유지했다. 미배정은 기존 API가 반환하는 해당 이름의 셀로 해석했으며 가상 셀을 추가하지 않았다.

### Changed Files

* `app/(protected)/members/page.tsx`, `components/member-edit-form.tsx`, `components/status-badge.tsx`
* `lib/member-display.ts`, `lib/cell-display.ts`, `lib/cell-display.test.ts`
* `docs/01_REQUIREMENTS.md`, `docs/02_DB_SCHEMA.md`, `docs/03_SCREEN_FLOW.md`, `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`, `HISTORY.md`

### Reason

* UI-013 요청을 반영하고 화면마다 다른 성도 상태명을 공용 표시값으로 정리하기 위함.

### Checks

* `npm.cmd run lint`, `npm.cmd run typecheck`, `git diff --check` 통과.
* `npm.cmd run test -- lib/cell-display.test.ts lib/member-display.test.ts lib/api.test.ts lib/data-scope.test.ts`: 4개 파일, 12개 테스트 통과.
* 정렬 테스트에서 미배정 마지막, 동일 순서·미지정 순서, 원본 배열 보존 및 전달된 셀 범위 유지를 확인했다.
* 개발 서버 `127.0.0.1:3100` 준비 완료 확인 후 종료. 로그인 후 브라우저 시각 검증은 수행하지 않았다.

### TODO

* 로그인 후 모바일·데스크톱에서 필터와 상태 표시 확인.
* 다음 항목: UI-014 출석부 기호 제거 및 셀 우선 정렬.
* UI-015~UI-016 및 INT-001은 미완료 상태로 유지한다.

---

## 2026-12-07 - UI-014 출석부 상태 표시 및 셀 우선 정렬

### Summary

* 출석 지정·개별 선택 버튼을 전체 상태명으로 바꾸고, 출석부 표·범례의 `!`, `?`를 `사`, `미`로 변경했다. 상태 지정의 선택 여부와 표의 전체 상태명에 접근성 정보를 제공했다.
* 셀 필터와 인원 그룹에 성도 목록과 같은 셀 순서를 적용했다. 셀 내부는 이름순이며 미배정은 마지막이다.
* 출석부 API 응답에 현재 셀 ID를 포함해 이름이 같은 셀도 ID로 구분한다. 소속이 없는 인원과 셀 메타데이터가 누락된 인원도 유지한다.

### Changed Files

* `app/(protected)/attendance/page.tsx`, `app/api/supabase/route.ts`, `lib/api.ts`
* `lib/attendance-sheet.ts`, `lib/attendance-sheet.test.ts`
* `docs/01_REQUIREMENTS.md`, `docs/02_DB_SCHEMA.md`, `docs/03_SCREEN_FLOW.md`, `docs/04_API_SPEC.md`, `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`, `HISTORY.md`

### Reason

* 출석부 표시를 간결하게 하고 성도 목록과 같은 셀 순서로 탐색하도록 UI-014 요청을 반영했다.

### Checks

* `npm.cmd run lint`, `npm.cmd run typecheck`, `git diff --check` 통과.
* `npm.cmd run test -- lib/attendance-sheet.test.ts lib/cell-display.test.ts lib/attendance.test.ts lib/api.test.ts lib/data-scope.test.ts`: 5개 파일, 19개 테스트 통과.
* 설정된 셀 순서, 미배정·소속 없음 마지막 배치, 동명 셀 구분, 셀 내부 이름순, 메타데이터 누락 시 인원 유지 및 출결 기록 보존 검증.
* 개발 서버 `127.0.0.1:3100` 준비 완료 확인 후 종료. 로그인 후 브라우저에서 화면과 출결 저장 동작은 검증하지 않았다.

### TODO

* 로그인 후 모바일·데스크톱에서 출석 지정·표 표시 및 저장 동작 확인.
* 다음 항목: UI-015 Admin 대시보드 셀별 인원 순서 통일.
* UI-016 및 INT-001은 미완료 상태로 유지한다.

---

## 2026-12-07 - UI-015 Admin 셀별 인원 순서 통일

### Summary

* Admin 대시보드 셀별 인원에 공용 셀 정렬 함수를 적용했다. 성도 목록·출석부와 같은 표시 순서·이름순이며 `미배정`은 마지막이다.
* 셀 ID별 인원 집계와 펼치기·접기 동작을 유지했다.

### Changed Files

* `app/(protected)/admin/dashboard/page.tsx`
* `docs/01_REQUIREMENTS.md`, `docs/03_SCREEN_FLOW.md`
* `TODOLIST.md`, `HISTORY.md`

### Reason

* UI-015 요청에 따라 관리 화면 간 셀 표시 순서를 일치시키기 위함.

### Checks

* `npm.cmd run lint`, `npm.cmd run typecheck`, `git diff --check` 통과.
* `npm.cmd run test -- lib/cell-display.test.ts`: 기존 정렬 테스트 3개 통과.
* 개발 서버 `127.0.0.1:3100` 준비 완료 확인 후 종료. 로그인 후 브라우저 시각 검증은 수행하지 않았다.

### TODO

* 로그인 후 모바일·데스크톱에서 셀 순서와 펼치기 동작 확인.
* 다음 항목: UI-016 전체 메뉴 순서 정리. 성도 목록 위치는 아직 미확정이다.
* INT-001 새신자 QR·스프레드시트 연동 방식 확인.

---

## 2026-12-07 - UI-016 전체 메뉴 순서 정리

### Summary

* 전체 메뉴를 대시보드·리포트·출석부·성도 목록·셀 관리·새신자 관리·장기결석자·헌금 정리·Admin 현황 순으로 재배치했다. 성도 목록 위치는 사용자가 출석부 다음으로 확정했다.
* 성도 CSV 등록·사용자 관리·설정·백업은 뒤에서 기존 상대 순서를 유지한다. 데스크톱과 모바일 전체 메뉴에 같은 배열을 사용한다.
* 모바일 하단은 공통 4개 메뉴를 같은 순서로 표시하고 Admin의 다섯 번째 탭은 셀 관리로 변경했다. 나머지 메뉴는 전체 메뉴에서 접근한다.

### Changed Files

* `components/app-shell.tsx`
* `docs/01_REQUIREMENTS.md`, `docs/03_SCREEN_FLOW.md`, `docs/09_DESIGN_SYSTEM.md`
* `TODOLIST.md`, `HISTORY.md`

### Reason

* UI-016 요청의 업무 순서를 모든 메뉴에 적용하고 성도 목록 위치에 대한 사용자 결정을 반영하기 위함.

### Checks

* `npm.cmd run lint`, `npm.cmd run typecheck`, `git diff --check` 통과.
* `npm.cmd run test -- lib/permissions.test.ts`: 기존 권한 테스트 6개 통과.
* 변경 diff에서 메뉴 경로의 누락·중복 없이 순서만 바뀌었고 기존 Admin 표시 조건과 현재 메뉴 표시 로직을 유지함을 확인했다.
* 개발 서버 `127.0.0.1:3100` 준비 완료 확인 후 종료. 로그인 후 브라우저 메뉴 동작과 시각 검증은 수행하지 않았다.

### TODO

* 로그인 후 모바일·데스크톱의 메뉴 순서·전체 메뉴 이동 확인.
* INT-001 새신자 QR 대상 폼·스프레드시트 사용 여부와 연동 방향·주기 확인.

---

## 2026-12-07 - 새신자 QR·스프레드시트 연동 검토 보류

* 요약·이유: 사용자 요청으로 INT-001을 보류하고 재개 요청 전까지 검토·구현을 진행하지 않도록 기록했다.
* 변경 파일: `TODOLIST.md`, `docs/01_REQUIREMENTS.md`, `docs/03_SCREEN_FLOW.md`, `HISTORY.md`.
* 확인: `git diff --check` 통과. 문서 상태만 변경하여 앱 검사는 생략했다.
* 남은 TODO: 기존 UI의 브라우저 확인. INT-001은 사용자 재개 요청 대기.

---

---

## 2026-12-08 - 화면 장식 정리

* 변경 화면은 대시보드, 출석부, 성도, 리포트 및 공통 UI를 사용하는 관리·입력 화면이다. 기존 흰색, 본문색, slate 회색, 파랑을 사용하고 카드 그림자, 옆 색 띠, 장식용 이모지와 로딩 애니메이션을 걷어냈다.
* 주요 변경 파일은 `components/ui.tsx`, `components/skeletons.tsx`, `components/attendance-overview.tsx`, `app/(protected)/attendance/page.tsx`, `app/(protected)/members/[id]/page.tsx`, `app/(protected)/reports/[id]/page.tsx`다. 내부 카드형 묶음은 행과 구분선으로 정리했으며 `docs/09_DESIGN_SYSTEM.md`에 같은 기준을 반영했다.
* 진단 기준과 맞추기 위해 원격 `master`의 `8c7f496`을 로컬에 병합했다.
* 개발 서버에서 로그인 화면 응답을 확인했다. Chrome 390px과 1440px에서 가상 데이터로 진단 대상 다섯 화면의 문구·조작 요소를 변경 전과 비교하고 각 화면의 주요 조작을 확인했다. 린트, 타입 검사, 테스트, `git diff --check`를 실행했다.
* 남은 TODO 없음.

---

## 2026-12-08 - 화면 간격 8·16·32px 적용

* 관련 요소는 8px, 카드 안쪽과 같은 섹션의 항목은 16px, 독립된 섹션과 페이지 제목 위는 32px로 맞췄다. 페이지 제목 영역 아래 간격은 16px이다.
* Admin 대시보드, 리포트 상세, 출석부, 성도 목록·상세와 공통 레이아웃·UI를 정리했다. 편집 폼 및 로딩 화면에도 같은 간격을 적용했다. 기준은 `docs/09_DESIGN_SYSTEM.md`에 기록했다.
* 가상 데이터로 다섯 화면을 Chrome 320·390·1440px에서 확인했다. 기존 글꼴, 글자색, 문구와 주요 조작을 비교했다. 린트, 타입 검사, 테스트 70개, `git diff --check` 통과.
* 남은 TODO 없음.

---

## 2026-12-08 - Pretendard와 한글 줄바꿈 적용

* `DESIGN.md`의 글꼴 기준에 맞춰 npm의 Pretendard 가변 글꼴과 역할별 크기·굵기를 적용하고, 한글 본문이 낱말 중간에서 끊기지 않게 했다.
* 변경 파일은 `package.json`, `package-lock.json`, `app/globals.css`와 화면·공통 컴포넌트의 글자 스타일이다.
* 개발 서버에서 WOFF2 응답을 확인했다. Chrome 320·390·1440px의 가상 데이터 화면 다섯 개에서 글꼴 로드, 제목 크기, 낱말 줄바꿈과 화면 가로 넘침 여부를 확인했다. 린트, 타입 검사, 테스트 70개, `git diff --check` 통과.

---

## 2026-12-08 - 디자인 색상 토큰 적용

* `DESIGN.md`의 여섯 색을 `app/globals.css`의 `@theme`에 선언했다. 화면과 공통 컴포넌트의 배경, 글자, 테두리, 상태 배지, 포커스와 출석부의 인라인 색을 토큰으로 바꿨다.
* 토큰의 쓰임은 `docs/09_DESIGN_SYSTEM.md`에 반영했다. 화면 소스에서 토큰 선언 외의 색 값과 기본 팔레트 클래스가 남지 않았음을 확인했다.
* 개발 서버 CSS에 여섯 토큰이 생성되는 것을 확인했다. Chrome 320·390·1440px에서 가상 데이터 화면 다섯 개의 배치, 간격, 문구와 주요 동작을 변경 전과 비교했다. 린트, 타입 검사, 테스트 70개와 `git diff --check` 통과.
* 남은 TODO 없음.

---

## 2026-12-08 - 선택 상태와 보조 버튼의 파랑 강조

* 현재 메뉴, 출결 입력의 선택 상태, 리포트 작성 단계, 강조 배지와 보조 버튼의 마우스 오버에 기존 강조 파랑을 옅게 적용했다. 선택한 곳과 주요 작업을 밝은 화면에서 쉽게 찾도록 했다.
* 공통 UI·메뉴·출결·리포트 스타일을 수정하고 `docs/09_DESIGN_SYSTEM.md`에 파랑의 쓰임을 기록했다.
* Chrome 320·390·1440px에서 가상 데이터로 진단 화면 다섯 개의 배치, 간격, 문구와 주요 동작을 비교했다. 리포트 작성 단계 전환, 출결 선택, 보조 버튼 색과 키보드 포커스를 확인했다. 린트, 타입 검사, 테스트 70개와 `git diff --check` 통과.
* 남은 TODO 없음.

---

## 2026-12-08 - 화면 진단을 반영한 대시보드와 모바일 조회 개선

* `shots/diagnosis.md`의 반복된 카드와 버튼, 작은 화면에서 주요 정보를 찾기 어려웠던 문제를 수정했다.
* Admin 대시보드에서 네 지표를 하나로 묶고 전체 인원을 먼저 보여준다. 세 링크에 각각 목적지를 표시한다.
* 성도 목록은 모바일에서 검색과 필터 버튼을 한 줄에 표시한다. 상세는 기본 정보를 압축하고 주차별 돌봄 내용을 펼쳐 읽게 했다.
* 리포트 상세는 인원별 기록을 한 목록으로 묶고, 수정 시각을 한국 시간의 분 단위로 표시한다. 출석부는 이름과 출석률을 고정하고, 모바일 화면 안에서 주차별 출결을 선택하게 했다.
* 대상 화면과 `components/member-card.tsx`, `components/skeletons.tsx`, `lib/date.ts`와 날짜 테스트를 수정했다. 화면 동작과 표시 기준은 `docs/03_SCREEN_FLOW.md`, `docs/09_DESIGN_SYSTEM.md`에 반영했다.
* 린트, 타입 검사, 테스트 71개와 개발 서버의 로그인 화면 응답을 확인했다.
* Chrome 320·360·390·1440px에서 가상 데이터로 다섯 화면과 주요 조작을 확인했다. 390px에서 셀별 인원은 화면 위에서 490px, 첫 성도 행은 243px, 최근 돌봄 기록 제목은 540px에 표시됐다. 320×568px에서는 최근 돌봄 기록에 짧은 스크롤이 필요하다.

## 2026-12-13 말씀 뽑기 통합

- 원본 화면, 배경화면 생성 코드와 이미지를 `public/pocha`에 복사하고 연도별 공개 주소, 관리자 화면, API 및 Supabase 마이그레이션을 추가했다.
- 기존 관리자 권한을 사용하고 연도별 이름과 말씀 중복 배정을 데이터베이스에서 방지한다. 관련 요구사항, 화면, API, 스키마, 권한 및 개인정보 문서를 갱신했다.
- 검증: lint, typecheck, build, 기존 테스트 71개 통과. 개발 서버의 `/pocha/2027`은 HTTP 200으로 응답했다. 로컬 Docker가 실행되지 않아 데이터베이스 동시 배정과 관리자 등록은 검증하지 못했다. 운영 DB 마이그레이션 적용, 말씀 등록, 실제 기기 배경화면 저장 검증이 남았다.

## 2026-12-13 말씀 뽑기 공개 주소 변경

- 참여자 주소를 `/pick/연도`로 변경하고 관리자 안내와 화면 흐름 문서를 갱신했다. 기존 말씀과 배정 데이터에는 변경이 없다.
- 검증: 타입 검사 통과, 로컬 `/pick/2027` HTTP 200 확인. 실제 서비스 배포 후 주소 확인이 필요하다.

## 2026-12-13 말씀 뽑기 안내 문구 수정

- 참여자 화면에서 동명이인 소속 입력과 운영자 기록 안내 문구를 삭제했다. 기존 이름별 배정 동작은 유지한다.
- 확인: 요청한 문구가 화면 HTML에서 제거되었는지 확인했다. 남은 작업 없음.

## 2026-12-13 말씀 뽑기 로딩 그림 수정

- 기기별 글꼴에 따라 다르게 보이는 로딩 십자가를 SVG로 바꿔 모바일과 데스크톱의 모양을 통일했다. 기존 움직임과 동작은 유지한다.
- 확인: SVG 구성과 스타일을 점검했다. 실제 기기 확인은 남아 있다.

## 2026-12-13 말씀 뽑기 화면 높이 조정

- 시작 화면의 머리 그림, 간격, 식탁 높이를 화면 높이에 맞춰 조정해 휴대폰과 PC에서 불필요한 스크롤을 줄였다. 긴 말씀은 내용이 잘리지 않도록 스크롤을 허용한다.
- 검증: Chromium에서 320×568, 375×667, 390×844, 1366×768, 1440×900 시작 화면에 스크롤이 없는지 확인했다. 짧은 결과와 긴 결과 및 배경화면 저장 대화상자를 확인했다. 실제 기기 확인이 남아 있다.

## 2026-12-13 출결 입력 색상 구분

- 셀리더 출결 입력 명단의 성도 버튼에 출석 초록, 결석 빨강, 사유 결석 노랑, 미확인 회색을 적용했다. 색상과 함께 기존 상태 글자와 접근성 설명을 유지했다. 디자인 시스템 예외를 기록했다.
- 검증: 타입 검사, 린트, 출결 단위 테스트 6개 통과. 실제 모바일 확인은 남아 있다.

## 2026-12-13 출결 이름표 간소화

- 이름표의 상태 약자를 제거하고 배경색으로 구분한다. 상태 선택 버튼에도 같은 색을 적용하고 선택 테두리를 표시한다. 화면 낭독기용 상태 설명은 유지한다. 디자인 시스템을 갱신했다.
- 검증: 타입 검사, 린트, 출결 명단 렌더링 테스트 통과. 실제 모바일 확인이 남아 있다.

## 2026-12-13 말씀 엑셀 열 순서 변경

- 엑셀 첫 시트의 A열을 인덱스, B열을 말씀 장절, C열을 말씀 본문으로 읽도록 변경했다. 인덱스는 저장하지 않으며 기존 말씀과 배정은 유지한다. 관리자 안내와 API 문서를 갱신했다.
- 검증: 엑셀 열 순서·중복·오류 처리 테스트 3개, 타입 검사, 린트 통과. 실제 관리자 업로드 확인은 남아 있다.

## 2026-12-13 말씀 등록 및 배정 목록 표시

- 관리자가 연도별 등록 말씀의 본문과 배정 여부, 배정된 이름과 시간을 확인하고 배정 상태별로 필터할 수 있게 했다. 조회는 여러 페이지를 가져와 누락을 방지한다. 화면 흐름과 API 문서를 갱신했다.
- 검증: 타입 검사, 린트, 관리자 권한 및 1000개 초과 조회 테스트 2개, 엑셀 테스트 3개 통과. 실제 운영 관리자 화면 확인은 남아 있다. 엑셀 인덱스는 저장하지 않아 목록 순서는 엑셀 순서가 아니다.

## 2026-12-13 말씀 다시 뽑기

- 참여자가 다시 뽑기를 선택하면 미배정 말씀으로 배정을 교체하고 기존 말씀을 다시 사용 가능하게 했다. 동일 요청 재시도는 요청 ID로 중복 처리하지 않는다. 관련 요구사항, 스키마, 화면, API, 개인정보 문서를 갱신했다.
- 운영 DB에 새 마이그레이션 적용이 필요하다. 이름만으로 참여하므로 이름을 아는 다른 사람도 배정을 변경할 수 있다.
- 검증: 타입 검사, 린트, 다시 뽑기 API 테스트 3개와 관리자 조회 테스트 2개 통과. 가짜 API 응답으로 모바일 브라우저의 다시 뽑기를 확인했다. 실제 DB 동시 요청 검증은 남아 있다.

## 2026-12-13 말씀과 성도 연결

- 이름이 정확히 일치하는 성도가 한 명이면 배정을 자동 연결하고, 동명이인은 관리자가 셀과 생년월일을 확인해 연결하도록 했다. 성도 상세에 한국 시간 기준 올해 말씀을 표시한다. 관련 스키마, 화면, API, 권한 및 개인정보 문서를 갱신했다.
- 새 DB 마이그레이션 두 개를 순서대로 적용해야 한다. 이름만으로 참여하므로 본인 확인이 되지 않으며 동명이인은 공개 참여 이름도 같으면 기존 한 건을 공유한다. 실제 DB 검증이 남았다.
- 검증: 타입 검사, 린트 및 말씀 API 테스트 6개 통과. DB 마이그레이션, 동명이인 선택과 성도 화면은 실제 DB에서 아직 검증하지 못했다.

## 2026-12-13 성도별 연도별 말씀 이력

- 성도 상세에서 연결된 모든 연도의 말씀을 최신 연도부터 표시하도록 변경했다. 2027년 이후의 말씀을 계속 볼 수 있도록 화면과 API 문서를 갱신했다.
- 검증: 타입 검사와 린트 통과, 말씀 API 테스트 6개 통과. 실제 DB와 관리자 연결 검증이 남아 있다.

## 2026-12-13 말씀 관리 목록 간소화

- 관리자 말씀 목록에 장절과 배정된 이름 또는 미배정 상태만 간결하게 표시한다. 성도 연결이 필요한 배정의 선택 기능은 유지한다. 화면 흐름 문서를 갱신했다.
- 검증: 타입 검사와 린트 통과. 실제 관리자 화면 확인은 남아 있다.

## 2026-12-13 출석부 출석 표시 개선

- 출석부의 출석 체크와 범례에 파란 원 테두리를 적용했다. 관리자와 셀리더 표시에 동일하게 적용하고 접근성 상태 설명을 유지했다. 화면 흐름과 디자인 문서를 갱신했다.
- 검증: 타입 검사와 린트, 출석부 테스트 4개 통과. 실제 기기 확인은 남아 있다.

## 2026-12-13 제출 완료 표시 개선

- 리포트의 제출 완료 배지를 옅은 파란 배경과 파란 글자로 표시한다. 대시보드와 리포트 목록·상세에서 공통 적용되며 디자인 문서를 갱신했다.
- 검증: 제출 완료 배지 테스트, 타입 검사와 린트 통과.

## 2026-12-13 말씀 배정 표 표시

- 관리자 말씀 목록을 장절, 배정, 성도 연결 열이 있는 표로 바꾸고 배정된 행에 옅은 파란색을 적용했다. 동명이인 선택과 기존 필터를 유지하고 화면 흐름 문서를 갱신했다.
- 검증: 타입 검사와 린트 통과. 실제 모바일 화면 확인이 남아 있다.

## 2026-12-13 말씀 관리 화면 디자인 조정

- 말씀 관리 화면에 따뜻한 보조 배경과 부드러운 간격, 행 구분 중심 표를 적용했다. 정의되지 않은 색상 클래스 대신 공통 색상 토큰을 사용해 배정 행이 파랗게 표시되도록 수정했다. 디자인 계획과 시스템, 화면 흐름을 갱신했다.
- 검증: 타입 검사, 린트, 프로덕션 빌드 통과. 빌드 CSS에 따뜻한 배경과 파란 배정 행 클래스가 생성된 것을 확인했다. 실제 관리자 계정 화면과 모바일 기기 확인은 남아 있다.

## 2026-12-13 공통 화면 디자인 조정

- 공통 배경, 카드, 버튼, 제목과 내비게이션에 따뜻한 중립색과 부드러운 경계를 적용했다. 출결 입력에 정의되지 않은 색상 대신 실제 생성되는 상태 색상 토큰을 적용했다. 디자인 계획과 시스템을 갱신했다.
- 검증: 타입 검사, 린트, 테스트 82개, 프로덕션 빌드 통과. 출결 상태 색상 CSS 생성 확인. 실제 기기와 로그인 후 화면 확인이 남아 있다.

## 2026-12-13 말씀 배정 취소

- 참여자 다시 뽑기 기능을 제거하고 관리자 말씀 배정 표에서 확인 후 취소하도록 변경했다. 취소 시 배정과 성도 연결이 삭제되고 해당 말씀은 다시 추첨 대상이 된다. 공개·관리자 API, 화면 및 관련 요구사항·DB·흐름·권한·개인정보 문서를 갱신했다.
- DB 마이그레이션 `202612130004_pocha_cancel.sql`은 연도별 잠금을 사용한 취소 함수와 이전 다시 뽑기 함수 권한 회수를 적용한다.
- 검증: 린트, 타입 검사, 전체 테스트 85개 통과. 실제 DB에 새 마이그레이션 적용 및 관리자 계정에서 실동작 확인이 남아 있다.

## 2026-12-13 말씀 길이에 따른 글자 크기

- 공개 말씀 카드의 글자 크기를 본문 길이에 맞게 조정하고, 저장 배경화면에서 짧은 말씀을 더 크게 표시하도록 최대 글자 크기를 늘렸다. 긴 본문의 여러 장 저장과 서명을 유지했다. 디자인 문서를 갱신했다.
- 검증: 린트, 타입 검사, 전체 테스트 87개 통과. 다양한 길이의 배경화면 배치와 긴 본문의 누락 없는 분할을 테스트했다. 실제 스마트폰 저장 및 화면 확인은 남아 있다.

## 2026-12-13 등록 말씀 수정

- 관리자 말씀 목록에서 장절과 본문을 수정할 수 있도록 화면과 관리자 전용 API를 추가했다. 말씀 ID를 유지하여 기존 배정과 성도 연결을 보존하고, 같은 연도의 중복 본문은 거부한다. 요구사항, 스키마, 화면 흐름, API 및 권한 문서를 갱신했다.
- 검증: 린트, 타입 검사, 전체 테스트 91개 통과. 관리자 권한, 입력 검증, 연도별 수정 및 중복 처리를 테스트했다. 실제 관리자 화면 확인은 남아 있다.

## 2026-12-13 말씀 수정 버튼 간소화

- 말씀 목록의 별도 수정 버튼 대신 장절과 작은 연필 표시를 눌러 수정하도록 바꿔 표의 공간을 줄였다. 터치 영역과 접근성 설명은 유지했다.
- 검증: 린트, 타입 검사 통과. 실제 모바일 화면 확인은 남아 있다.

## 2026-12-13 말씀 배정 순서 조정

- 말씀 전체 목록에서 배정된 항목을 미배정 항목보다 먼저 표시하고 화면 흐름 문서를 갱신했다. 같은 상태 안에서는 기존 순서를 유지한다.
- 검증: 린트, 타입 검사 통과. 실제 관리자 화면 확인은 남아 있다.

## 2026-12-21 말씀 출력용 PNG

- 요청에 따라 `/pick/2027` 결과에 기존 이미지 저장과 별도의 출력용 PNG 버튼을 추가했다. 사용자가 제공한 배경 비율을 유지한 2,215 × 3,600px 이미지에 Pretendard 고딕체로 본문과 장절을 넣는다. 긴 본문은 최소 글자 크기까지 조절한 뒤 여러 장으로 나누며, 원문과 명시적 줄바꿈을 보존한다.
- 변경 파일: `public/pocha/app.js`, `index.html`, 신규 `print.js`·`print.test.js`, `assets/print-2027.png`, `fonts/PretendardVariable.woff2`·`OFL.txt`. 요구사항·화면 흐름·디자인 시스템 문서와 `TODOLIST.md`를 동기화했다. 이미지 생성은 브라우저 안에서 처리하고 이름은 넣지 않는다.
- 검증: 린트·타입 검사·전체 테스트 95개·`git diff --check` 통과, `npm run dev` 실행 확인. 로컬 Chrome에서 가짜 데이터로 모바일 390px·데스크톱 화면, 실제 PNG 다운로드와 크기, 실제 고딕체 로딩, 긴 본문 3장 분할 및 누락·영역 넘침 없음, 글꼴·배경 로딩 실패 후 재시도, 2028년 출력 버튼 숨김을 확인했다. 기존 배경화면은 1,800 × 2,700px 저장을 유지한다. 예시 PNG와 화면 캡처는 Git 제외 경로 `.omx/print-qa/artifacts/`에 저장했다.
- 남은 TODO: 실제 인쇄물의 크기·선명도 및 실제 스마트폰 공유 동작 확인. 배경에 2027년이 포함되어 있으므로 다른 연도 출력은 새 배경이 준비되면 추가한다. 새신자 QR·시트 연동 검토는 계속 보류한다.

## 2026-12-22 말씀 줄바꿈 제안과 관리자 카드 미리보기

- 말씀 본문 수정에 문장 부호·일부 연결 표현 기반의 의미 단위 줄바꿈 제안과 즉시 되돌리기를 추가했다. 기존 글자와 수동 줄바꿈을 보존하며 관리자가 직접 조정한 뒤 저장한다. 출력용 PNG는 가능한 한 지정한 구절을 한 줄로 유지하도록 글자 크기를 우선 조절한다.
- 관리자 수정 화면에 출력용·저장용 카드 미리보기를 추가했다. 입력 대기 400ms 후 실제 PNG 생성 코드로 갱신하고, 여러 장 표시·크게 보기·실패 후 재시도를 지원한다. 늦게 완료된 이전 작업은 무시하며 교체·빈 입력·취소 시 임시 이미지 URL을 정리한다. 미리보기와 자동 구분은 DB를 변경하지 않는다.
- 변경 파일: 관리자 말씀 페이지, 신규 `components/pocha-verse-body-editor.tsx`·`pocha-verse-preview.tsx`, `lib/verse-line-breaks.ts`·테스트, `public/pocha/print.js`·테스트, PNG 생성 함수의 TypeScript 선언 파일. 요구사항·화면 흐름·디자인 시스템과 `TODOLIST.md`를 갱신했다.
- 검증: 린트·타입 검사·전체 테스트 103개·`git diff --check` 통과. `npm run dev`에서 관리자 페이지 컴파일과 비로그인 리다이렉트 확인. 로컬 Chrome에서 실제 관리자 컴포넌트와 가짜 API 데이터로 PC 1280px·모바일 390px 배치, Enter·장절 수정, 자동 구분·되돌리기, 출력 PNG와 미리보기 바이트 일치, 이전 비동기 결과 무시, 빈 입력·오류 재시도, 3장 표시, 취소 시 저장 없음, 명시적 저장 1회·줄바꿈 유지, 닫은 뒤 임시 URL 0개, 다른 연도 출력용 비활성화를 확인했다. 캡처는 Git 제외 경로 `.omx/print-qa/artifacts/admin-preview-desktop.png`와 `admin-preview-mobile.png`에 보관했다.
- 남은 TODO: 실제 관리자 계정·DB에서 저장 결과 확인, 실제 등록 말씀의 제안과 인쇄물 확인. 로컬 Supabase 로그인 설정이 없어 UI 검증은 가짜 데이터로 진행했다. 자동 구분은 의미 해석을 보장하지 않으므로 관리자가 검토한다. 새신자 QR·시트 연동 검토는 계속 보류한다.

## 2026-12-22 등록 말씀 삭제

- 관리자 말씀 수정 화면에서 미배정 말씀을 확인 후 삭제하도록 했다. 배정된 말씀은 먼저 배정을 취소해야 하며, 서버에서도 기존 외래 키로 삭제를 방지한다. 관리자 API와 요구사항·스키마·화면 흐름·API·권한 문서를 갱신했다.
- 검증: 린트, 타입 검사, 전체 테스트 108개 통과. 권한, 연도·ID 검증, 배정된 말씀의 삭제 거부와 없는 말씀 처리를 테스트했다. 개발 서버는 환경의 포트 바인딩 제한(EPERM)으로 시작하지 못해 실제 화면과 DB 확인은 남아 있다. 추가 마이그레이션은 필요 없다.

## 2026-12-22 말씀 줄바꿈 표시

- 관리자 말씀 목록의 장절 옆에 본문에 저장된 줄바꿈 여부를 표시하고, 편집 안내와 화면 흐름 문서를 갱신했다. 참여자에게 보이는 본문과 이미지에는 표시를 추가하지 않는다.
- 검증: 린트, 타입 검사, `git diff --check` 통과. 실제 관리자 화면 확인은 남아 있다.

## 2026-12-22 말씀 이미지 저장 용도 표시

- 참여 화면의 저장 버튼과 미리보기 창에 폰 배경화면용과 출력용을 명확히 표시하고, 저장 파일명에도 용도를 구분했다. 화면 흐름 문서를 갱신했다.
- 검증: 린트, 타입 검사, 배경화면·출력 이미지 테스트 8개, `git diff --check` 통과. 실제 모바일 기기 확인은 남아 있다.
