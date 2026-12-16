# 신비사주 (SINBISAJU)

일반 고객용 사주 리포트 웹 서비스(sinbisaju.com)와, 상담용 신비사주향앱(`hyagnirowoon/1004`)이 함께 쓰는 **공통 명식 엔진**.

- 제품 정본: 신비사주 PRD v2 (2026-12-05) https://claude.ai/artifact/5aXm6nQsrKcivadkNqVGeR
- 원칙: 계산은 코드, 판정은 규칙표, AI는 문장만.

## 지금 들어 있는 것 (2026-12-06 드라이브 `사주ai 자동화/사주파일럿/05_엔진코드`에서 이관)
| 파일 | 내용 |
|---|---|
| `engine/engine.js` | 명식 엔진 v0.1 (manseryeok 2.0, 진태양시·과거 서머타임, 자시는 다음 날) |
| `engine/test.js` | 기본 검증 (라이브러리 공개 예시값, 가상 날짜) |
| `engine/regress.js` | 실제 상담 명식 회귀 검증. 데이터는 저장소 밖(`SAJU_CASES`) |
| `engine/myeongsik.py` | 명식 기초분석 도구 v1.0 (십신·십이운성·신살·합충 등) |
| `engine/strength_v1.py` | 일간 강약 규칙 v1 |

## 2026-12-17 합침 (v0.2 흐름 + 사이트 초안)
12/13에 옮긴 `import/2026-12-13-project1/sajupilot-app/`에서 아래를 정본 쪽으로 가져왔다. 옛 `lib/chart.js`는 `engine/engine.js`와 글자 하나 다르지 않아 정본 엔진을 그대로 쓴다. `import/`는 원본 보존용으로 남겨 둔다.

| 파일 | 내용 |
|---|---|
| `engine/lib/rules.js` | 판정 규칙표 (강약 v1 JS 이식본, 오방 돛, 용신은 '미확정') |
| `engine/lib/rooms.js` | 4객실 장 구성·말투 |
| `engine/lib/writer.js` | AI 문장 (키 결재·연결 전, `--dry`만 시험) |
| `engine/lib/qa.js` | 품질 심사 (금지어, 독음 누락, 장 수·분량) |
| `engine/lib/pdf.js` | 리포트 HTML/PDF (PDF는 playwright 필요) |
| `engine/run.js` | 계산 → 판정 → 문장 → 심사 → 출력 |
| `engine/browser/free-ticket-entry.js` | 무료 승선권 브라우저 묶음의 입구 |
| `engine/test-v02.js` | v0.2 흐름 검증 (가상 데이터만) |
| `site/` | 신비사주 사이트 초안 (비공개 미리보기, 결제 꺼짐). `site/assets/free-ticket.js`는 `npm run build:free`로 정본 엔진에서 다시 만든다 |

## 명령
```bash
npm install
npm test                                   # 기본 검증 + v0.2 흐름 검증
npm run build:free                         # 무료 승선권 묶음 다시 만들기 (엔진 바꾼 뒤 꼭)
npm run dry                                # 4객실 흐름 시험 (AI·PDF 없이, 출력은 out/)
SAJU_CASES=/비공개/cases.json npm run regress   # 회귀 검증 (고객 데이터, 저장소 밖에서만)
python3 engine/myeongsik.py 戊午 乙卯 癸未 庚申
```

## 지킬 것
- 고객 생년월일·출생시각·명식·이름·연락처는 커밋하지 않는다. 시험에는 가상 데이터만.
- 비밀값(API 키)은 파일에 쓰지 않는다.
