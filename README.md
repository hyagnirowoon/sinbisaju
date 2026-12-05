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

PRD v2의 엔진 v0.2(4객실 흐름)와 사이트 초안은 아직 이 저장소에 없다(찾는 중).

## 명령
```bash
npm install
npm test                                   # 기본 검증
SAJU_CASES=/비공개/cases.json npm run regress   # 회귀 검증 (고객 데이터, 저장소 밖에서만)
python3 engine/myeongsik.py 戊午 乙卯 癸未 庚申
```

## 지킬 것
- 고객 생년월일·출생시각·명식·이름·연락처는 커밋하지 않는다. 시험에는 가상 데이터만.
- 비밀값(API 키)은 파일에 쓰지 않는다.
