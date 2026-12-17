import { RoomId, RoomMeta } from '../types/game';

export const ROOMS: RoomMeta[] = [
  {
    id: 1,
    shortTitle: '1. 변화율의 서재',
    title: '제1실 · 평균변화율과 미분계수의 서재',
    unit: '미분계수와 도함수',
    subtitle: '두 점을 잇는 할선의 기울기와 한 점에서의 순간변화율을 해독하라.',
    conceptTag: '평균변화율 · 미분계수의 정의',
    hintTitle: '서재의 핵심 단서',
    hintContent:
      '평균변화율 m은 두 점 (1, f(1)), (4, f(4))를 잇는 직선의 기울기입니다. 또한 극한식에서는 h의 계수를 맞추어 미분계수의 정의를 적용하세요.',
    hintFormula:
      'm = \\frac{f(4)-f(1)}{4-1}, \\quad \\lim_{h \\to 0}\\frac{f(3+2h)-f(3)}{h} = 2f\'(3)',
  },
  {
    id: 2,
    shortTitle: '2. 접선의 아틀리에',
    title: '제2실 · 접선의 아틀리에',
    unit: '접선의 방정식',
    subtitle: '삼차곡선 위의 황금 접점을 찾아 직선과 평행한 접선 설계도를 완성하라.',
    conceptTag: '기울기가 주어진 접선 · 접점 좌표',
    hintTitle: '아틀리에의 핵심 단서',
    hintContent:
      '접선의 기울기는 도함수 f\'(x)의 함숫값입니다. f\'(x) = 4가 되는 두 x값 중 양수인 점 (p, q)를 찾고, 기울기가 4인 직선의 방정식에서 y절편 b를 구하세요.',
    hintFormula:
      'f\'(x) = 3x^2 - 6x + 4 = 4 \\implies 3x(x-2)=0, \\quad y = 4(x-p) + q',
  },
  {
    id: 3,
    shortTitle: '3. 극값의 저울실',
    title: '제3실 · 극값의 황동 저울실',
    unit: '함수의 증가·감소와 극대·극소',
    subtitle: '도함수의 부호 변화를 판독해 저울의 균형추를 극대와 극소에 배치하라.',
    conceptTag: '증감표 · 극댓값과 극솟값',
    hintTitle: '저울실의 핵심 단서',
    hintContent:
      'f\'(x) = 6(x+1)(x-2)의 부호가 x=-1 좌우에서 양(+)에서 음(-)으로 바뀌므로 극대, x=2 좌우에서 음(-)에서 양(+)으로 바뀌므로 극소입니다.',
    hintFormula:
      'M = f(-1), \\quad m = f(2), \\quad \\text{잠금 해제 코드} = M - m',
  },
  {
    id: 4,
    shortTitle: '4. 실근의 금고',
    title: '제4실 · 최대·최소와 실근의 금고',
    unit: '도함수의 활용 (최대·최소 · 방정식)',
    subtitle: '닫힌구간 양 끝점과 극값을 비교하고 수평선 y = k와의 교점 개수를 판별하라.',
    conceptTag: '닫힌구간의 최대·최소 · 삼차방정식의 실근',
    hintTitle: '금고의 핵심 단서',
    hintContent:
      'f\'(x) = 3(x-1)(x-3)이므로 극댓값은 f(1)=4, 극솟값은 f(3)=0입니다. 방정식 f(x)=k가 서로 다른 세 실근을 가지려면 k는 극솟값과 극댓값 사이에 있어야 합니다.',
    hintFormula:
      'f(\\text{극소}) < k < f(\\text{극대}) \\implies 0 < k < 4',
  },
  {
    id: 5,
    shortTitle: '5. 속도의 시계탑',
    title: '제5실 · 속도와 가속도의 시계탑',
    unit: '속도와 가속도 (최종 관문)',
    subtitle: '수직선 위 궤도차의 운동 방향 전환 시각, 가속도, 실제 움직인 거리를 계산해 탈출하라.',
    conceptTag: '속도 v(t)=x\'(t) · 가속도 a(t)=v\'(t) · 이동 거리',
    hintTitle: '시계탑의 핵심 단서',
    hintContent:
      '운동 방향이 바뀔 때는 속도 v(t)=0의 좌우 부호가 바뀝니다. 또한 t=0부터 t=3까지 실제 움직인 거리는 방향이 바뀌는 t=1 전후로 구간을 나누어 절댓값의 합으로 구합니다.',
    hintFormula:
      'v(t) = 3(t-1)(t-3), \\quad S = |x(1)-x(0)| + |x(3)-x(1)|',
  },
];

export const ROOM_MAP: Record<RoomId, RoomMeta> = {
  1: ROOMS[0],
  2: ROOMS[1],
  3: ROOMS[2],
  4: ROOMS[3],
  5: ROOMS[4],
};
