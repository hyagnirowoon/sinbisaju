#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""아비투센트 — 명식 기초분석 도구 v1.0 (2026-09-06)

상담 전 기초 정보(음양오행 · 천간지지 · 십신 · 십이운성 · 공망 · 신살 · 왕상휴수사 · 합충)를
계산으로 뽑는다. 해석은 하지 않는다 — 판정문은 사람이 쓴다.

    python3 도구_명식분석.py 戊午 乙卯 癸未 庚申
    from 도구_명식분석 import analyze, report
"""
import sys

S = "甲乙丙丁戊己庚辛壬癸"; B = "子丑寅卯辰巳午未申酉戌亥"
S_KR = dict(zip(S, "갑을병정무기경신임계")); B_KR = dict(zip(B, "자축인묘진사오미신유술해"))
S_EL = dict(zip(S, "木木火火土土金金水水")); B_EL = dict(zip(B, "水土木木土火火土金金土水"))
S_YY = {s: ("양" if i % 2 == 0 else "음") for i, s in enumerate(S)}
B_YY = {b: ("양" if i % 2 == 0 else "음") for i, b in enumerate(B)}
EL_KR = {"木": "목", "火": "화", "土": "토", "金": "금", "水": "수"}
SHENG = {"木": "火", "火": "土", "土": "金", "金": "水", "水": "木"}
KE = {"木": "土", "土": "水", "水": "火", "火": "金", "金": "木"}
# 지장간 (여기·중기·정기)
HIDDEN = {"子": "壬癸", "丑": "癸辛己", "寅": "戊丙甲", "卯": "甲乙", "辰": "乙癸戊", "巳": "戊庚丙",
          "午": "丙己丁", "未": "丁乙己", "申": "戊壬庚", "酉": "庚辛", "戌": "辛丁戊", "亥": "戊甲壬"}
# 십이운성 (양간 순행 · 음간 역행) — 장생 시작 지지
CHANGSHENG = {"甲": "亥", "乙": "午", "丙": "寅", "丁": "酉", "戊": "寅", "己": "酉",
              "庚": "巳", "辛": "子", "壬": "申", "癸": "卯"}
STAGES = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"]
# 신살 (지침_신살_산출기준표)
SANHE = {"申子辰": ("酉", "辰", "寅"), "寅午戌": ("卯", "戌", "申"), "巳酉丑": ("午", "丑", "亥"), "亥卯未": ("子", "未", "巳")}
MUNCHANG = dict(zip(S, "巳午申酉申酉亥子寅卯")); GEUMYEO = dict(zip(S, "辰巳未申未申戌亥丑寅"))
HONGYEOM = dict(zip(S, "午午寅未辰辰戌酉子申")); YANGIN = dict(zip(S, "卯辰午未午未酉戌子丑"))
HAKDANG = dict(zip(S, "亥午寅酉寅酉巳子申卯"))
CHEONEUL = {"甲": "丑未", "戊": "丑未", "庚": "丑未", "乙": "子申", "己": "子申", "丙": "亥酉", "丁": "亥酉",
            "辛": "寅午", "壬": "巳卯", "癸": "巳卯"}
BAEKHO = {"甲辰", "乙未", "丙戌", "丁丑", "戊辰", "壬戌", "癸丑"}; GOEGANG = {"庚辰", "庚戌", "壬辰", "壬戌", "戊戌"}
# 합충
GAN_HE = {frozenset("甲己"): "土", frozenset("乙庚"): "金", frozenset("丙辛"): "水", frozenset("丁壬"): "木", frozenset("戊癸"): "火"}
ZHI_LIUHE = {frozenset("子丑"): "土", frozenset("寅亥"): "木", frozenset("卯戌"): "火", frozenset("辰酉"): "金",
             frozenset("巳申"): "水", frozenset("午未"): "火土"}
ZHI_SANHE = {"申子辰": "水", "寅午戌": "火", "巳酉丑": "金", "亥卯未": "木"}
ZHI_CHONG = [frozenset(p) for p in ("子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥")]
ZHI_PO = [frozenset(p) for p in ("子酉", "卯午", "辰丑", "未戌", "寅亥", "巳申")]
ZHI_HAI = [frozenset(p) for p in ("子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌")]
ZHI_WONJIN = [frozenset(p) for p in ("子未", "丑午", "寅酉", "卯申", "辰亥", "巳戌")]
ZHI_XING = {frozenset("寅巳申"): "삼형(무은)", frozenset("丑戌未"): "삼형(지세)", frozenset("子卯"): "상형(무례)"}
ZIXING = "辰午酉亥"
# 왕상휴수사 (월지 오행 기준)
def wangxiang(month_el, el):
    if el == month_el: return "왕(旺)"
    if SHENG[month_el] == el: return "상(相)"
    if SHENG[el] == month_el: return "휴(休)"
    if KE[el] == month_el: return "수(囚)"
    return "사(死)"
SEASON = {"寅": "초봄", "卯": "중춘", "辰": "늦봄", "巳": "초여름", "午": "한여름", "未": "늦여름",
          "申": "초가을", "酉": "중추", "戌": "늦가을", "亥": "초겨울", "子": "한겨울", "丑": "늦겨울"}

def sipsin(day, other):
    """일간 기준 십신"""
    de, oe = S_EL[day], S_EL[other]; same = S_YY[day] == S_YY[other]
    if oe == de: return "비견" if same else "겁재"
    if SHENG[de] == oe: return "식신" if same else "상관"
    if KE[de] == oe: return "편재" if same else "정재"
    if KE[oe] == de: return "편관" if same else "정관"
    if SHENG[oe] == de: return "편인" if same else "정인"

def unseong(day, zhi):
    start = B.index(CHANGSHENG[day]); step = 1 if S_YY[day] == "양" else -1
    return STAGES[((B.index(zhi) - start) * step) % 12]

def gongmang(day_pillar):
    i = (B.index(day_pillar[1]) - S.index(day_pillar[0])) % 12
    return B[(i - 2) % 12] + B[(i - 1) % 12]

def analyze(pillars):
    """pillars = [년, 월, 일, 시] 각 2글자"""
    y, m, d, h = pillars; day = d[0]
    names = ["년", "월", "일", "시"]
    gans = [p[0] for p in pillars]; zhis = [p[1] for p in pillars]
    out = {"pillars": pillars, "day": day}
    # 음양
    yy = [S_YY[g] for g in gans] + [B_YY[z] for z in zhis]
    out["yinyang"] = {"양": yy.count("양"), "음": yy.count("음")}
    # 오행 (천간+지지 본기)
    cnt = {e: 0 for e in "木火土金水"}
    for g in gans: cnt[S_EL[g]] += 1
    for z in zhis: cnt[B_EL[z]] += 1
    out["ohaeng"] = cnt
    # 지장간 포함 가중 (정기 1.0 · 중기 0.5 · 여기 0.3, 천간 1.0)
    w = {e: 0.0 for e in "木火土金水"}
    for g in gans: w[S_EL[g]] += 1.0
    for z in zhis:
        hs = HIDDEN[z]
        weights = [1.0] if len(hs) == 1 else ([0.3, 1.0] if len(hs) == 2 else [0.3, 0.5, 1.0])
        for hg, ww in zip(hs, weights): w[S_EL[hg]] += ww
    out["ohaeng_w"] = {e: round(v, 1) for e, v in w.items()}
    # 십신
    out["sipsin_gan"] = [(n, g, "일간" if i == 2 else sipsin(day, g)) for i, (n, g) in enumerate(zip(names, gans))]
    out["sipsin_zhi"] = [(n, z, sipsin(day, HIDDEN[z][-1]), [(hg, sipsin(day, hg)) for hg in HIDDEN[z]])
                         for n, z in zip(names, zhis)]
    # 십이운성 · 공망
    out["unseong"] = [(n, z, unseong(day, z)) for n, z in zip(names, zhis)]
    gm = gongmang(d); out["gongmang"] = (gm, [n for n, z in zip(names, zhis) if z in gm])
    # 왕상휴수사 · 계절
    mel = B_EL[m[1]]
    out["season"] = (m[1], SEASON[m[1]], {e: wangxiang(mel, e) for e in "木火土金水"})
    # 신살
    ss = []
    for base_name, base in (("년지", y[1]), ("일지", d[1])):
        for grp, (dh, hg, ym) in SANHE.items():
            if base in grp:
                for n, z in zip(names, zhis):
                    if z == dh: ss.append((f"{n}지 {z}", "도화", f"{base_name} {base} 기준"))
                    if z == hg: ss.append((f"{n}지 {z}", "화개", f"{base_name} {base} 기준"))
                    if z == ym: ss.append((f"{n}지 {z}", "역마", f"{base_name} {base} 기준"))
    for n, z in zip(names, zhis):
        if z == MUNCHANG[day]: ss.append((f"{n}지 {z}", "문창귀인", "일간 기준"))
        if z == GEUMYEO[day]: ss.append((f"{n}지 {z}", "금여", "일간 기준"))
        if z == HONGYEOM[day]: ss.append((f"{n}지 {z}", "홍염", "일간 기준"))
        if z == YANGIN[day]: ss.append((f"{n}지 {z}", "양인", "일간 기준"))
        if z == HAKDANG[day]: ss.append((f"{n}지 {z}", "학당·암록", "일간 기준"))
        if z in CHEONEUL[day]: ss.append((f"{n}지 {z}", "천을귀인", "일간 기준"))
    for n, p in zip(names, pillars):
        if p in BAEKHO: ss.append((f"{n}주 {p}", "백호대살", "주 단위"))
        if p in GOEGANG: ss.append((f"{n}주 {p}", "괴강", "주 단위"))
    out["sinsal"] = ss
    # 합충
    rel = []
    for i in range(4):
        for j in range(i + 1, 4):
            k = frozenset((gans[i], gans[j]))
            if k in GAN_HE and gans[i] != gans[j]:
                rel.append((f"{names[i]}간 {gans[i]} – {names[j]}간 {gans[j]}", "천간합", f"화 {GAN_HE[k]}" + (" · 격위(隔位)" if j - i > 1 else "")))
            z = frozenset((zhis[i], zhis[j]))
            if zhis[i] == zhis[j] and zhis[i] in ZIXING: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "자형", ""))
            if z in ZHI_LIUHE: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "육합", f"화 {ZHI_LIUHE[z]}"))
            for grp, el in ZHI_SANHE.items():
                if zhis[i] in grp and zhis[j] in grp and zhis[i] != zhis[j]:
                    full = all(c in zhis for c in grp)
                    rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "삼합" if full else "반합", f"{el}국" + ("" if full else f" ({grp[1]} 왕지 " + ("포함" if grp[1] in (zhis[i], zhis[j]) else "없음") + ")")))
            if z in ZHI_CHONG: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "충", ""))
            if z in ZHI_PO: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "파", ""))
            if z in ZHI_HAI: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "해", ""))
            if z in ZHI_WONJIN: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", "원진", ""))
            if z in ZHI_XING: rel.append((f"{names[i]}지 {zhis[i]} – {names[j]}지 {zhis[j]}", ZHI_XING[z], ""))
    out["relations"] = rel
    # 통근 (일간 오행이 지장간에 있는 지지)
    out["tonggeun"] = [(n, z, hg) for n, z in zip(names, zhis) for hg in HIDDEN[z] if S_EL[hg] == S_EL[day]]
    return out

def report(a):
    L = []
    p = a["pillars"]; day = a["day"]
    L.append(f"명식  시 {p[3]} · 일 {p[2]} · 월 {p[1]} · 년 {p[0]}   일간 {day}{S_EL[day]}({S_YY[day]})")
    L.append(f"음양  양 {a['yinyang']['양']} · 음 {a['yinyang']['음']}")
    L.append("오행(본기)  " + " · ".join(f"{e}{v}" for e, v in a["ohaeng"].items()))
    L.append("오행(지장간 가중)  " + " · ".join(f"{e}{v}" for e, v in a["ohaeng_w"].items()))
    L.append("천간 십신  " + " · ".join(f"{n}간 {g}={s}" for n, g, s in a["sipsin_gan"]))
    for n, z, s, hs in a["sipsin_zhi"]:
        L.append(f"  {n}지 {z} = {s}   지장간 " + " ".join(f"{hg}({ss})" for hg, ss in hs))
    L.append("십이운성  " + " · ".join(f"{n}지 {z}={u}" for n, z, u in a["unseong"]))
    L.append(f"통근  " + (" · ".join(f"{n}지 {z}중 {hg}" for n, z, hg in a["tonggeun"]) or "없음"))
    gm, hit = a["gongmang"]; L.append(f"공망  {gm}" + (f"  → {'·'.join(hit)}지 공망" if hit else ""))
    mz, sea, wx = a["season"]; L.append(f"월지 {mz} · {sea}   " + " · ".join(f"{e} {v}" for e, v in wx.items()))
    L.append("합충  " + (" / ".join(f"{w} {k} {v}".strip() for w, k, v in a["relations"]) or "없음"))
    L.append("신살  " + (" / ".join(f"{w} {k}({b})" for w, k, b in a["sinsal"]) or "없음"))
    return "\n".join(L)

if __name__ == "__main__":
    args = sys.argv[1:] or ["戊午", "乙卯", "癸未", "庚申"]
    print(report(analyze(args)))
