/* 무료 승선권 — 계산은 이 기기 브라우저 안에서만. 입력값은 저장하지도, 서버로 보내지도 않는다 */
(function () {
  "use strict";
  var form = document.getElementById("ticket-form");
  if (!form || !window.SajuPilotFree) return;
  var out = document.getElementById("ticket-result");
  var canvas = document.getElementById("ticket-card");
  var msg = document.getElementById("ticket-msg");
  var SAIL = { 목: "#2F6E8E", 화: "#B8402F", 토: "#D2A23A", 금: "#EFEBDF", 수: "#20252C" };
  var INK = "#17202B";
  var last = null;

  function ageOn(y, m, d) {
    var now = new Date(Date.now() + 9 * 3600 * 1000);
    var age = now.getUTCFullYear() - y;
    if (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)) age--;
    return age;
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = text.split(" "), line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = words[i]; y += lh; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, y);
    return y + lh;
  }

  function draw(t, name) {
    var W = 1080, H = 1920, ctx = canvas.getContext("2d");
    canvas.width = W; canvas.height = H;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#DCE6E4"); g.addColorStop(0.6, "#EEF2EC"); g.addColorStop(1, "#F5F2E8");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.fillStyle = INK; ctx.textAlign = "center";
    ctx.font = "600 34px 'IBM Plex Sans KR', sans-serif";
    ctx.fillText("사주파일럿 · 天機號(천기호) 승선권", W / 2, 170);
    ctx.font = "700 88px Hahmlet, serif";
    ctx.fillText((name || "승객") + " 님", W / 2, 300);

    // 원국 네 칸 (시·일·월·년)
    var keys = ["hour", "day", "month", "year"], labels = ["시", "일", "월", "년"];
    for (var i = 0; i < 4; i++) {
      var x = W / 2 + (i - 1.5) * 210;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - 80, 370, 160, 170);
      ctx.font = "600 30px 'IBM Plex Sans KR', sans-serif"; ctx.fillStyle = "#4B5763";
      ctx.fillText(labels[i], x, 415);
      var p = t.pillars[keys[i]];
      ctx.fillStyle = INK;
      if (p) {
        ctx.font = "700 64px Hahmlet, serif"; ctx.fillText(p.slice(0, 2), x, 490);
        ctx.font = "500 28px 'IBM Plex Sans KR', sans-serif"; ctx.fillText(p.slice(2), x, 528);
      } else {
        ctx.font = "500 34px 'IBM Plex Sans KR', sans-serif"; ctx.fillText("모름", x, 480);
      }
    }

    // 오방 돛 다섯 장
    ctx.font = "700 44px Hahmlet, serif"; ctx.fillText("나의 오방 돛", W / 2, 660);
    var base = 1180;
    t.sails.forEach(function (s, i) {
      var mx = W / 2 - 30 + (i - 2) * 180;
      var h = Math.max(70, Math.min(420, s.weight * 95));
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(mx, base); ctx.lineTo(mx, base - 470); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mx, base - 460);
      ctx.quadraticCurveTo(mx + 120, base - 460 + h * 0.45, mx + 4, base - 460 + h);
      ctx.closePath();
      ctx.fillStyle = SAIL[s.element]; ctx.fill();
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = "700 40px Hahmlet, serif";
      ctx.fillText(s.hanja + "(" + s.element + ")", mx + 30, base + 60);
      ctx.font = "500 28px 'IBM Plex Sans KR', sans-serif"; ctx.fillStyle = s.state === "채울 돛" ? "#B8402F" : "#4B5763";
      ctx.fillText(s.state, mx + 30, base + 105);
    });
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(110, base); ctx.quadraticCurveTo(W / 2, base + 40, W - 110, base); ctx.stroke();

    // 한 줄 풀이
    ctx.fillStyle = INK; ctx.textAlign = "left"; ctx.font = "500 38px 'IBM Plex Sans KR', sans-serif";
    var y = 1400;
    t.lines.forEach(function (l) { y = wrapText(ctx, l, 120, y, W - 240, 58) + 24; });
    ctx.textAlign = "center"; ctx.font = "600 32px Hahmlet, serif"; ctx.fillStyle = "#24408A";
    ctx.fillText("하늘의 흐름은 도사가 읽고, 키는 당신이 잡아요.", W / 2, H - 170);
    ctx.font = "400 24px 'IBM Plex Sans KR', sans-serif"; ctx.fillStyle = "#4B5763";
    ctx.fillText("자기 이해를 돕는 참고 자료예요 · 사주파일럿", W / 2, H - 110);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    msg.hidden = true;
    var date = form.date.value;
    if (!date) return;
    var parts = date.split("-").map(Number);
    if (ageOn(parts[0], parts[1], parts[2]) < 14) {
      msg.hidden = false; msg.textContent = "만 14세 미만은 이용할 수 없어요. 생년월일을 확인해 주세요."; return;
    }
    if (!document.getElementById("free-age").checked) {
      msg.hidden = false; msg.textContent = "만 14세 이상인지 확인해 주세요."; return;
    }
    var sex = form.querySelector("input[name=sex]:checked");
    if (!sex) { msg.hidden = false; msg.textContent = "성별을 골라 주세요."; return; }
    var cal = form.querySelector("input[name=cal]:checked").value;
    var unknown = document.getElementById("time-unknown").checked || !form.time.value;
    var input = {
      year: parts[0], month: parts[1], day: parts[2],
      calendar: cal === "solar" ? "solar" : "lunar", isLeapMonth: cal === "leap",
      gender: sex.value === "f" ? "female" : "male"
    };
    if (!unknown) { var hm = form.time.value.split(":").map(Number); input.hour = hm[0]; input.minute = hm[1]; }
    try {
      last = window.SajuPilotFree.freeTicket(input);
    } catch (err) {
      msg.hidden = false; msg.textContent = "날짜를 계산하지 못했어요. 음력이면 날짜와 윤달 여부를 다시 확인해 주세요."; return;
    }
    var name = form.name.value.trim().slice(0, 10);
    var draw2 = function () { draw(last, name); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw2); else draw2();
    document.getElementById("ticket-lines").innerHTML = "";
    last.lines.forEach(function (l) {
      var p = document.createElement("p"); p.textContent = l;
      document.getElementById("ticket-lines").appendChild(p);
    });
    var note = document.getElementById("ticket-note");
    note.textContent = last.flags.solarTermBoundary
      ? "태어난 날이 절기가 바뀌는 날이라, 태어난 시간을 넣으면 더 정확해요."
      : (last.flags.timeKnown ? "" : "태어난 시간을 뺀 여섯 글자로 그렸어요.");
    out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("time-unknown").addEventListener("change", function () {
    form.time.disabled = this.checked; if (this.checked) form.time.value = "";
  });

  document.getElementById("ticket-save").addEventListener("click", function () {
    if (!last) return;
    var a = document.createElement("a");
    a.download = "사주파일럿_승선권.png";
    a.href = canvas.toDataURL("image/png");
    document.body.appendChild(a); a.click(); a.remove();
  });
})();
