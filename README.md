# 기계설계·현장 단위·볼트/공차 계산기

기계설계와 제조 현장에서 자주 쓰는 계산기 4종을 한 페이지에 모은 무료 정적 웹 도구입니다. 100% 브라우저에서 동작하며 입력값을 서버로 전송하지 않습니다.

**라이브 주소:** https://tmdgjsdll-cyber.github.io/mechanical-engineering-calc/

## 제공 계산기

1. **단위 변환** — 길이(mm·cm·m·km·in·ft·yd·mile), 압력(MPa·kPa·Pa·bar·kgf/cm²·psi·atm·mmHg·mmH₂O), 토크(N·m·N·mm·kgf·m·kgf·cm·lbf·ft·lbf·in), 출력(W·kW·MW·PS·hp·kgf·m/s·kcal/h·BTU/h)
2. **미터 나사(M3~M30)** — 표준 피치, 탭 드릴 직경, ISO 273 보통·거친 구멍, 육각볼트 대변·머리 높이, 육각너트 높이, 육각 소켓 렌치 치수표 + 빠른 조회·검색
3. **ISO IT 기본 공차·끼워맞춤** — ISO 286 공차표 기반 H7/h6, H7/g6, H7/f7, H7/e8, H7/js6, H7/k6, H7/m6, H7/n6, H7/p6, H8/h9, H8/f7의 구멍·축 한계 치수, 최소·최대 틈새/억지량, IT4~IT12 표
4. **재질별 중량** — SS400·SUS304·SUS316·AL6061·AL5052·AL7075·C3604·C1100·FC250·Ti-6Al-4V·POM·MC나일론·PTFE·아크릴 및 직접 입력 밀도로 판재·환봉·파이프의 1개당 중량, kg/m, 총 중량 계산

## 파일 구성

- `index.html` — 계산기 4종 탭 + 가이드 요약 + FAQ
- `styles.css` — 반응형 화면 스타일
- `app.js` — 단위 데이터·나사 규격표·ISO 286 공차표·중량 계산 로직
- `guide.html`, `about.html`, `contact.html`, `privacy.html`, `404.html`
- `sitemap.xml`, `robots.txt`, `ads.txt`, `favicon.svg`

## 참고

수치와 공식은 일반적인 KS/ISO 규격표·카탈로그 값을 바탕으로 한 참고용이며, 실제 설계·발주·가공 전에는 규격 원문과 제조사 카탈로그를 확인하세요.
