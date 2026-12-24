/* =========================================================
   RTTP i18n runtime — 한/영 자동 전환 (의존성 없음)
   우선순위: ?lang=ko|en  >  localStorage('rttp_lang')  >  navigator.language
   사용: t('한국어 원문', {변수})  /  RTTP_I18N.setLang('en')
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "rttp_lang";
  var DICT = {
"기계설계 현장 계산기": "Mechanical Design Calculators",
"계산기": "Calculators",
"공식·현장 팁": "Formulas & Tips",
"소개": "About",
"문의": "Contact",
"무료 · 설치 없음 · 100% 브라우저 계산": "Free · No install · 100% in-browser calculation",
"기계설계·현장 단위·볼트/공차 계산기": "Mechanical Design, Shop Units & Bolt/Tolerance Calculators",
"현장과 설계실에서 가장 자주 찾는 4가지 계산을 한 페이지에 모았습니다. 단위 변환, 미터 나사(M3~M30) 규격과 탭 드릴, ISO IT 공차·끼워맞춤, 재질별 판재·환봉·파이프 중량을 바로 계산하세요.": "Four calculations that shops and design offices reach for most often, all on one page. Convert units, look up metric thread (M3–M30) sizes and tap drills, check ISO IT tolerances and fits, and calculate the weight of plate, round bar and pipe by material — right away.",
"① 길이·압력·토크·출력 단위 변환": "① Length, pressure, torque & power unit converter",
"② 미터 나사 M3~M30 치수표": "② Metric thread M3–M30 dimension chart",
"③ ISO IT 공차·끼워맞춤 계산": "③ ISO IT tolerance & fit calculator",
"④ 판재·환봉·파이프 중량 계산": "④ Plate, round bar & pipe weight calculator",
"단위 변환": "Unit Converter",
"미터 나사 규격": "Metric Threads",
"ISO 공차·끼워맞춤": "ISO Tolerance & Fit",
"재질별 중량": "Material Weight",
"① 길이·압력·토크·출력 단위 변환기": "① Length, Pressure, Torque & Power Unit Converter",
"길이": "Length",
"압력": "Pressure",
"토크": "Torque",
"출력": "Power",
"변환할 값": "Value to convert",
"입력 단위": "Input unit",
"② 미터 나사(M3~M30) 규격·탭 드릴·육각볼트 치수": "② Metric Thread (M3–M30) Sizes, Tap Drills & Hex Bolt Dimensions",
"미터 보통나사(굵은나사) 기준": "Based on metric coarse thread",
"규격 빠른 조회": "Quick size lookup",
"규격 검색": "Search sizes",
"표의 행을 클릭해도 위 상세 조회가 바뀝니다.": "Clicking a row in the table also updates the detail lookup above.",
"규격": "Size",
"표준 피치": "Standard pitch",
"탭 드릴": "Tap drill",
"보통 구멍": "Medium clearance hole",
"거친 구멍": "Coarse clearance hole",
"육각볼트": "Hex bolt",
"대변 (mm)": "Across flats (mm)",
"육각 머리": "Hex head",
"높이 (mm)": "Height (mm)",
"육각 너트": "Hex nut",
"육각 소켓": "Hex socket",
"렌치 (mm)": "Key (mm)",
"※ 탭 드릴 = 호칭 − 피치(일반강·알루미늄 기준). 육각볼트 치수는 ISO 4014/4032(구 DIN 931/933) 기준이며, 구 KS 규격은 대변이 1~2mm 큰 경우가 있습니다. 육각 소켓 렌치는 DIN 912 기준입니다. 스테인리스·고강도 재질은 탭 제조사 권장 드릴을 확인하세요.": "※ Tap drill = nominal diameter − pitch (for mild steel and aluminium). Hex bolt dimensions follow ISO 4014/4032 (formerly DIN 931/933); older KS sizes can have across-flats dimensions 1–2 mm larger. Hex socket keys follow DIN 912. For stainless and high-strength materials, check the tap manufacturer's recommended drill size.",
"③ ISO IT 기본 공차 · 끼워맞춤 계산기": "③ ISO IT Fundamental Tolerance & Fit Calculator",
"ISO 286 · 구멍 기준(H) 끼워맞춤": "ISO 286 · Hole-basis (H) fits",
"호칭 치수 (mm)": "Nominal size (mm)",
"끼워맞춤 (구멍 / 축)": "Fit (hole / shaft)",
"H7/h6 — 기준 끼워맞춤(틈새 0~)": "H7/h6 — Basic clearance fit (0 min)",
"H7/g6 — 미끄럼 끼워맞춤": "H7/g6 — Sliding fit",
"H7/f7 — 헐거운 끼워맞춤": "H7/f7 — Loose running fit",
"H7/e8 — 매우 헐거운 끼워맞춤": "H7/e8 — Very loose fit",
"H7/js6 — 중간 끼워맞춤": "H7/js6 — Transition fit",
"H7/k6 — 중간 끼워맞춤(경미)": "H7/k6 — Transition fit (light)",
"H7/m6 — 중간 끼워맞춤(약간 억지)": "H7/m6 — Transition fit (slight interference)",
"H7/n6 — 억지 끼워맞춤(경압입)": "H7/n6 — Interference fit (light press)",
"H7/p6 — 억지 끼워맞춤(압입)": "H7/p6 — Interference fit (press)",
"H8/h9 — 헐거운 기준 끼워맞춤": "H8/h9 — Loose basic clearance fit",
"H8/f7 — 헐거운 끼워맞춤": "H8/f7 — Loose running fit",
"기본 공차 등급 (IT)": "Tolerance grade (IT)",
"자주 쓰는 예:": "Common examples:",
"끼워맞춤": "Fit",
"이 치수의 IT 기본 공차 (µm)": "IT fundamental tolerances for this size (µm)",
"※ ISO 286-1/2 공차표 기준(0.5~500mm 구간). µm = 0.001mm. js는 ±IT/2 대칭 공차입니다. 실제 도면·가공 전에는 KS B ISO 286 원문 표와 대조하세요.": "※ Based on ISO 286-1/2 tolerance tables (0.5–500 mm range). µm = 0.001 mm. js is a symmetric ±IT/2 tolerance. Before actual drawings or machining, compare with the original KS B ISO 286 tables.",
"④ 판재·환봉·파이프 재질별 중량 계산기": "④ Plate, Round Bar & Pipe Weight Calculator by Material",
"SS400 · SUS304 · AL6061 외": "SS400 · SUS304 · AL6061 and more",
"판재 (평판)": "Plate (flat)",
"환봉 (원형봉)": "Round bar",
"파이프 (배관)": "Pipe",
"재질 (밀도)": "Material (density)",
"직접 입력 밀도": "Custom density",
"가로": "Width",
"세로(길이)": "Length",
"두께": "Thickness",
"수량": "Quantity",
"(개)": "(pcs)",
"지름": "Diameter",
"호칭경 빠른 선택 (SGP 참고값)": "Quick nominal pipe size (SGP reference)",
"직접 입력": "Enter manually",
"15A (외경 21.7 × t 2.8)": "15A (OD 21.7 × t 2.8)",
"20A (외경 27.2 × t 2.8)": "20A (OD 27.2 × t 2.8)",
"25A (외경 34.0 × t 3.2)": "25A (OD 34.0 × t 3.2)",
"32A (외경 42.7 × t 3.2)": "32A (OD 42.7 × t 3.2)",
"40A (외경 48.6 × t 3.5)": "40A (OD 48.6 × t 3.5)",
"50A (외경 60.5 × t 3.8)": "50A (OD 60.5 × t 3.8)",
"65A (외경 76.3 × t 4.2)": "65A (OD 76.3 × t 4.2)",
"80A (외경 89.1 × t 4.2)": "80A (OD 89.1 × t 4.2)",
"100A (외경 114.3 × t 4.5)": "100A (OD 114.3 × t 4.5)",
"외경": "Outer diameter",
"1개당 중량": "Weight per piece",
"재질별 밀도 참고표 (g/cm³)": "Density reference table by material (g/cm³)",
"재질": "Material",
"기호/규격": "Grade / standard",
"밀도 (g/cm³)": "Density (g/cm³)",
"주요 용도": "Typical use",
"※ 밀도는 대표값이며 합금 성분·제조사·제품 두께에 따라 ±1~2% 차이가 있습니다. 파이프 호칭경 치수는 KS D 3507 SGP 배관 기준 참고값입니다.": "※ Densities are typical values and may vary by ±1–2% with alloy composition, manufacturer and product thickness. Nominal pipe sizes are reference values based on KS D 3507 SGP pipe.",
"계산기별 공식과 현장 팁": "Formulas & Shop Tips by Calculator",
"각 계산기가 어떤 공식을 쓰는지, 현장에서 무엇을 주의해야 하는지 정리했습니다.": "What formula each calculator uses and what to watch for on the shop floor.",
"단위 변환 핵심 값": "Key unit conversion values",
"1 MPa = 10 bar = 10.197 kgf/cm² = 145.038 psi. 1 kgf·m = 9.80665 N·m. 1 PS = 0.7355 kW. 헷갈리는 기준값만 정리했습니다.": "1 MPa = 10 bar = 10.197 kgf/cm² = 145.038 psi. 1 kgf·m = 9.80665 N·m. 1 PS = 0.7355 kW. Just the reference values that are easy to mix up.",
"자세히 보기 →": "Read more →",
"미터 나사·탭 드릴": "Metric threads & tap drills",
"탭 드릴 ≈ 호칭 − 피치. M6 → 5.0mm, M8 → 6.8mm, M10 → 8.5mm. 스테인리스는 0.05~0.1mm 큰 드릴과 윤활이 탭 파손을 줄입니다.": "Tap drill ≈ nominal − pitch. M6 → 5.0 mm, M8 → 6.8 mm, M10 → 8.5 mm. For stainless steel, a drill 0.05–0.1 mm larger plus lubrication reduces tap breakage.",
"ISO 공차 읽는 법": "How to read ISO tolerances",
"H7/g6에서 H는 구멍 기준, 7은 구멍 공차 등급, g는 축 기본 편차, 6은 축 공차 등급입니다. H7은 아래 편차가 0인 구멍입니다.": "In H7/g6, H is the hole basis, 7 the hole tolerance grade, g the shaft fundamental deviation and 6 the shaft tolerance grade. H7 is a hole whose lower deviation is 0.",
"중량 계산과 발주": "Weight calculation & ordering",
"중량(kg) = 부피(cm³) × 밀도 ÷ 1000. 판재는 가로×세로×두께, 환봉은 π/4×d²×L. 발주 시 재고 오차 1~2%와 절단 손실을 더해 잡습니다.": "Weight (kg) = volume (cm³) × density ÷ 1000. Plate: width × length × thickness; round bar: π/4 × d² × L. When ordering, add 1–2% for stock tolerance plus cutting loss.",
"자주 묻는 질문 (FAQ)": "Frequently Asked Questions (FAQ)",
"MPa와 bar, kgf/cm²는 어떻게 변환하나요?": "How do I convert between MPa, bar and kgf/cm²?",
"1 MPa = 10 bar = 약 10.197 kgf/cm²입니다. 반대로 1 bar = 0.1 MPa, 1 kgf/cm² = 0.0980665 MPa입니다. 현장에서 흔히 쓰는 100 kgf/cm²는 약 9.81 MPa입니다.": "1 MPa = 10 bar ≈ 10.197 kgf/cm². Conversely, 1 bar = 0.1 MPa and 1 kgf/cm² = 0.0980665 MPa. The common shop value of 100 kgf/cm² is about 9.81 MPa.",
"탭 드릴 직경은 어떻게 정하나요?": "How do I choose a tap drill diameter?",
"일반적으로 탭 드릴 직경 = 나사 호칭 − 피치입니다. 예를 들어 M8(피치 1.25)은 8 − 1.25 = 6.75mm이므로 6.8mm 드릴을 사용합니다. 스테인리스나 고강도 재질은 탭 파손을 줄이기 위해 0.05~0.1mm 큰 드릴을 쓰기도 하며, 정밀한 값은 탭 제조사 카탈로그를 확인하세요.": "In general, tap drill diameter = nominal thread size − pitch. For example, M8 (pitch 1.25) gives 8 − 1.25 = 6.75 mm, so you use a 6.8 mm drill. For stainless or high-strength materials, a drill 0.05–0.1 mm larger is sometimes used to reduce tap breakage; check the tap maker's catalogue for exact values.",
"H7/g6와 H7/h6는 어떤 차이가 있나요?": "What is the difference between H7/g6 and H7/h6?",
"둘 다 구멍이 H7인 틈새 끼워맞춤입니다. H7/h6는 축의 최대 치수가 호칭 치수와 같아 최소 틈새가 0인 반면, H7/g6는 축을 더 작게 가공해 항상 약간의 틈새가 생기며 손으로 조립·분해하기 쉬운 미끄럼 끼워맞춤입니다.": "Both are clearance fits with an H7 hole. In H7/h6 the maximum shaft size equals the nominal size, so the minimum clearance is 0; in H7/g6 the shaft is made smaller, so there is always a small clearance — a sliding fit that is easy to assemble and take apart by hand.",
"IT 공차란 무엇이고 IT7은 어떤 의미인가요?": "What is an IT tolerance, and what does IT7 mean?",
"IT(International Tolerance) 등급은 ISO 286에서 정한 기본 공차 등급으로, 같은 호칭 치수에서 IT5부터 IT12까지 갈수록 공차 폭이 커집니다. IT7은 일반 기계 가공에서 흔히 쓰는 정밀도이며, 호칭 치수 30mm 기준 IT7 공차는 21µm입니다.": "IT (International Tolerance) grades are the fundamental tolerance grades defined in ISO 286; for a given nominal size the tolerance zone widens from IT5 up to IT12. IT7 is the precision commonly used in general machining; at a nominal size of 30 mm, the IT7 tolerance is 21 µm.",
"판재·환봉·파이프 중량은 어떻게 계산하나요?": "How do I calculate the weight of plate, round bar and pipe?",
"부피(cm³) × 밀도(g/cm³) ÷ 1000 = 중량(kg)입니다. 판재는 가로×세로×두께(mm³)를 1000으로 나눠 cm³로 만들고, 환봉은 π×지름²÷4×길이, 파이프는 π×(외경²−내경²)÷4×길이로 부피를 구합니다.": "Volume (cm³) × density (g/cm³) ÷ 1000 = weight (kg). For plate, divide width × length × thickness (mm³) by 1000 to get cm³; for round bar use π × diameter² ÷ 4 × length; for pipe use π × (OD² − ID²) ÷ 4 × length.",
"계산 결과를 실제 발주나 도면에 그대로 써도 되나요?": "Can I use these results directly for real orders or drawings?",
"이 도구의 값은 일반적으로 널리 쓰이는 규격표와 공식을 바탕으로 한 참고용 계산입니다. 실제 설계·발주·가공 전에는 KS/ISO 규격 원문, KS B ISO 286 공차표, 자재 카탈로그와 도면 요구 공차를 반드시 확인하세요.": "The values from this tool are reference calculations based on widely used standards tables and formulas. Before actual design, ordering or machining, always check the original KS/ISO standards, the KS B ISO 286 tolerance tables, material catalogues and the tolerances required by the drawing.",
"입력한 값이 서버로 전송되나요?": "Is the data I enter sent to a server?",
"아니요. 모든 계산은 이용자의 브라우저 안에서만 처리되며 어떤 값도 서버로 전송되지 않습니다.": "No. All calculations are processed only inside your browser, and no value is sent to a server.",
"브라우저에서 바로 쓰는 무료 기계설계·현장 계산 도구": "Free mechanical design and shop calculators that run right in your browser",
"개인정보처리방침": "Privacy Policy",
"본 사이트의 계산 결과는 일반적인 규격표와 공식을 바탕으로 한 참고 자료이며, 실제 설계·가공·발주 시에는 KS/ISO 규격 원문과 제조사 카탈로그를 확인하세요. 모든 계산은 이용자의 브라우저에서만 처리됩니다.": "Results on this site are reference values based on common standards tables and formulas. Before actual design, machining or ordering, check the original KS/ISO standards and manufacturer catalogues. All calculations are processed only in your browser.",
"© 2026 기계설계 현장 계산기 · 본 사이트는 Google AdSense 광고를 게재할 수 있습니다.": "© 2026 Mechanical Design Calculators · This site may display Google AdSense ads.",
"주요 메뉴": "Main menu",
"계산기 선택": "Select calculator",
"단위 종류": "Unit type",
"값을 입력하세요": "Enter a value",
"검색: M8, 10, 6.8 …": "Search: M8, 10, 6.8 …",
"형상 선택": "Select shape",
"바닥글 메뉴": "Footer menu",
"길이 기준값": "Length reference values",
"1 inch = 25.4 mm, 1 ft = 304.8 mm = 12 in, 1 yd = 0.9144 m, 1 mile = 1,609.344 m. 기준 단위는 미터(m)입니다.": "1 inch = 25.4 mm, 1 ft = 304.8 mm = 12 in, 1 yd = 0.9144 m, 1 mile = 1,609.344 m. The base unit is the metre (m).",
"압력 기준값": "Pressure reference values",
"1 MPa = 10 bar = 10.1972 kgf/cm² = 145.038 psi = 9.86923 atm. 1 kgf/cm² = 98,066.5 Pa, 1 bar = 100,000 Pa, 1 atm = 101,325 Pa. 기준 단위는 파스칼(Pa)입니다.": "1 MPa = 10 bar = 10.1972 kgf/cm² = 145.038 psi = 9.86923 atm. 1 kgf/cm² = 98,066.5 Pa, 1 bar = 100,000 Pa, 1 atm = 101,325 Pa. The base unit is the pascal (Pa).",
"토크 기준값": "Torque reference values",
"1 kgf·m = 9.80665 N·m, 1 kgf·cm = 0.0980665 N·m, 1 lbf·ft = 1.35582 N·m, 1 lbf·in = 0.112985 N·m. 기준 단위는 뉴턴미터(N·m)입니다.": "1 kgf·m = 9.80665 N·m, 1 kgf·cm = 0.0980665 N·m, 1 lbf·ft = 1.35582 N·m, 1 lbf·in = 0.112985 N·m. The base unit is the newton-metre (N·m).",
"출력 기준값": "Power reference values",
"1 PS(미터마력) = 735.49875 W, 1 hp(영국마력) = 745.69987 W, 1 kW = 1.34102 hp = 1.35962 PS, 1 kgf·m/s = 9.80665 W, 1 kcal/h = 1.163 W, 1 BTU/h = 0.293071 W. 기준 단위는 와트(W)입니다.": "1 PS (metric hp) = 735.49875 W, 1 hp (imperial hp) = 745.69987 W, 1 kW = 1.34102 hp = 1.35962 PS, 1 kgf·m/s = 9.80665 W, 1 kcal/h = 1.163 W, 1 BTU/h = 0.293071 W. The base unit is the watt (W).",
"밀리미터": "Millimeter",
"센티미터": "Centimeter",
"미터": "Meter",
"킬로미터": "Kilometer",
"인치 (inch)": "Inch (in)",
"피트 (foot)": "Foot (ft)",
"야드 (yard)": "Yard (yd)",
"마일 (mile)": "Mile (mi)",
"메가파스칼": "Megapascal",
"킬로파스칼": "Kilopascal",
"파스칼": "Pascal",
"바 (bar)": "Bar",
"킬로그램포스 매 제곱센티미터": "Kilogram-force per square centimeter",
"제곱인치당 파운드 (psi)": "Pound per square inch (psi)",
"표준대기압": "Standard atmosphere",
"수은주 밀리미터 (Torr)": "Millimeter of mercury (Torr)",
"수주 밀리미터": "Millimeter of water",
"뉴턴미터": "Newton-meter",
"뉴턴밀리미터": "Newton-millimeter",
"킬로그램포스미터": "Kilogram-force meter",
"킬로그램포스센티미터": "Kilogram-force centimeter",
"파운드포스피트": "Pound-force foot",
"파운드포스인치": "Pound-force inch",
"와트": "Watt",
"킬로와트": "Kilowatt",
"메가와트": "Megawatt",
"미터마력 (PS)": "Metric horsepower (PS)",
"영국마력 (hp)": "Mechanical horsepower (hp)",
"킬로그램포스미터 매초": "Kilogram-force meter per second",
"킬로칼로리 매시": "Kilocalorie per hour",
"BTU 매시": "BTU per hour",
"{size} (피치 {pitch}mm · 탭 드릴 {tap}mm)": "{size} (pitch {pitch} mm · tap drill {tap} mm)",
"규격 (호칭)": "Size (nominal)",
"탭 드릴 직경": "Tap drill diameter",
"보통 구멍 (ISO 273)": "Medium clearance hole (ISO 273)",
"육각볼트 대변": "Hex bolt across flats",
"육각 머리 높이": "Hex head height",
"육각 너트 높이": "Hex nut height",
"육각 소켓 렌치": "Hex socket key",
"검색 결과가 없습니다.": "No matching results.",
"0.5 초과 ~ 3": "over 0.5 to 3",
"3 초과 ~ 6": "over 3 to 6",
"6 초과 ~ 10": "over 6 to 10",
"10 초과 ~ 18": "over 10 to 18",
"18 초과 ~ 30": "over 18 to 30",
"30 초과 ~ 50": "over 30 to 50",
"50 초과 ~ 80": "over 50 to 80",
"80 초과 ~ 120": "over 80 to 120",
"120 초과 ~ 180": "over 120 to 180",
"180 초과 ~ 250": "over 180 to 250",
"250 초과 ~ 315": "over 250 to 315",
"315 초과 ~ 400": "over 315 to 400",
"400 초과 ~ 500": "over 400 to 500",
"기준 끼워맞춤 (최소 틈새 0)": "Basic clearance fit (0 minimum clearance)",
"미끄럼 끼워맞춤": "Sliding fit",
"헐거운 끼워맞춤": "Loose running fit",
"매우 헐거운 끼워맞춤": "Very loose fit",
"중간 끼워맞춤 (대칭 축)": "Transition fit (symmetric shaft)",
"중간 끼워맞춤 (경미한 억지)": "Transition fit (slight interference)",
"중간 끼워맞춤 (약한 억지)": "Transition fit (light interference)",
"억지 끼워맞춤 (경압입)": "Interference fit (light press)",
"억지 끼워맞춤 (압입)": "Interference fit (press)",
"헐거운 기준 끼워맞춤": "Loose basic clearance fit",
"호칭 치수는 0.5mm 이상 500mm 이하로 입력해 주세요. (ISO 286 표 범위)": "Enter a nominal size between 0.5 mm and 500 mm (ISO 286 table range).",
"선택한 끼워맞춤({fit})의 축 기본 편차표는 Ø250mm 이하 구간만 제공합니다. 더 큰 치수는 KS B ISO 286 원문 표를 확인하세요.": "The shaft fundamental deviation table for the selected fit ({fit}) is provided only up to Ø250 mm. For larger sizes, check the original KS B ISO 286 tables.",
"k 축의 기본 편차는 일반적으로 IT4~IT7 등급에 적용됩니다. 결과는 참고용으로만 사용하세요.": "The fundamental deviation for a k shaft normally applies to grades IT4–IT7. Use the result for reference only.",
"지원하지 않는 축 기호입니다.": "Unsupported shaft symbol.",
"틈새 끼워맞춤": "Clearance fit",
"억지 끼워맞춤": "Interference fit",
"중간 끼워맞춤": "Transition fit",
"최소 틈새 {min} ~ 최대 틈새 {max}": "Min clearance {min} – max clearance {max}",
"최소 억지 {min} ~ 최대 억지 {max}": "Min interference {min} – max interference {max}",
"최대 틈새 {c} / 최대 억지 {i}": "Max clearance {c} / max interference {i}",
"{desc} · 치수 구간 {range} mm": "{desc} · size range {range} mm",
"구멍 H{grade} 최소": "Hole H{grade} min",
"구멍 H{grade} 최대": "Hole H{grade} max",
"축 {letter}{grade} 최소": "Shaft {letter}{grade} min",
"축 {letter}{grade} 최대": "Shaft {letter}{grade} max",
"최소 틈새": "Min clearance",
"최대 틈새": "Max clearance",
"최소 억지량": "Min interference",
"최대 억지량": "Max interference",
"최소 억지": "Min interference",
"최대 억지": "Max interference",
"최소 틈새 = EI − es = ({ei}) − ({es}) = {min} ≥ 0 → 틈새 끼워맞춤<br>최대 틈새 = ES − ei = ({ES}) − ({ei}) = {max}": "Min clearance = EI − es = ({ei}) − ({es}) = {min} ≥ 0 → clearance fit<br>Max clearance = ES − ei = ({ES}) − ({ei}) = {max}",
"최소 억지 = ei − ES = ({ei}) − ({ES}) = {min} > 0 → 억지 끼워맞춤<br>최대 억지 = es − EI = ({es}) − ({EI}) = {max}": "Min interference = ei − ES = ({ei}) − ({ES}) = {min} > 0 → interference fit<br>Max interference = es − EI = ({es}) − ({EI}) = {max}",
"최소 틈새 = EI − es = {min} (< 0), 최대 틈새 = ES − ei = {max} (> 0) → 중간 끼워맞춤<br>최대 억지 = es − EI = {i}, 최대 틈새 = ES − ei = {c}": "Min clearance = EI − es = {min} (< 0), max clearance = ES − ei = {max} (> 0) → transition fit<br>Max interference = es − EI = {i}, max clearance = ES − ei = {c}",
"계산 과정 (ISO 286, 단위 µm)": "Calculation (ISO 286, units µm)",
"치수 구간: {range} mm": "Size range: {range} mm",
"구멍 H{grade}: EI = {EI}, ES = {ES} (IT{grade} = {it} µm)": "Hole H{grade}: EI = {EI}, ES = {ES} (IT{grade} = {it} µm)",
"축 {letter}{grade}: es = {es}, ei = {ei} (IT{grade} = {it} µm)": "Shaft {letter}{grade}: es = {es}, ei = {ei} (IT{grade} = {it} µm)",
"이 치수 구간({range} mm)의 IT 기본 공차 (µm)": "IT fundamental tolerances for this size range ({range} mm) (µm)",
"SS400 (일반구조용 탄소강)": "SS400 (general structural carbon steel)",
"S45C (기계구조용 탄소강)": "S45C (machine structural carbon steel)",
"SCM440 (크롬몰리브덴강)": "SCM440 (chromium-molybdenum steel)",
"SUS304 (오스테나이트 스테인리스)": "SUS304 (austenitic stainless steel)",
"SUS316 (몰리브덴 스테인리스)": "SUS316 (molybdenum stainless steel)",
"AL6061 (알루미늄 합금)": "AL6061 (aluminium alloy)",
"AL5052 (알루미늄 합금)": "AL5052 (aluminium alloy)",
"AL7075 (고강도 알루미늄)": "AL7075 (high-strength aluminium)",
"C3604 (쾌삭 황동)": "C3604 (free-cutting brass)",
"C1100 (무산소동)": "C1100 (oxygen-free copper)",
"FC250 (회주철)": "FC250 (grey cast iron)",
"Ti-6Al-4V (티타늄 합금)": "Ti-6Al-4V (titanium alloy)",
"POM (폴리아세탈)": "POM (polyacetal)",
"MC 나일론": "MC nylon",
"MC나일론": "MC Nylon",
"아크릴": "Acrylic",
"PTFE (테프론)": "PTFE (Teflon)",
"아크릴 (PMMA)": "Acrylic (PMMA)",
"직접 입력 (밀도 직접 지정)": "Custom (enter density manually)",
"판재·형강·브래킷": "Plate, sections, brackets",
"축·기어·치공구": "Shafts, gears, jigs",
"고강도 축·볼트": "High-strength shafts, bolts",
"식품·위생·외장": "Food, hygiene, trim",
"해수·화학 배관": "Seawater & chemical piping",
"브래킷·프레임·가공품": "Brackets, frames, machined parts",
"판금·덕트·커버": "Sheet metal, ducts, covers",
"항공·경량 구조": "Aerospace, lightweight structures",
"밸브·피팅·가공품": "Valves, fittings, machined parts",
"전극·전도체": "Electrodes, conductors",
"베드·하우징": "Machine beds, housings",
"경량 고강도 부품": "Lightweight high-strength parts",
"베어링·롤러·부품": "Bearings, rollers, parts",
"가이드·마모판": "Guides, wear plates",
"패킹·씰": "Packing, seals",
"커버·표시판": "Covers, sign plates",
"기타 재질": "Other materials",
"판재": "Plate",
"환봉": "Round bar",
"파이프": "Pipe",
"{dims} mm × {qty}개": "{dims} mm × {qty} pcs",
"Ø{d} × {l} mm × {qty}개": "Ø{d} × {l} mm × {qty} pcs",
"외경 {od} × t {t} (내경 {id}) × {l} mm × {qty}개": "OD {od} × t {t} (ID {id}) × {l} mm × {qty} pcs",
"단면적(면적) = {w} × {l} = {area} mm² ({m2} m²)": "Area = {w} × {l} = {area} mm² ({m2} m²)",
"부피 = {w} × {l} × {t} ÷ 1,000 = {vol} cm³": "Volume = {w} × {l} × {t} ÷ 1,000 = {vol} cm³",
"단면적 = π × {d}² ÷ 4 = {area} mm²": "Cross-section = π × {d}² ÷ 4 = {area} mm²",
"부피 = {area} × {l} ÷ 1,000 = {vol} cm³": "Volume = {area} × {l} ÷ 1,000 = {vol} cm³",
"단면적 = π × ({od}² − {id}²) ÷ 4 = {area} mm²": "Cross-section = π × ({od}² − {id}²) ÷ 4 = {area} mm²",
"면적 (1개)": "Surface area (1 pc)",
"단면적": "Cross-section",
"1개 부피": "Volume (1 pc)",
"길이당 중량": "Weight per length",
"총 중량 ({qty}개)": "Total weight ({qty} pcs)",
"총 부피 ({qty}개)": "Total volume ({qty} pcs)",
"1개 중량 = {vol} cm³ × {dens} g/cm³ ÷ 1,000 = {w} kg": "Weight per piece = {vol} cm³ × {dens} g/cm³ ÷ 1,000 = {w} kg",
"총 중량 = {w} kg × {qty}개 = {total} kg": "Total weight = {w} kg × {qty} pcs = {total} kg",
"계산 과정 (부피 cm³ × 밀도 g/cm³ ÷ 1,000 = kg)": "Calculation (volume cm³ × density g/cm³ ÷ 1,000 = kg)",
"두께가 외경의 절반 이상입니다. 외경과 두께를 다시 확인해 주세요.": "The wall thickness is at least half the outer diameter. Please check the outer diameter and thickness.",
"재질의 밀도를 확인해 주세요. 직접 입력 밀도는 0보다 커야 합니다.": "Check the material density. A custom density must be greater than 0."
};      /* ko 원문 -> en 번역 */
  var BLOCKS = {};  /* data-i18n-block 키 -> en HTML */
  var META = {"title": "Mechanical Design & Shop Calculators — Unit Conversion, Metric Threads, ISO Tolerances & Material Weight (Free)", "description": "Four free calculators for mechanical design and manufacturing shops: length, pressure, torque and power unit conversion; metric thread (M3–M30) pitch, tap drill and hex bolt size chart; ISO IT fundamental tolerances and H7/g6, H7/h6, H7/p6 fits; weight of SS400, SUS304, AL6061 plate, round bar and pipe. Works right in the browser with no installation.", "ogTitle": "Mechanical Design, Shop Unit & Bolt/Tolerance Calculators", "ogDescription": "Convert units, look up metric thread sizes and tap drills, calculate ISO IT tolerances and fits, and find plate, round bar and pipe weights in your browser — free.", "ogSiteName": "Mechanical Design Shop Calculators"};      /* title / description / og */

  function norm(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }
  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function readQueryLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      q = (q || "").toLowerCase();
      return (q === "ko" || q === "en") ? q : "";
    } catch (e) { return ""; }
  }

  function resolveLang() {
    var q = readQueryLang();
    if (q) return q;
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (s === "ko" || s === "en") return s;
    } catch (e) {}
    return ((navigator.language || "").toLowerCase().indexOf("ko") === 0) ? "ko" : "en";
  }

  var lang = resolveLang();
  var listeners = [];
  var missingDynamic = {};
  var missingStatic = {};
  var origText = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origAttr = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origBlock = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function interpolate(s, vars) {
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return has(vars, k) ? String(vars[k]) : m;
    });
  }

  /* 동적 문자열 번역. ko 모드에서는 원문 그대로(변수만 치환). */
  function t(key, vars) {
    var out = key;
    if (lang === "en") {
      if (has(DICT, key)) out = DICT[key];
      else { missingDynamic[key] = 1; out = key; }
    }
    return interpolate(out, vars);
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

  function skipAncestor(node) {
    var p = node.parentNode;
    while (p && p.nodeType === 1) {
      if (SKIP_TAGS[p.tagName]) return true;
      if (p.hasAttribute && (p.hasAttribute("data-i18n-skip") || p.hasAttribute("data-i18n-block"))) return true;
      p = p.parentNode;
    }
    return false;
  }

  function applyBlocks(root) {
    if (!root || !origBlock) return;
    var els = root.querySelectorAll("[data-i18n-block]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute("data-i18n-block");
      if (!origBlock.has(el)) origBlock.set(el, el.innerHTML);
      if (lang === "en" && has(BLOCKS, key)) el.innerHTML = BLOCKS[key];
      else el.innerHTML = origBlock.get(el);
    }
  }

  function applyText(root) {
    if (!root || !document.createTreeWalker || !origText) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = w.nextNode())) {
      if (!norm(n.nodeValue)) continue;
      if (skipAncestor(n)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      var orig = origText.get(node);
      var key = norm(orig);
      if (lang === "en" && has(DICT, key)) {
        var lead = orig.match(/^\s*/)[0];
        var trail = orig.match(/\s*$/)[0];
        node.nodeValue = lead + DICT[key] + trail;
      } else {
        if (lang === "en" && /[\uac00-\ud7a3]/.test(key)) missingStatic[key] = 1;
        node.nodeValue = orig;
      }
    }
  }

  var ATTRS = ["placeholder", "title", "aria-label", "alt"];

  function applyAttrs(root) {
    if (!root || !origAttr) return;
    var els = root.querySelectorAll("[placeholder],[title],[aria-label],[alt]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest("[data-i18n-block]")) continue;
      var store = origAttr.get(el);
      if (!store) { store = {}; origAttr.set(el, store); }
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j];
        if (!el.hasAttribute(a)) continue;
        if (!(a in store)) store[a] = el.getAttribute(a);
        var orig = store[a];
        var key = norm(orig);
        if (!key) continue;
        if (lang === "en" && has(DICT, key)) el.setAttribute(a, DICT[key]);
        else el.setAttribute(a, orig);
      }
    }
  }

  var metaOrig = null;

  function setMetaContent(sel, val) {
    if (val === null || val === undefined) return;
    var m = document.querySelector(sel);
    if (m) m.setAttribute("content", val);
  }

  function applyMeta() {
    if (!metaOrig) {
      var md = document.querySelector('meta[name="description"]');
      var ogt = document.querySelector('meta[property="og:title"]');
      var ogd = document.querySelector('meta[property="og:description"]');
      var ogs = document.querySelector('meta[property="og:site_name"]');
      metaOrig = {
        title: document.title,
        description: md ? md.getAttribute("content") : null,
        ogTitle: ogt ? ogt.getAttribute("content") : null,
        ogDesc: ogd ? ogd.getAttribute("content") : null,
        ogSite: ogs ? ogs.getAttribute("content") : null
      };
    }
    var en = lang === "en";
    document.documentElement.setAttribute("lang", en ? "en" : "ko");
    document.title = (en && META.title) ? META.title : metaOrig.title;
    setMetaContent('meta[name="description"]', (en && META.description) ? META.description : metaOrig.description);
    setMetaContent('meta[property="og:title"]', (en && META.ogTitle) ? META.ogTitle : metaOrig.ogTitle);
    setMetaContent('meta[property="og:description"]', (en && META.ogDescription) ? META.ogDescription : metaOrig.ogDesc);
    setMetaContent('meta[property="og:site_name"]', (en && META.ogSiteName) ? META.ogSiteName : metaOrig.ogSite);
  }

  function syncButtons() {
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-lang") === lang;
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
      btns[i].classList.toggle("active", on);
    }
  }

  function apply() {
    applyBlocks(document.body);
    applyText(document.body);
    applyAttrs(document.body);
    applyMeta();
    syncButtons();
  }

  function setLang(l) {
    if (l !== "ko" && l !== "en") return;
    lang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("lang", l);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    apply();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang); } catch (e) { if (window.console) console.error("[i18n] listener error", e); }
    }
  }

  function onChange(cb) {
    if (typeof cb === "function") listeners.push(cb);
  }

  function init() {
    apply();
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
      })(btns[i]);
    }
  }

  window.RTTP_I18N = {
    get lang() { return lang; },
    t: t,
    norm: norm,
    setLang: setLang,
    apply: apply,
    onChange: onChange,
    missing: function () { return { dynamic: Object.keys(missingDynamic), statics: Object.keys(missingStatic) }; }
  };
  window.t = t;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
