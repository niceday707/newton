# 뉴턴의 비밀 연구실 · 고2 미분 방탈출

고등학교 2학년 「수학Ⅱ」 **미분 단원**을 모둠 협력형 방탈출 게임으로 탐구할 수 있는 수업용 웹 애플리케이션입니다.  
별도의 백엔드 서버(`server.ts`, Express 등) 없이 동작하는 **100% 정적 React + Vite SPA**로, GitHub에 올린 뒤 Vercel에서 바로 배포할 수 있습니다.

---

## 주요 기능

- **5개 단계별 인터랙티브 퍼즐 방**
  - 각 방마다 단순 문제 풀이뿐만 아니라 직접 슬라이더·버튼·증감표·궤도 시뮬레이터를 조작해 개념을 눈으로 확인하는 탐색 도구가 포함되어 있습니다.
- **모둠별 힌트 3회 시스템**
  - 5개 방 전체 통틀어 모둠당 **3회**의 힌트 기회가 주어집니다. 한 번 연 방의 힌트는 추가 차감 없이 다시 볼 수 있습니다.
- **수업용 실시간 타이머 & 상태 자동 저장**
  - 수업 시간에 맞춰 `25분` / `35분` / `45분` 모드를 선택할 수 있으며, 일시정지 시 부정 방지를 위해 문제 화면이 가려집니다.
  - 모든 진행 상태는 브라우저 `localStorage`에 자동 저장됩니다.
- **디지털 탈출 인증서 (PNG 저장 & 인쇄/PDF)**
  - 5개 관문을 모두 통과하면 모둠명, 모둠원, 총 소요 시간, 힌트 사용 횟수, 달성 등급이 기록된 인증서가 발급됩니다.
  - 고해상도 **PNG 이미지 다운로드** 및 **인쇄 / PDF 저장**을 지원해 패들렛·클래스룸 등에 바로 제출할 수 있습니다.

---

## 5개 방 단원 구성

| 방 | 주제 | 핵심 개념 | 인터랙티브 도구 |
|---|---|---|---|
| **제1실** | 평균변화율과 미분계수의 서재 | 평균변화율, 미분계수의 정의 | 할선·접선 기울기 실시간 비교 그래프 |
| **제2실** | 접선의 아틀리에 | 기울기가 주어진 접선의 방정식 | 접점 $t$ 이동식 삼차곡선 접선 탐색기 |
| **제3실** | 극값의 황동 저울실 | 함수의 증가·감소, 극대와 극소 | 클릭 조립형 증감표 & 도함수 겹쳐보기 |
| **제4실** | 최대·최소와 실근의 금고 | 닫힌구간 최대·최소, 삼차방정식 실근 | $y = k$ 수평선 교점 판독기 & 구간 강조 |
| **제5실** | 속도와 가속도의 시계탑 | $v(t)=x'(t)$, $a(t)=v'(t)$, 실제 이동 거리 | 수직선 궤도차 운동 재생 시뮬레이터 |

<details>
<summary>교사용 빠른 정답 확인 (클릭하여 펼치기)</summary>

- **제1실**: `3` · `4` · `8`
- **제2실**: `2` · `5` · `3`
- **제3실**: 증감표(`+ / - / +`, `↗ / ↘ / ↗`) 완성 후 `27`
- **제4실**: A = `4`, B = `3`
- **제5실**: t₁ = `1`, a(4) = `12`, S = `8`

</details>

---

## 기술 스택

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4, Lucide React
- **Math Formula**: KaTeX (`katex`)
- **Audio**: Web Audio API 자체 합성 효과음

---

## 프로젝트 구조

```text
├── index.html
├── metadata.json
├── package.json
├── PRD.md
├── vite.config.ts
└── src/
    ├── App.tsx                       # 게임 상태 머신, 타이머, localStorage 영속화
    ├── index.css                     # Tailwind v4, KaTeX, 인쇄(@media print) 스타일
    ├── assets/images/                # 연구실·아틀리에·저울실·시계탑·인장 아트워크
    ├── components/
    │   ├── HeaderBar.tsx             # 상단 내비게이션 바
    │   ├── LobbyView.tsx             # 모둠 정보 등록 및 시간 설정 로비
    │   ├── GameWorkspace.tsx         # 수업 HUD(타이머·힌트·음소거) 및 방 전환기
    │   ├── HintPanel.tsx             # 모둠별 3회 힌트 모달
    │   ├── CertificateView.tsx       # 탈출 인증서 (PNG Canvas 저장 / PDF 인쇄)
    │   ├── MathText.tsx              # KaTeX 수식 렌더러
    │   └── puzzles/                  # 제1실 ~ 제5실 인터랙티브 퍼즐 컴포넌트
    ├── data/rooms.ts                 # 5개 방 메타데이터 및 힌트 데이터
    ├── types/game.ts                 # TypeScript 타입 정의
    └── utils/sound.ts                # Web Audio API 효과음 엔진
```

---

## 로컬 실행 방법

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행 (http://localhost:3000)
npm run dev

# 3. 타입 체크 및 프로덕션 빌드 테스트
npm run lint
npm run build
```

---

## Vercel 배포 방법

1. 이 프로젝트를 GitHub 저장소에 푸시합니다.
2. [Vercel](https://vercel.com)에서 **Add New Project**로 해당 GitHub 저장소를 선택합니다.
3. 별도의 환경 변수나 서버 설정 없이 기본 Vite 프리셋으로 배포합니다.
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
