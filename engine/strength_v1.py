# 일간 강약 판정 규칙 v1 — 아이린 기초분석 16건으로 맞춘 첫 버전 (2026-11-22)
# 점수 = (비겁+인성 지장간 가중) / 전체 가중  ±0.03 (일지가 나를 돕는가)
# 0.45 미만 신약 · 0.50 초과 신강 · 그 사이 중화. 경계 ±0.03 안은 '균형 가이드'로 보낸다.
from myeongsik import analyze, S_EL, B_EL, SHENG
def strength(pillars):
    a = analyze(pillars); de = S_EL[a['day']]
    ins = [e for e in '木火土金水' if SHENG[e] == de][0]
    w = a['ohaeng_w']; s = (w[de] + w[ins]) / sum(w.values())
    s += 0.03 if B_EL[pillars[2][1]] in (de, ins) else -0.03
    verdict = '신강' if s > 0.50 else '신약' if s < 0.45 else '중화'
    border = min(abs(s - 0.45), abs(s - 0.50)) < 0.03
    return {'score': round(s, 3), 'verdict': verdict, 'balanceGuide': border}
