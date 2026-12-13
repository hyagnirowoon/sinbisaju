# 사주파일럿 리포트 자동 생성 (v0.2, 2026-11-29)

흐름: 계산(lib/chart.js, manseryeok 2.0) → 규칙표 판정(lib/rules.js, 강약 v1) → AI 문장(lib/writer.js, Claude) → 품질 심사(lib/qa.js) → PDF(lib/pdf.js)

## 실행
    npm install
    node run.js captain samples/virtual_1.json --dry   # API 없이 흐름만 시험
    node run.js wind samples/virtual_1.json            # 실제 생성 (ANTHROPIC_API_KEY 필요)
객실: captain(구름도사·평생) · observatory(별지기할매·2027) · engine(금빛도령·일과 돈) · wind(연풍선녀·궁합)

## 지킨 규칙
- AI는 판정을 바꾸지 않는다. 이름·이메일은 AI에 보내지 않고 {{이름}}/{{상대}} 자리표시자를 PDF 단계에서 바꾼다.
- 품질 심사: 금지어 0건, 한자 독음 누락 0건, 장 수·분량. 3번 실패하면 '예외'로 멈춘다.
- 강약 규칙 JS 이식본은 원본 strength_v1.py와 무작위 60건 비교에서 모두 같은 점수.

## 아직 없는 것
- 용신 규칙(v0 작업 중) → 보완 방향은 '가정'으로만 씀
- 시간 모름(6자) 강약 기준 검증, 67건 회귀 자료(cases.json)
- 결제·이메일 발송·웹 연결
