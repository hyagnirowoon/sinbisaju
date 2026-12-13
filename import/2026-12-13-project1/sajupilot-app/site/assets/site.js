/* 사주파일럿 공통 스크립트 — 미리보기 단계: 어떤 입력도 서버로 보내지 않는다 */
(function () {
  "use strict";

  /* ---------- 행사가 마감까지 남은 날 (실제 마감일 하나만) ---------- */
  var DEADLINE = new Date("2027-02-03T23:59:59+09:00");
  function kstToday() {
    var now = new Date();
    var kst = new Date(now.getTime() + 9 * 3600 * 1000);
    return Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
  }
  function daysLeft() {
    var end = Date.UTC(2027, 1, 3);
    return Math.round((end - kstToday()) / 86400000);
  }
  document.querySelectorAll("[data-dday]").forEach(function (el) {
    var d = daysLeft();
    if (new Date() > DEADLINE) {
      el.textContent = "출항 기념가가 끝났어요";
    } else if (d === 0) {
      el.textContent = "오늘 23:59 마감";
    } else {
      el.textContent = "마감까지 " + d + "일";
    }
  });
  /* 입춘(2/4 0시)부터는 가격을 실제로 19,900원으로 바꿔 보여 준다 */
  if (new Date() > DEADLINE) {
    document.querySelectorAll("[data-price]").forEach(function (el) { el.textContent = "19,900원"; });
    document.querySelectorAll("[data-launch-only]").forEach(function (el) { el.hidden = true; });
  }

  /* ---------- 히어로: 천기호 그림 (오방 돛, 흰 용, 봉황) ---------- */
  var canvas = document.getElementById("skyship");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 0, H = 0, dpr = 1;
    var css = getComputedStyle(document.documentElement);
    function tok(name, fb) { var v = css.getPropertyValue(name).trim(); return v || fb; }
    var SAILS = [
      { c: tok("--sail-wood", "#2F6E8E"), open: 1 },
      { c: tok("--sail-fire", "#B8402F"), open: 0.55 },
      { c: tok("--sail-earth", "#D2A23A"), open: 1 },
      { c: tok("--sail-metal", "#EFEBDF"), open: 0.8 },
      { c: tok("--sail-water", "#20252C"), open: 0.6 }
    ];
    var INK = tok("--ink", "#17202B");
    var clouds = [];
    for (var i = 0; i < 9; i++) {
      clouds.push({ x: Math.random(), y: 0.15 + Math.random() * 0.75, s: 0.6 + Math.random() * 0.9, v: 0.004 + Math.random() * 0.008, front: i % 3 === 0 });
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function cloud(x, y, s, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FFFFFF";
      var u = 34 * s * (W / 600);
      ctx.beginPath();
      ctx.ellipse(x, y, u * 2.2, u * 0.7, 0, 0, Math.PI * 2);
      ctx.ellipse(x - u * 1.1, y - u * 0.2, u * 1.0, u * 0.65, 0, 0, Math.PI * 2);
      ctx.ellipse(x + u * 0.8, y - u * 0.45, u * 1.2, u * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function roof(cx, by, w, h) {
      /* 처마 곡선이 올라간 한옥 지붕 */
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.62, by - h * 0.35);
      ctx.quadraticCurveTo(cx - w * 0.45, by, cx - w * 0.25, by - h * 0.05);
      ctx.lineTo(cx + w * 0.25, by - h * 0.05);
      ctx.quadraticCurveTo(cx + w * 0.45, by, cx + w * 0.62, by - h * 0.35);
      ctx.quadraticCurveTo(cx + w * 0.3, by - h * 0.55, cx, by - h);
      ctx.quadraticCurveTo(cx - w * 0.3, by - h * 0.55, cx - w * 0.62, by - h * 0.35);
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
      /* 벽 */
      ctx.fillStyle = "#F3EFE4";
      ctx.fillRect(cx - w * 0.3, by - h * 0.05, w * 0.6, h * 0.55);
      ctx.fillStyle = "#6E4A2E";
      ctx.fillRect(cx - w * 0.06, by + h * 0.12, w * 0.12, h * 0.38);
    }

    function island(t) {
      var k = W / 600;
      var cx = W * 0.5, cy = H * 0.56 + (reduce ? 0 : Math.sin(t * 0.0009) * 6 * k);
      var R = 190 * k;

      /* 돛대와 오방 돛 (섬 위) */
      var mastBase = cy - 54 * k;
      for (var s = 0; s < 5; s++) {
        var mx = cx + (s - 2) * 62 * k;
        var mh = (118 - Math.abs(s - 2) * 14) * k;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * k;
        ctx.beginPath(); ctx.moveTo(mx, mastBase); ctx.lineTo(mx, mastBase - mh); ctx.stroke();
        var sway = reduce ? 0 : Math.sin(t * 0.0016 + s) * 4 * k;
        var sw = 30 * k, sh = mh * 0.78 * SAILS[s].open;
        ctx.beginPath();
        ctx.moveTo(mx, mastBase - mh + 6 * k);
        ctx.quadraticCurveTo(mx + sw + sway, mastBase - mh + sh * 0.45, mx + 2 * k, mastBase - mh + 6 * k + sh);
        ctx.closePath();
        ctx.fillStyle = SAILS[s].c; ctx.fill();
        ctx.strokeStyle = "rgba(23,32,43,0.55)"; ctx.lineWidth = 1 * k; ctx.stroke();
        /* 돛살 */
        ctx.strokeStyle = s === 3 ? "rgba(23,32,43,0.25)" : "rgba(255,255,255,0.35)";
        for (var b = 1; b < 4; b++) {
          var yy = mastBase - mh + 6 * k + sh * b / 4;
          ctx.beginPath(); ctx.moveTo(mx, yy); ctx.lineTo(mx + sw * 0.55 + sway * 0.6, yy - 2 * k); ctx.stroke();
        }
      }

      /* 바위섬 몸통 (층층이 깎인 바위) */
      ctx.beginPath();
      ctx.moveTo(cx - R, cy - 40 * k);
      ctx.quadraticCurveTo(cx - R * 0.95, cy + 10 * k, cx - R * 0.7, cy + 40 * k);
      ctx.lineTo(cx - R * 0.45, cy + 70 * k);
      ctx.lineTo(cx - R * 0.25, cy + 120 * k);
      ctx.lineTo(cx - R * 0.05, cy + 175 * k);
      ctx.lineTo(cx + R * 0.12, cy + 130 * k);
      ctx.lineTo(cx + R * 0.38, cy + 80 * k);
      ctx.lineTo(cx + R * 0.75, cy + 35 * k);
      ctx.quadraticCurveTo(cx + R * 0.98, cy + 5 * k, cx + R, cy - 40 * k);
      ctx.closePath();
      var g = ctx.createLinearGradient(0, cy - 40 * k, 0, cy + 175 * k);
      g.addColorStop(0, "#5D6B6A"); g.addColorStop(0.5, "#3C4748"); g.addColorStop(1, "#262E31");
      ctx.fillStyle = g; ctx.fill();
      /* 바위 결 */
      ctx.strokeStyle = "rgba(230,237,233,0.18)"; ctx.lineWidth = 1.2 * k;
      for (var l = 0; l < 6; l++) {
        ctx.beginPath();
        var ly = cy + (l * 22 - 10) * k;
        var half = R * (0.92 - l * 0.14);
        ctx.moveTo(cx - half, ly); ctx.quadraticCurveTo(cx, ly + 8 * k, cx + half, ly - 4 * k); ctx.stroke();
      }
      /* 풀 덮인 윗면 */
      ctx.beginPath();
      ctx.ellipse(cx, cy - 40 * k, R, 22 * k, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#6F8B6B"; ctx.fill();

      /* 계단식 한옥 마을 */
      roof(cx - 120 * k, cy - 40 * k, 46 * k, 28 * k);
      roof(cx - 64 * k, cy - 46 * k, 40 * k, 24 * k);
      roof(cx + 70 * k, cy - 46 * k, 40 * k, 24 * k);
      roof(cx + 128 * k, cy - 40 * k, 46 * k, 28 * k);
      roof(cx, cy - 58 * k, 58 * k, 34 * k);

      return { cx: cx, cy: cy, k: k, R: R };
    }

    function dragon(t, isl) {
      /* 섬을 감싸 도는 흰 용: 두꺼운 흰 몸, 등지느러미 점, 여의주 */
      var k = isl.k, n = 46;
      var phase = reduce ? 1.2 : t * 0.00035;
      var pts = [];
      for (var i = 0; i < n; i++) {
        var a = phase + i * 0.085;
        var rx = isl.R * 1.22, ry = 70 * k;
        pts.push({
          x: isl.cx + Math.cos(a) * rx,
          y: isl.cy + 40 * k + Math.sin(a) * ry + Math.sin(i * 0.5 + phase * 6) * 6 * k,
          front: Math.sin(a) > 0
        });
      }
      for (var j = n - 1; j > 0; j--) {
        var w = (3 + 9 * Math.sin(Math.PI * j / n)) * k;
        if (j < 4) w = (6 + j) * k;
        ctx.strokeStyle = pts[j].front ? "#FFFFFF" : "rgba(255,255,255,0.55)";
        ctx.lineWidth = w; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(pts[j].x, pts[j].y); ctx.lineTo(pts[j - 1].x, pts[j - 1].y); ctx.stroke();
        if (j % 4 === 0 && pts[j].front) {
          ctx.fillStyle = "rgba(36,64,138,0.35)";
          ctx.beginPath(); ctx.arc(pts[j].x, pts[j].y - w * 0.45, 1.6 * k, 0, Math.PI * 2); ctx.fill();
        }
      }
      /* 머리와 수염 */
      var h = pts[0], h2 = pts[2];
      var ang = Math.atan2(h.y - h2.y, h.x - h2.x);
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ang);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.ellipse(6 * k, 0, 12 * k, 7 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.4 * k;
      ctx.beginPath(); ctx.moveTo(14 * k, 3 * k); ctx.quadraticCurveTo(28 * k, 14 * k, 34 * k, 6 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14 * k, -3 * k); ctx.quadraticCurveTo(28 * k, -14 * k, 34 * k, -6 * k); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(8 * k, -2.5 * k, 1.5 * k, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      /* 여의주 */
      var px = h.x + Math.cos(ang) * 46 * k, py = h.y + Math.sin(ang) * 46 * k;
      var pg = ctx.createRadialGradient(px, py, 0, px, py, 14 * k);
      pg.addColorStop(0, "rgba(255,240,200,1)"); pg.addColorStop(0.5, "rgba(210,162,58,0.8)"); pg.addColorStop(1, "rgba(210,162,58,0)");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 14 * k, 0, Math.PI * 2); ctx.fill();
    }

    function phoenix(t) {
      /* 하늘을 가로지르는 봉황: 붉은 몸, 길게 늘어진 꼬리깃 */
      var k = W / 600;
      var p = reduce ? 0.3 : ((t * 0.00004) % 1.3) - 0.15;
      var x = W * p, y = H * 0.16 + Math.sin(p * 8) * 10 * k;
      var flap = reduce ? 0.5 : Math.sin(t * 0.006);
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = tok("--sail-fire", "#B8402F"); ctx.lineWidth = 1.6 * k; ctx.lineCap = "round";
      for (var f = 0; f < 3; f++) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-20 * k, 4 * k + f * 3 * k, -40 * k, -6 * k + f * 6 * k, -62 * k - f * 8 * k, 6 * k + f * 5 * k);
        ctx.stroke();
      }
      ctx.fillStyle = tok("--sail-fire", "#B8402F");
      ctx.beginPath(); ctx.ellipse(0, 0, 9 * k, 4 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tok("--sail-earth", "#D2A23A");
      ctx.beginPath(); ctx.moveTo(-2 * k, -1 * k); ctx.lineTo(-10 * k, -16 * k * flap - 4 * k); ctx.lineTo(6 * k, -2 * k); ctx.fill();
      ctx.beginPath(); ctx.arc(9 * k, -2 * k, 3 * k, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      clouds.forEach(function (c) {
        if (!reduce) { c.x += c.v * 0.06; if (c.x > 1.25) c.x = -0.25; }
        if (!c.front) cloud(c.x * W, c.y * H, c.s, 0.75);
      });
      phoenix(t);
      var isl = island(t);
      dragon(t, isl);
      clouds.forEach(function (c) { if (c.front) cloud(c.x * W, c.y * H + 30, c.s * 1.2, 0.9); });
    }

    var running = true;
    function loop(t) { if (!running) return; frame(t); requestAnimationFrame(loop); }
    resize();
    window.addEventListener("resize", function () { resize(); if (reduce) frame(0); });
    if (reduce) { frame(0); } else { requestAnimationFrame(loop); }
    document.addEventListener("visibilitychange", function () {
      if (reduce) return;
      if (document.hidden) { running = false; } else if (!running) { running = true; requestAnimationFrame(loop); }
    });
  }

  /* ---------- 폼 공통: 만 14세 확인 ---------- */
  function ageOn(dateStr) {
    var b = new Date(dateStr + "T00:00:00+09:00");
    if (isNaN(b)) return null;
    var today = new Date(kstToday());
    var age = today.getUTCFullYear() - b.getFullYear();
    var m = today.getUTCMonth() - b.getMonth();
    if (m < 0 || (m === 0 && today.getUTCDate() < b.getDate())) age--;
    return age;
  }

  document.querySelectorAll("[data-unknown-time]").forEach(function (box) {
    var target = document.getElementById(box.getAttribute("data-unknown-time"));
    box.addEventListener("change", function () { if (target) { target.disabled = box.checked; if (box.checked) target.value = ""; } });
  });

  var order = document.getElementById("order-form");
  if (order) {
    var payBtn = document.getElementById("pay-btn");
    var msg = document.getElementById("order-msg");
    var birth = document.getElementById("birth-date");
    var ageErr = document.getElementById("age-error");
    var allBtn = document.getElementById("agree-required");
    var required = order.querySelectorAll("input[data-required-agree]");
    function check() {
      var ok = true;
      required.forEach(function (c) { if (!c.checked) ok = false; });
      var a = birth && birth.value ? ageOn(birth.value) : null;
      var young = a !== null && a < 14;
      if (ageErr) ageErr.hidden = !young;
      if (young) ok = false;
      if (!order.checkValidity()) ok = false;
      payBtn.disabled = !ok;
    }
    order.addEventListener("input", check);
    order.addEventListener("change", check);
    if (allBtn) {
      allBtn.addEventListener("click", function () {
        required.forEach(function (c) { c.checked = true; });
        check();
      });
    }
    order.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.hidden = false;
      msg.textContent = "미리보기라서 결제와 저장은 하지 않았어요. 결제 연동이 끝나면 이 버튼으로 바로 결제할 수 있어요.";
    });
    check();
  }

  var free = document.getElementById("free-form");
  if (free) {
    free.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = document.getElementById("free-msg");
      m.hidden = false;
      m.textContent = "미리보기라서 입력하신 정보는 저장하지도, 보내지도 않았어요. 무료 승선권은 정식 오픈 날 열려요.";
    });
  }
})();
