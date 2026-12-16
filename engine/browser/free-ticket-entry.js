// 브라우저용 무료 승선권 계산 묶음 — 입력은 이 기기 안에서만 계산하고 어디에도 보내지 않는다
const { buildChart } = require('../engine')  // 정본 엔진을 그대로 묶는다;
const { judge } = require('../lib/rules');

// 일간별 한 줄 기질 (판정이 아니라 일간 상징의 소개 문장)
const DAY_MASTER_LINE = {
  갑: '곧게 뻗는 큰 나무처럼, 방향을 정하면 끝까지 밀고 가는 돛대를 지녔어요.',
  을: '덩굴처럼 유연하게, 사람과 상황 사이로 길을 찾아내는 배예요.',
  병: '한낮의 해처럼 주변을 환히 밝히고, 먼저 나서서 분위기를 띄우는 배예요.',
  정: '등불처럼 가까운 사람을 오래 따뜻하게 비추는, 섬세한 불빛을 지녔어요.',
  무: '큰 산처럼 묵직하게 자리를 지키고, 흔들릴 때 기댈 곳이 되어 주는 배예요.',
  기: '기름진 밭처럼 사람과 일을 길러 내는, 품이 넓은 배예요.',
  경: '단단한 쇠처럼 맺고 끊음이 분명하고, 결단의 순간에 강한 배예요.',
  신: '잘 다듬은 보석처럼 기준이 높고, 디테일에서 빛나는 배예요.',
  임: '큰 강처럼 멀리 흐르며, 넓게 보고 크게 담아내는 배예요.',
  계: '이슬비처럼 조용히 스며들어, 보이지 않는 곳까지 살피는 배예요.',
};
// 채울 돛별 생활 제안 (용신 확정 전이라 '제안'으로만)
const FILL_LINE = {
  목: '새로 시작하는 일, 산책과 초록 식물이 木(목) 돛을 채우는 바람이 돼요.',
  화: '사람을 만나 웃고 표현하는 시간, 햇볕 아래 걷기가 火(화) 돛을 채우는 바람이 돼요.',
  토: '규칙적인 식사와 잠, 한곳에 머무는 루틴이 土(토) 돛을 채우는 바람이 돼요.',
  금: '정리와 마감, 하나를 끝까지 다듬는 시간이 金(금) 돛을 채우는 바람이 돼요.',
  수: '혼자 생각하는 시간, 기록과 공부가 水(수) 돛을 채우는 바람이 돼요.',
};

function freeTicket(input) {
  const chart = buildChart(input);
  const j = judge(chart);
  const fill = j.fillTargets;
  return {
    pillars: j.pillarsDisplay,
    dayMaster: j.dayMaster,
    sails: j.sails,
    lines: [
      DAY_MASTER_LINE[chart.dayMaster.stem],
      fill.length
        ? FILL_LINE[fill[0]]
        : '다섯 돛이 고르게 펼쳐진 편이에요. 지금의 균형을 지키는 리듬이 가장 좋은 바람이 돼요.',
    ],
    flags: chart.flags,
    precision: chart.precision,
  };
}

// SajuPilotFree는 옛 이름(사주파일럿) 호환용
window.SinbisajuFree = window.SajuPilotFree = { freeTicket };
