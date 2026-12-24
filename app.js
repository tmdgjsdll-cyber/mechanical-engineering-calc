/* =========================================================
   기계설계·현장 단위·볼트/공차 계산기 — app.js
   100% 브라우저 계산 (서버 전송 없음)
   ========================================================= */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var t = function (key, vars) { return (window.RTTP_I18N ? window.RTTP_I18N.t(key, vars) : key); };

  function showToast(msg) {
    var toastEl = $("toast");
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* =========================================================
     숫자 포맷 유틸
     ========================================================= */
  function fmtNum(v, sig) {
    if (v === null || v === undefined || !isFinite(v)) return "—";
    if (v === 0) return "0";
    sig = sig || 6;
    var a = Math.abs(v);
    if (a >= 1e15 || a < 1e-6) {
      return v.toExponential(sig - 1).replace(/\.?0+e/, "e").replace("e+", "e");
    }
    var rounded = Number(v.toPrecision(sig));
    var s = String(rounded);
    if (s.indexOf("e") !== -1) {
      return v.toExponential(sig - 1).replace(/\.?0+e/, "e").replace("e+", "e");
    }
    var neg = s.charAt(0) === "-";
    if (neg) s = s.slice(1);
    var parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + parts.join(".");
  }

  function fmtFixed(v, dec) {
    if (v === null || v === undefined || !isFinite(v)) return "—";
    var n = Number(v.toFixed(dec));
    var s = n.toFixed(dec);
    var neg = s.charAt(0) === "-";
    if (neg) s = s.slice(1);
    var parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + parts.join(".");
  }

  function parseVal(el) {
    if (!el) return NaN;
    var v = parseFloat(String(el.value).replace(/,/g, ""));
    return isFinite(v) ? v : NaN;
  }

  function positiveOrZero(v) {
    return (isFinite(v) && v > 0) ? v : 0;
  }

  /* =========================================================
     탭 전환
     ========================================================= */
  function bindTabs() {
    var tabs = document.querySelectorAll(".calc-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("data-tab");
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        document.querySelectorAll(".calc-panel").forEach(function (p) {
          p.classList.toggle("active", p.id === "panel-" + target);
        });
      });
    });
  }

  /* =========================================================
     ① 단위 변환
     ========================================================= */
  var UNIT_DATA = {
    length: {
      name: "길이",
      base: "m",
      formulaTitle: "길이 기준값",
      formula: "1 inch = 25.4 mm, 1 ft = 304.8 mm = 12 in, 1 yd = 0.9144 m, 1 mile = 1,609.344 m. 기준 단위는 미터(m)입니다.",
      units: [
        { abbr: "mm", label: "밀리미터", f: 0.001 },
        { abbr: "cm", label: "센티미터", f: 0.01 },
        { abbr: "m", label: "미터", f: 1 },
        { abbr: "km", label: "킬로미터", f: 1000 },
        { abbr: "in", label: "인치 (inch)", f: 0.0254 },
        { abbr: "ft", label: "피트 (foot)", f: 0.3048 },
        { abbr: "yd", label: "야드 (yard)", f: 0.9144 },
        { abbr: "mile", label: "마일 (mile)", f: 1609.344 }
      ],
      defaults: ["mm", "in"]
    },
    pressure: {
      name: "압력",
      base: "Pa",
      formulaTitle: "압력 기준값",
      formula: "1 MPa = 10 bar = 10.1972 kgf/cm² = 145.038 psi = 9.86923 atm. 1 kgf/cm² = 98,066.5 Pa, 1 bar = 100,000 Pa, 1 atm = 101,325 Pa. 기준 단위는 파스칼(Pa)입니다.",
      units: [
        { abbr: "MPa", label: "메가파스칼", f: 1000000 },
        { abbr: "kPa", label: "킬로파스칼", f: 1000 },
        { abbr: "Pa", label: "파스칼", f: 1 },
        { abbr: "bar", label: "바 (bar)", f: 100000 },
        { abbr: "kgf/cm²", label: "킬로그램포스 매 제곱센티미터", f: 98066.5 },
        { abbr: "psi", label: "제곱인치당 파운드 (psi)", f: 6894.757293168 },
        { abbr: "atm", label: "표준대기압", f: 101325 },
        { abbr: "mmHg", label: "수은주 밀리미터 (Torr)", f: 133.322387415 },
        { abbr: "mmH2O", label: "수주 밀리미터", f: 9.80665 }
      ],
      defaults: ["MPa", "kgf/cm²"]
    },
    torque: {
      name: "토크",
      base: "N·m",
      formulaTitle: "토크 기준값",
      formula: "1 kgf·m = 9.80665 N·m, 1 kgf·cm = 0.0980665 N·m, 1 lbf·ft = 1.35582 N·m, 1 lbf·in = 0.112985 N·m. 기준 단위는 뉴턴미터(N·m)입니다.",
      units: [
        { abbr: "N·m", label: "뉴턴미터", f: 1 },
        { abbr: "N·mm", label: "뉴턴밀리미터", f: 0.001 },
        { abbr: "kgf·m", label: "킬로그램포스미터", f: 9.80665 },
        { abbr: "kgf·cm", label: "킬로그램포스센티미터", f: 0.0980665 },
        { abbr: "lbf·ft", label: "파운드포스피트", f: 1.3558179483314004 },
        { abbr: "lbf·in", label: "파운드포스인치", f: 0.1129848290276167 }
      ],
      defaults: ["N·m", "kgf·m"]
    },
    power: {
      name: "출력",
      base: "W",
      formulaTitle: "출력 기준값",
      formula: "1 PS(미터마력) = 735.49875 W, 1 hp(영국마력) = 745.69987 W, 1 kW = 1.34102 hp = 1.35962 PS, 1 kgf·m/s = 9.80665 W, 1 kcal/h = 1.163 W, 1 BTU/h = 0.293071 W. 기준 단위는 와트(W)입니다.",
      units: [
        { abbr: "W", label: "와트", f: 1 },
        { abbr: "kW", label: "킬로와트", f: 1000 },
        { abbr: "MW", label: "메가와트", f: 1000000 },
        { abbr: "PS", label: "미터마력 (PS)", f: 735.49875 },
        { abbr: "hp", label: "영국마력 (hp)", f: 745.6998715822702 },
        { abbr: "kgf·m/s", label: "킬로그램포스미터 매초", f: 9.80665 },
        { abbr: "kcal/h", label: "킬로칼로리 매시", f: 1.163 },
        { abbr: "BTU/h", label: "BTU 매시", f: 0.2930710701722222 }
      ],
      defaults: ["kW", "PS"]
    }
  };

  var unitCat = "length";

  function renderUnitSelect(cat, keepValue) {
    var data = UNIT_DATA[cat];
    var sel = $("unitFrom");
    var prev = sel.value;
    sel.innerHTML = "";
    data.units.forEach(function (u) {
      var opt = document.createElement("option");
      opt.value = u.abbr;
      opt.textContent = t(u.label) + " (" + u.abbr + ")";
      sel.appendChild(opt);
    });
    // 기본 입력 단위: defaults[0] (언어만 바뀔 땐 선택값 유지)
    sel.value = data.defaults[0];
    if (keepValue && prev) {
      var hasPrev = data.units.some(function (u) { return u.abbr === prev; });
      if (hasPrev) sel.value = prev;
    }
    if (sel.selectedIndex < 0) sel.selectedIndex = 0;
    // 예시 값: 압력이면 1 MPa, 나머지는 1
    if ($("unitValue").value === "" || $("unitValue").value === "1") {
      $("unitValue").value = "1";
    }
  }

  function calcUnits() {
    var data = UNIT_DATA[unitCat];
    var raw = parseVal($("unitValue"));
    var val = isFinite(raw) ? raw : 0;
    var fromKey = $("unitFrom").value;
    var fromUnit = data.units.filter(function (u) { return u.abbr === fromKey; })[0] || data.units[0];
    var baseValue = val * fromUnit.f;

    var list = $("convList");
    list.innerHTML = "";
    // 입력 단위를 맨 앞에, 나머지는 정의 순서대로
    var ordered = [fromUnit].concat(data.units.filter(function (u) { return u !== fromUnit; }));
    ordered.forEach(function (u) {
      var result = baseValue / u.f;
      var item = document.createElement("div");
      item.className = "conv-item" + (u === fromUnit ? " src" : "");
      var unitRow = document.createElement("div");
      unitRow.className = "ci-unit";
      unitRow.innerHTML = "<span>" + t(u.label) + "</span><span class=\"abbr\">" + u.abbr + "</span>";
      var valRow = document.createElement("div");
      valRow.className = "ci-val";
      valRow.textContent = fmtNum(result, 7);
      item.appendChild(unitRow);
      item.appendChild(valRow);
      list.appendChild(item);
    });
    $("unitFormula").innerHTML = '<div class="formula-title">' + t(data.formulaTitle) + '</div>' + t(data.formula);
  }

  function bindUnits() {
    $("unitCats").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-cat]");
      if (!btn) return;
      unitCat = btn.getAttribute("data-cat");
      $("unitCats").querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      renderUnitSelect(unitCat);
      calcUnits();
    });
    $("unitValue").addEventListener("input", calcUnits);
    $("unitFrom").addEventListener("change", calcUnits);
  }

  /* =========================================================
     ② 미터 나사 (M3~M30)
     ========================================================= */
  var SCREWS = [
    { size: "M3",  pitch: 0.5,  tap: 2.5,  fine: 3.4,  coarse: 3.6,  af: 5.5, headH: 2.0,  nutH: 2.4,  key: 2.5 },
    { size: "M4",  pitch: 0.7,  tap: 3.3,  fine: 4.5,  coarse: 4.8,  af: 7,   headH: 2.8,  nutH: 3.2,  key: 3 },
    { size: "M5",  pitch: 0.8,  tap: 4.2,  fine: 5.5,  coarse: 5.8,  af: 8,   headH: 3.5,  nutH: 4.0,  key: 4 },
    { size: "M6",  pitch: 1.0,  tap: 5.0,  fine: 6.6,  coarse: 7.0,  af: 10,  headH: 4.0,  nutH: 5.0,  key: 5 },
    { size: "M8",  pitch: 1.25, tap: 6.8,  fine: 9.0,  coarse: 10,   af: 13,  headH: 5.3,  nutH: 6.5,  key: 6 },
    { size: "M10", pitch: 1.5,  tap: 8.5,  fine: 11,   coarse: 12,   af: 16,  headH: 6.4,  nutH: 8.4,  key: 8 },
    { size: "M12", pitch: 1.75, tap: 10.2, fine: 13,   coarse: 14,   af: 18,  headH: 7.5,  nutH: 10.8, key: 10 },
    { size: "M14", pitch: 2.0,  tap: 12.0, fine: 15,   coarse: 16,   af: 21,  headH: 8.8,  nutH: 12.8, key: 12 },
    { size: "M16", pitch: 2.0,  tap: 14.0, fine: 17,   coarse: 18,   af: 24,  headH: 10.0, nutH: 14.8, key: 14 },
    { size: "M18", pitch: 2.5,  tap: 15.5, fine: 19,   coarse: 20,   af: 27,  headH: 11.5, nutH: 15.8, key: 14 },
    { size: "M20", pitch: 2.5,  tap: 17.5, fine: 21,   coarse: 22,   af: 30,  headH: 12.5, nutH: 18.0, key: 17 },
    { size: "M22", pitch: 2.5,  tap: 19.5, fine: 23,   coarse: 24,   af: 32,  headH: 14.0, nutH: 19.4, key: 17 },
    { size: "M24", pitch: 3.0,  tap: 21.0, fine: 25,   coarse: 26,   af: 36,  headH: 15.0, nutH: 21.5, key: 19 },
    { size: "M27", pitch: 3.0,  tap: 24.0, fine: 28,   coarse: 30,   af: 41,  headH: 17.0, nutH: 23.8, key: 19 },
    { size: "M30", pitch: 3.5,  tap: 26.5, fine: 33,   coarse: 35,   af: 46,  headH: 18.7, nutH: 25.6, key: 22 }
  ];

  function numText(n) {
    return (Math.round(n * 1000) / 1000).toString();
  }

  function screwOptionText(s) {
    return t("{size} (피치 {pitch}mm · 탭 드릴 {tap}mm)", { size: s.size, pitch: numText(s.pitch), tap: numText(s.tap) });
  }

  function initScrewUI() {
    var sel = $("screwSelect");
    sel.innerHTML = "";
    SCREWS.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s.size;
      opt.textContent = screwOptionText(s);
      sel.appendChild(opt);
    });
    sel.value = "M8";
    sel.addEventListener("change", function () { renderScrewDetail(sel.value); highlightScrewRow(sel.value); });
    $("screwSearch").addEventListener("input", function () { renderScrewTable(); });
    $("screwTableBody").addEventListener("click", function (e) {
      var tr = e.target.closest("tr[data-size]");
      if (!tr) return;
      var size = tr.getAttribute("data-size");
      $("screwSelect").value = size;
      renderScrewDetail(size);
      highlightScrewRow(size);
    });
    renderScrewTable();
    renderScrewDetail("M8");
  }

  function renderScrewDetail(size) {
    var s = SCREWS.filter(function (x) { return x.size === size; })[0];
    if (!s) return;
    var box = $("screwDetail");
    var cards = [
      [t("규격 (호칭)"), s.size, ""],
      [t("표준 피치"), numText(s.pitch), "mm"],
      [t("탭 드릴 직경"), numText(s.tap), "mm"],
      [t("보통 구멍 (ISO 273)"), numText(s.fine), "mm"],
      [t("육각볼트 대변"), numText(s.af), "mm"],
      [t("육각 머리 높이"), numText(s.headH), "mm"],
      [t("육각 너트 높이"), numText(s.nutH), "mm"],
      [t("육각 소켓 렌치"), numText(s.key), "mm"]
    ];
    box.innerHTML = cards.map(function (c) {
      return '<div class="detail-item"><div class="di-label">' + c[0] + '</div><div class="di-value">' + c[1] + (c[2] ? '<small>' + c[2] + '</small>' : '') + '</div></div>';
    }).join("");
  }

  function highlightScrewRow(size) {
    document.querySelectorAll("#screwTableBody tr").forEach(function (tr) {
      tr.classList.toggle("hit", tr.getAttribute("data-size") === size);
    });
  }

  function renderScrewTable() {
    var q = ($("screwSearch").value || "").trim().toLowerCase();
    var tbody = $("screwTableBody");
    tbody.innerHTML = "";
    SCREWS.forEach(function (s) {
      var hay = [s.size, s.pitch, s.tap, s.fine, s.coarse, s.af, s.headH, s.nutH, s.key].join(" ").toLowerCase();
      if (q && hay.indexOf(q) === -1) return;
      var tr = document.createElement("tr");
      tr.setAttribute("data-size", s.size);
      tr.style.cursor = "pointer";
      tr.innerHTML =
        '<td class="c"><strong>' + s.size + '</strong></td>' +
        '<td class="r">' + numText(s.pitch) + '</td>' +
        '<td class="r">' + numText(s.tap) + '</td>' +
        '<td class="r">' + numText(s.fine) + '</td>' +
        '<td class="r">' + numText(s.coarse) + '</td>' +
        '<td class="r">' + numText(s.af) + '</td>' +
        '<td class="r">' + numText(s.headH) + '</td>' +
        '<td class="r">' + numText(s.nutH) + '</td>' +
        '<td class="r">' + numText(s.key) + '</td>';
      tbody.appendChild(tr);
    });
    if (!tbody.children.length) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#8a97a8;">' + t("검색 결과가 없습니다.") + '</td></tr>';
    }
    highlightScrewRow($("screwSelect").value);
  }

  function refreshScrewTexts() {
    var sel = $("screwSelect");
    var cur = sel.value;
    for (var i = 0; i < sel.options.length && i < SCREWS.length; i++) {
      sel.options[i].textContent = screwOptionText(SCREWS[i]);
    }
    sel.value = cur;
    renderScrewDetail(cur);
    renderScrewTable();
  }

  /* =========================================================
     ③ ISO IT 기본 공차 · 끼워맞춤 (ISO 286)
     ========================================================= */
  var ISO_RANGES = [
    { max: 3,   label: "0.5 초과 ~ 3" },
    { max: 6,   label: "3 초과 ~ 6" },
    { max: 10,  label: "6 초과 ~ 10" },
    { max: 18,  label: "10 초과 ~ 18" },
    { max: 30,  label: "18 초과 ~ 30" },
    { max: 50,  label: "30 초과 ~ 50" },
    { max: 80,  label: "50 초과 ~ 80" },
    { max: 120, label: "80 초과 ~ 120" },
    { max: 180, label: "120 초과 ~ 180" },
    { max: 250, label: "180 초과 ~ 250" },
    { max: 315, label: "250 초과 ~ 315" },
    { max: 400, label: "315 초과 ~ 400" },
    { max: 500, label: "400 초과 ~ 500" }
  ];

  // 단위: µm
  var IT = {
    IT4:  [3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 21],
    IT5:  [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
    IT6:  [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
    IT7:  [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
    IT8:  [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
    IT9:  [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
    IT10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
    IT11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400],
    IT12: [100, 120, 150, 180, 210, 250, 300, 350, 400, 460, 520, 570, 630]
  };

  // 축 기본 편차: a~h는 위 편차(es), k~zc는 아래 편차(ei)
  var SHAFT_ES = {
    g: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20],
    f: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68],
    e: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -120, -135]
  };
  var SHAFT_EI = {
    k: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5],
    m: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23],
    n: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40],
    p: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68]
  };
  // 제공 범위 제한 (표 신뢰 범위)
  var SHAFT_MAX_RANGE_INDEX = { e: 9, f: 9, g: 9 };

  function isoRangeIndex(d) {
    if (!(d >= 0.5 && d <= 500)) return -1;
    for (var i = 0; i < ISO_RANGES.length; i++) {
      if (d <= ISO_RANGES[i].max) return i;
    }
    return -1;
  }

  function fitNameDesc(name) {
    var map = {
      "H7/h6": "기준 끼워맞춤 (최소 틈새 0)",
      "H7/g6": "미끄럼 끼워맞춤",
      "H7/f7": "헐거운 끼워맞춤",
      "H7/e8": "매우 헐거운 끼워맞춤",
      "H7/js6": "중간 끼워맞춤 (대칭 축)",
      "H7/k6": "중간 끼워맞춤 (경미한 억지)",
      "H7/m6": "중간 끼워맞춤 (약한 억지)",
      "H7/n6": "억지 끼워맞춤 (경압입)",
      "H7/p6": "억지 끼워맞춤 (압입)",
      "H8/h9": "헐거운 기준 끼워맞춤",
      "H8/f7": "헐거운 끼워맞춤"
    };
    return map[name] ? t(map[name]) : "";
  }

  function fmtMicron(v) {
    var sign = v > 0 ? "+" : (v < 0 ? "−" : "");
    var abs = Math.abs(v);
    var s = Number.isInteger(abs) ? String(abs) : String(Math.round(abs * 10) / 10);
    return sign + s + " µm";
  }

  function fmtMM(v, dec) {
    var d = (dec === undefined) ? 3 : dec;
    return v.toFixed(d);
  }

  function computeIso() {
    var d = parseVal($("isoNominal"));
    var fitStr = $("isoFit").value;
    var gradeSel = $("isoGrade").value;
    var warn = $("isoWarn");
    var idx = isoRangeIndex(d);
    if (idx === -1) {
      warn.hidden = false;
      warn.textContent = t("호칭 치수는 0.5mm 이상 500mm 이하로 입력해 주세요. (ISO 286 표 범위)");
      $("isoHeroLabel").textContent = t("끼워맞춤");
      $("isoHeroValue").textContent = "—";
      $("isoHeroSub").textContent = "";
      $("isoTiles").innerHTML = "";
      $("isoFormula").innerHTML = "";
      $("isoItBody").innerHTML = "";
      return;
    }

    var m = /^H(\d+)\/([a-z]+)(\d+)$/.exec(fitStr);
    if (!m) return;
    var holeGrade = parseInt(m[1], 10);
    var shaftLetter = m[2];
    var shaftGrade = parseInt(m[3], 10);

    if (SHAFT_MAX_RANGE_INDEX[shaftLetter] !== undefined && idx > SHAFT_MAX_RANGE_INDEX[shaftLetter]) {
      warn.hidden = false;
      warn.textContent = t("선택한 끼워맞춤({fit})의 축 기본 편차표는 Ø250mm 이하 구간만 제공합니다. 더 큰 치수는 KS B ISO 286 원문 표를 확인하세요.", { fit: fitStr });
    } else if (shaftLetter === "k" && shaftGrade > 7) {
      warn.hidden = false;
      warn.textContent = t("k 축의 기본 편차는 일반적으로 IT4~IT7 등급에 적용됩니다. 결과는 참고용으로만 사용하세요.");
    } else {
      warn.hidden = true;
      warn.textContent = "";
    }

    var holeIT = IT["IT" + holeGrade][idx];
    var shaftIT = IT["IT" + shaftGrade][idx];
    var EIh = 0, ESh = holeIT;
    var es, ei;
    if (shaftLetter === "h") { es = 0; ei = -shaftIT; }
    else if (shaftLetter === "js") { es = shaftIT / 2; ei = -shaftIT / 2; }
    else if (SHAFT_ES[shaftLetter]) { es = SHAFT_ES[shaftLetter][idx]; ei = es - shaftIT; }
    else if (SHAFT_EI[shaftLetter]) { ei = SHAFT_EI[shaftLetter][idx]; es = ei + shaftIT; }
    else { warn.hidden = false; warn.textContent = t("지원하지 않는 축 기호입니다."); return; }

    var holeMin = d + EIh / 1000, holeMax = d + ESh / 1000;
    var shaftMin = d + ei / 1000, shaftMax = d + es / 1000;
    var maxClear = ESh - ei;   // 최대 틈새 (µm), 음수면 억지
    var minClear = EIh - es;   // 최소 틈새 (µm), 음수면 억지

    var fitType, typeKey;
    if (minClear >= 0) { fitType = t("틈새 끼워맞춤"); typeKey = "clearance"; }
    else if (maxClear <= 0) { fitType = t("억지 끼워맞춤"); typeKey = "interference"; }
    else { fitType = t("중간 끼워맞춤"); typeKey = "transition"; }

    $("isoHeroLabel").textContent = "Ø" + fmtNum(d) + " mm · " + fitStr + " · " + fitType;

    var heroValue;
    if (typeKey === "clearance") {
      heroValue = t("최소 틈새 {min} ~ 최대 틈새 {max}", { min: fmtMicron(minClear), max: fmtMicron(maxClear) });
    } else if (typeKey === "interference") {
      heroValue = t("최소 억지 {min} ~ 최대 억지 {max}", { min: fmtMicron(-maxClear), max: fmtMicron(-minClear) });
    } else {
      heroValue = t("최대 틈새 {c} / 최대 억지 {i}", { c: fmtMicron(maxClear), i: fmtMicron(-minClear) });
    }
    $("isoHeroValue").textContent = heroValue;
    $("isoHeroSub").textContent = t("{desc} · 치수 구간 {range} mm", { desc: fitNameDesc(fitStr), range: t(ISO_RANGES[idx].label) });

    var tiles = [
      { label: t("구멍 H{grade} 최소", { grade: holeGrade }), value: "Ø" + fmtMM(holeMin), sub: fmtMicron(EIh) },
      { label: t("구멍 H{grade} 최대", { grade: holeGrade }), value: "Ø" + fmtMM(holeMax), sub: fmtMicron(ESh) },
      { label: t("축 {letter}{grade} 최소", { letter: shaftLetter, grade: shaftGrade }), value: "Ø" + fmtMM(shaftMin), sub: fmtMicron(ei) },
      { label: t("축 {letter}{grade} 최대", { letter: shaftLetter, grade: shaftGrade }), value: "Ø" + fmtMM(shaftMax), sub: fmtMicron(es) }
    ];
    if (typeKey === "clearance") {
      tiles.push({ label: t("최소 틈새"), value: fmtMicron(minClear), sub: "EI − es", hl: true });
      tiles.push({ label: t("최대 틈새"), value: fmtMicron(maxClear), sub: "ES − ei", hl: true });
    } else if (typeKey === "interference") {
      tiles.push({ label: t("최소 억지량"), value: fmtMicron(-maxClear), sub: "ei − ES", hl: true });
      tiles.push({ label: t("최대 억지량"), value: fmtMicron(-minClear), sub: "es − EI", hl: true });
    } else {
      tiles.push({ label: t("최대 틈새"), value: fmtMicron(maxClear), sub: "ES − ei", hl: true });
      tiles.push({ label: t("최대 억지량"), value: fmtMicron(-minClear), sub: "es − EI", hl: true });
    }
    $("isoTiles").innerHTML = tiles.map(function (t) {
      return '<div class="result-tile' + (t.hl ? ' hl' : '') + '"><div class="rt-label">' + t.label + '</div><div class="rt-value">' + t.value + ' <small>' + t.sub + '</small></div></div>';
    }).join("");

    var calcLine;
    if (typeKey === "clearance") {
      calcLine = t("최소 틈새 = EI − es = ({ei}) − ({es}) = {min} ≥ 0 → 틈새 끼워맞춤<br>최대 틈새 = ES − ei = ({ES}) − ({ei}) = {max}", { ei: fmtNum(EIh), es: fmtNum(es), min: fmtMicron(minClear), ES: fmtNum(ESh), max: fmtMicron(maxClear) });
    } else if (typeKey === "interference") {
      calcLine = t("최소 억지 = ei − ES = ({ei}) − ({ES}) = {min} > 0 → 억지 끼워맞춤<br>최대 억지 = es − EI = ({es}) − ({EI}) = {max}", { ei: fmtNum(ei), ES: fmtNum(ESh), min: fmtMicron(ei - ESh), es: fmtNum(es), EI: fmtNum(EIh), max: fmtMicron(es - EIh) });
    } else {
      calcLine = t("최소 틈새 = EI − es = {min} (< 0), 최대 틈새 = ES − ei = {max} (> 0) → 중간 끼워맞춤<br>최대 억지 = es − EI = {i}, 최대 틈새 = ES − ei = {c}", { min: fmtMicron(minClear), max: fmtMicron(maxClear), i: fmtMicron(es - EIh), c: fmtMicron(maxClear) });
    }

    $("isoFormula").innerHTML =
      '<div class="formula-title">' + t("계산 과정 (ISO 286, 단위 µm)") + '</div>' +
      t("치수 구간: {range} mm", { range: t(ISO_RANGES[idx].label) }) + "<br>" +
      t("구멍 H{grade}: EI = {EI}, ES = {ES} (IT{grade} = {it} µm)", { grade: holeGrade, EI: fmtNum(EIh), ES: fmtMicron(ESh), it: holeIT }) + "<br>" +
      t("축 {letter}{grade}: es = {es}, ei = {ei} (IT{grade} = {it} µm)", { letter: shaftLetter, grade: shaftGrade, es: fmtMicron(es), ei: fmtMicron(ei), it: shaftIT }) + "<br>" +
      calcLine;

    // IT 기본 공차 표 (선택 등급 강조)
    $("isoItTitle").textContent = t("이 치수 구간({range} mm)의 IT 기본 공차 (µm)", { range: t(ISO_RANGES[idx].label) });
    $("isoItBody").innerHTML = "<tr>" + Object.keys(IT).map(function (k) {
      var val = IT[k][idx];
      var on = k === gradeSel;
      return '<td class="r"' + (on ? ' style="background:#fff4e5;font-weight:800;color:#9a5000;"' : '') + '>' + val + '</td>';
    }).join("") + "</tr>";
  }

  function bindIso() {
    $("isoNominal").addEventListener("input", computeIso);
    $("isoFit").addEventListener("change", computeIso);
    $("isoGrade").addEventListener("change", computeIso);
    document.querySelectorAll(".chip[data-iso]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var p = chip.getAttribute("data-iso").split("|");
        $("isoNominal").value = p[0];
        $("isoFit").value = p[1];
        computeIso();
      });
    });
  }

  /* =========================================================
     ④ 판재·환봉·파이프 재질별 중량
     ========================================================= */
  var MATERIALS = [
    { key: "SS400",   name: "SS400 (일반구조용 탄소강)", density: 7.85, use: "판재·형강·브래킷" },
    { key: "S45C",    name: "S45C (기계구조용 탄소강)", density: 7.85, use: "축·기어·치공구" },
    { key: "SCM440",  name: "SCM440 (크롬몰리브덴강)", density: 7.85, use: "고강도 축·볼트" },
    { key: "SUS304",  name: "SUS304 (오스테나이트 스테인리스)", density: 7.93, use: "식품·위생·외장" },
    { key: "SUS316",  name: "SUS316 (몰리브덴 스테인리스)", density: 7.98, use: "해수·화학 배관" },
    { key: "AL6061",  name: "AL6061 (알루미늄 합금)", density: 2.70, use: "브래킷·프레임·가공품" },
    { key: "AL5052",  name: "AL5052 (알루미늄 합금)", density: 2.68, use: "판금·덕트·커버" },
    { key: "AL7075",  name: "AL7075 (고강도 알루미늄)", density: 2.81, use: "항공·경량 구조" },
    { key: "C3604",   name: "C3604 (쾌삭 황동)", density: 8.50, use: "밸브·피팅·가공품" },
    { key: "C1100",   name: "C1100 (무산소동)", density: 8.96, use: "전극·전도체" },
    { key: "FC250",   name: "FC250 (회주철)", density: 7.20, use: "베드·하우징" },
    { key: "Ti-6Al-4V", name: "Ti-6Al-4V (티타늄 합금)", density: 4.43, use: "경량 고강도 부품" },
    { key: "POM",     name: "POM (폴리아세탈)", density: 1.41, use: "베어링·롤러·부품" },
    { key: "MC나일론", name: "MC 나일론", density: 1.14, use: "가이드·마모판" },
    { key: "PTFE",    name: "PTFE (테프론)", density: 2.20, use: "패킹·씰" },
    { key: "아크릴",  name: "아크릴 (PMMA)", density: 1.19, use: "커버·표시판" },
    { key: "CUSTOM",  name: "직접 입력 (밀도 직접 지정)", density: null, use: "기타 재질" }
  ];

  var weightShape = "plate";

  function materialOptionText(m) {
    return t(m.name) + (m.density !== null ? " — " + m.density.toFixed(2) + " g/cm³" : "");
  }

  function renderDensityTable() {
    var dtable = $("densityTable");
    dtable.innerHTML = MATERIALS.filter(function (m) { return m.density !== null; }).map(function (m) {
      return "<tr" + (m.key === "SS400" ? ' class="hit"' : '') + "><td><strong>" + (/[\uac00-\ud7a3]/.test(m.key) ? t(m.key) : m.key) + "</strong></td><td>" + t(m.name) + "</td><td class=\"r\">" + m.density.toFixed(2) + "</td><td>" + t(m.use) + "</td></tr>";
    }).join("");
  }

  function initWeightUI() {
    var sel = $("weightMaterial");
    sel.innerHTML = "";
    MATERIALS.forEach(function (m) {
      var opt = document.createElement("option");
      opt.value = m.key;
      opt.textContent = materialOptionText(m);
      sel.appendChild(opt);
    });
    sel.value = "SS400";
    sel.addEventListener("change", function () {
      $("customDensityField").hidden = sel.value !== "CUSTOM";
      calcWeight();
    });

    renderDensityTable();

    $("shapeBtns").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-shape]");
      if (!btn) return;
      weightShape = btn.getAttribute("data-shape");
      $("shapeBtns").querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      ["plate", "rod", "pipe"].forEach(function (s) {
        var el = $("shape-" + s);
        if (el) el.hidden = s !== weightShape;
      });
      calcWeight();
    });

    $("pipePreset").addEventListener("change", function () {
      var v = $("pipePreset").value;
      if (!v) return;
      var p = v.split("|");
      $("pipeOD").value = p[0];
      $("pipeT").value = p[1];
      calcWeight();
    });

    ["plateW", "plateL", "plateT", "plateQty", "rodD", "rodL", "rodQty", "pipeOD", "pipeT", "pipeL", "pipeQty", "customDensity"].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener("input", calcWeight);
    });
  }

  function getDensity() {
    var key = $("weightMaterial").value;
    var m = MATERIALS.filter(function (x) { return x.key === key; })[0];
    if (!m) return { density: 0, name: "—" };
    if (m.density !== null) return { density: m.density, name: m.name };
    var c = parseVal($("customDensity"));
    return { density: isFinite(c) && c > 0 ? c : 0, name: "직접 입력" };
  }

  function calcWeight() {
    var mat = getDensity();
    var dens = mat.density;
    var warn = $("weightWarn");
    warn.hidden = true;
    warn.textContent = "";

    var area = 0;      // mm²
    var vol = 0;       // cm³ (1개당)
    var qty = 1;
    var shapeLabel = "";
    var formulaLines = [];
    var tiles = [];
    var kgPerM = null;
    var areaM2 = null;
    var dimText = "";

    if (weightShape === "plate") {
      var W = positiveOrZero(parseVal($("plateW")));
      var L = positiveOrZero(parseVal($("plateL")));
      var T = positiveOrZero(parseVal($("plateT")));
      qty = Math.max(1, Math.floor(positiveOrZero(parseVal($("plateQty"))) || 1));
      area = W * L;
      vol = (W * L * T) / 1000;
      areaM2 = (W * L) / 1000000;
      shapeLabel = t("판재");
      dimText = t("{dims} mm × {qty}개", { dims: fmtNum(W) + " × " + fmtNum(L) + " × " + fmtNum(T), qty: qty });
      formulaLines.push(t("단면적(면적) = {w} × {l} = {area} mm² ({m2} m²)", { w: fmtNum(W), l: fmtNum(L), area: fmtNum(area), m2: fmtNum(areaM2, 5) }));
      formulaLines.push(t("부피 = {w} × {l} × {t} ÷ 1,000 = {vol} cm³", { w: fmtNum(W), l: fmtNum(L), t: fmtNum(T), vol: fmtNum(vol) }));
      tiles.push({ label: t("면적 (1개)"), value: fmtNum(areaM2, 5) + " <small>m²</small>" });
    } else if (weightShape === "rod") {
      var D = positiveOrZero(parseVal($("rodD")));
      var Lr = positiveOrZero(parseVal($("rodL")));
      qty = Math.max(1, Math.floor(positiveOrZero(parseVal($("rodQty"))) || 1));
      area = Math.PI * D * D / 4;
      vol = area * Lr / 1000;
      kgPerM = area * dens / 1000;
      shapeLabel = t("환봉");
      dimText = t("Ø{d} × {l} mm × {qty}개", { d: fmtNum(D), l: fmtNum(Lr), qty: qty });
      formulaLines.push(t("단면적 = π × {d}² ÷ 4 = {area} mm²", { d: fmtNum(D), area: fmtNum(area) }));
      formulaLines.push(t("부피 = {area} × {l} ÷ 1,000 = {vol} cm³", { area: fmtNum(area), l: fmtNum(Lr), vol: fmtNum(vol) }));
      tiles.push({ label: t("단면적"), value: fmtNum(area) + " <small>mm²</small>" });
    } else {
      var OD = positiveOrZero(parseVal($("pipeOD")));
      var thk = positiveOrZero(parseVal($("pipeT")));
      var Lp = positiveOrZero(parseVal($("pipeL")));
      qty = Math.max(1, Math.floor(positiveOrZero(parseVal($("pipeQty"))) || 1));
      var ID = OD - 2 * thk;
      if (OD > 0 && ID <= 0) {
        warn.hidden = false;
        warn.textContent = t("두께가 외경의 절반 이상입니다. 외경과 두께를 다시 확인해 주세요.");
        ID = 0;
      }
      area = Math.PI * (OD * OD - Math.max(ID, 0) * Math.max(ID, 0)) / 4;
      vol = area * Lp / 1000;
      kgPerM = area * dens / 1000;
      shapeLabel = t("파이프");
      dimText = t("외경 {od} × t {t} (내경 {id}) × {l} mm × {qty}개", { od: fmtNum(OD), t: fmtNum(thk), id: fmtNum(Math.max(ID, 0)), l: fmtNum(Lp), qty: qty });
      formulaLines.push(t("단면적 = π × ({od}² − {id}²) ÷ 4 = {area} mm²", { od: fmtNum(OD), id: fmtNum(Math.max(ID, 0)), area: fmtNum(area) }));
      formulaLines.push(t("부피 = {area} × {l} ÷ 1,000 = {vol} cm³", { area: fmtNum(area), l: fmtNum(Lp), vol: fmtNum(vol) }));
      tiles.push({ label: t("단면적"), value: fmtNum(area) + " <small>mm²</small>" });
    }

    var unitW = vol * dens / 1000;      // kg
    var totalW = unitW * qty;

    if (dens <= 0) {
      warn.hidden = false;
      warn.textContent = t("재질의 밀도를 확인해 주세요. 직접 입력 밀도는 0보다 커야 합니다.");
    }

    $("weightUnit").textContent = fmtNum(unitW, 6);
    $("weightHeroSub").textContent = shapeLabel + " · " + t(mat.name).split(" ")[0] + " (" + fmtNum(dens, 4) + " g/cm³) · " + dimText;

    var outTiles = tiles.slice();
    outTiles.push({ label: t("1개 부피"), value: fmtNum(vol) + " <small>cm³</small>" });
    if (kgPerM !== null) {
      outTiles.push({ label: t("길이당 중량"), value: fmtNum(kgPerM) + " <small>kg/m</small>" });
    }
    outTiles.push({ label: t("총 중량 ({qty}개)", { qty: qty }), value: fmtNum(totalW, 6) + " <small>kg</small>", hl: true });
    outTiles.push({ label: t("총 부피 ({qty}개)", { qty: qty }), value: fmtNum(vol * qty) + " <small>cm³</small>" });

    $("weightTiles").innerHTML = outTiles.map(function (tl) {
      return '<div class="result-tile' + (tl.hl ? ' hl' : '') + '"><div class="rt-label">' + tl.label + '</div><div class="rt-value">' + tl.value + '</div></div>';
    }).join("");

    formulaLines.push(t("1개 중량 = {vol} cm³ × {dens} g/cm³ ÷ 1,000 = {w} kg", { vol: fmtNum(vol), dens: fmtNum(dens, 4), w: fmtNum(unitW, 6) }));
    if (qty > 1) formulaLines.push(t("총 중량 = {w} kg × {qty}개 = {total} kg", { w: fmtNum(unitW, 6), qty: qty, total: fmtNum(totalW, 6) }));
    $("weightFormula").innerHTML = '<div class="formula-title">' + t("계산 과정 (부피 cm³ × 밀도 g/cm³ ÷ 1,000 = kg)") + '</div>' + formulaLines.join("<br>");

    // 밀도표 강조
    document.querySelectorAll("#densityTable tr").forEach(function (tr, i) {
      var list = MATERIALS.filter(function (m) { return m.density !== null; });
      tr.classList.toggle("hit", list[i] && list[i].key === $("weightMaterial").value);
    });
  }

  function refreshWeightTexts() {
    var sel = $("weightMaterial");
    var cur = sel.value;
    for (var i = 0; i < sel.options.length && i < MATERIALS.length; i++) {
      sel.options[i].textContent = materialOptionText(MATERIALS[i]);
    }
    sel.value = cur;
    renderDensityTable();
    calcWeight();
  }

  /* =========================================================
     초기화
     ========================================================= */
  function rerenderLang() {
    renderUnitSelect(unitCat, true);
    calcUnits();
    refreshScrewTexts();
    computeIso();
    refreshWeightTexts();
  }

  function init() {
    bindTabs();
    bindUnits();
    renderUnitSelect("length");
    calcUnits();
    initScrewUI();
    bindIso();
    computeIso();
    initWeightUI();
    calcWeight();
    if (window.RTTP_I18N) window.RTTP_I18N.onChange(rerenderLang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
