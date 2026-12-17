import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Scale } from 'lucide-react';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Room3PuzzleProps {
  isSolved: boolean;
  onAttempt: (correct: boolean) => void;
  onNextRoom: () => void;
}

type SignChoice = '+' | '-' | '?';
type TrendChoice = '↗' | '↘' | '?';

// f(x) = 2x^3 - 3x^2 - 12x + 5 -> f'(x) = 6(x+1)(x-2)
// 극대 f(-1) = 12, 극소 f(2) = -15
const f = (x: number) => 2 * x * x * x - 3 * x * x - 12 * x + 5;

export const Room3Puzzle: React.FC<Room3PuzzleProps> = ({
  isSolved,
  onAttempt,
  onNextRoom,
}) => {
  const [signs, setSigns] = useState<[SignChoice, SignChoice, SignChoice]>(
    isSolved ? ['+', '-', '+'] : ['?', '?', '?']
  );
  const [trends, setTrends] = useState<[TrendChoice, TrendChoice, TrendChoice]>(
    isSolved ? ['↗', '↘', '↗'] : ['?', '?', '?']
  );
  const [diffInput, setDiffInput] = useState<string>(isSolved ? '27' : '');
  const [showDerivative, setShowDerivative] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    isSolved
      ? { type: 'success', message: '제3실 저울실 잠금이 해제되었습니다. M - m = 27' }
      : null
  );

  const cycleSign = (idx: 0 | 1 | 2) => {
    if (isSolved) return;
    soundEngine.click();
    setSigns((prev) => {
      const next: [SignChoice, SignChoice, SignChoice] = [...prev] as [SignChoice, SignChoice, SignChoice];
      next[idx] = prev[idx] === '?' ? '+' : prev[idx] === '+' ? '-' : '+';
      return next;
    });
  };

  const cycleTrend = (idx: 0 | 1 | 2) => {
    if (isSolved) return;
    soundEngine.click();
    setTrends((prev) => {
      const next: [TrendChoice, TrendChoice, TrendChoice] = [...prev] as [TrendChoice, TrendChoice, TrendChoice];
      next[idx] = prev[idx] === '?' ? '↗' : prev[idx] === '↗' ? '↘' : '↗';
      return next;
    });
  };

  const signTableComplete =
    signs[0] === '+' &&
    signs[1] === '-' &&
    signs[2] === '+' &&
    trends[0] === '↗' &&
    trends[1] === '↘' &&
    trends[2] === '↗';

  // SVG Curve for f(x) and f'(x)
  const width = 460;
  const height = 225;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const xMin = -2.4;
  const xMax = 3.4;
  const yMin = -20;
  const yMax = 20;

  const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  const toPxY = (y: number) => height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);

  const fxPts: string[] = [];
  const fpxPts: string[] = [];
  for (let x = -2.1; x <= 3.1; x += 0.08) {
    const y = f(x);
    if (y >= -22 && y <= 22) fxPts.push(`${toPxX(x).toFixed(1)},${toPxY(y).toFixed(1)}`);
    const yp = 6 * (x + 1) * (x - 2);
    if (yp >= -22 && yp <= 22) fpxPts.push(`${toPxX(x).toFixed(1)},${toPxY(yp).toFixed(1)}`);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    if (!signTableComplete) {
      soundEngine.error();
      setFeedback({
        type: 'error',
        message: '먼저 증감표의 빈칸(부호와 증가/감소 화살표)을 클릭해 정확히 완성하세요.',
      });
      onAttempt(false);
      return;
    }

    if (diffInput.trim() === '27') {
      soundEngine.unlock();
      setFeedback({
        type: 'success',
        message: '완벽합니다! 극댓값 M=12, 극솟값 m=-15이므로 M - m = 27로 저울이 열렸습니다.',
      });
      onAttempt(true);
    } else {
      soundEngine.error();
      setFeedback({
        type: 'error',
        message: 'M - m의 값이 맞지 않습니다. 극솟값 m이 음수(-15)임에 주의하여 빼기를 계산해 보세요.',
      });
      onAttempt(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Workbench */}
      <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch border-b border-slate-200 pb-4">
          <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 shrink-0">
            <img
              src="/src/assets/images/room_extremum_chamber_1797505934573.jpg"
              alt="극값의 황동 저울실 일러스트"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">황동 저울 분석기</div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                증감표 조립 및 도함수 그래프 · <MathText text="$f(x) = 2x^3 - 3x^2 - 12x + 5$" />
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                아래 증감표의 <strong>물음표(?) 셀을 클릭</strong>하여 <MathText text="$f'(x)$" />의 부호와 <MathText text="$f(x)$" />의 증감을 완성하세요.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowDerivative((v) => !v)}
                className={`text-xs px-3 py-1.5 rounded-md border font-medium transition-colors ${
                  showDerivative
                    ? 'bg-sky-50 border-sky-300 text-sky-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {showDerivative ? '도함수 y = f\'(x) 표시 중' : '도함수 y = f\'(x) 함께 보기'}
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Sign Table */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">1단계 · 인터랙티브 증감표 완성하기 (칸 클릭)</span>
            <span className={`text-xs font-medium ${signTableComplete ? 'text-emerald-700' : 'text-slate-500'}`}>
              {signTableComplete ? '증감표 검증 완료' : '부호(+/-)와 증감(↗/↘)을 선택하세요'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse text-sm rounded-lg overflow-hidden border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="py-2 px-3 border border-slate-300 font-semibold">x</th>
                  <th className="py-2 px-3 border border-slate-300 font-mono-num">...</th>
                  <th className="py-2 px-3 border border-slate-300 font-mono-num font-bold text-slate-900">-1</th>
                  <th className="py-2 px-3 border border-slate-300 font-mono-num">...</th>
                  <th className="py-2 px-3 border border-slate-300 font-mono-num font-bold text-slate-900">2</th>
                  <th className="py-2 px-3 border border-slate-300 font-mono-num">...</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2.5 px-3 border border-slate-300 bg-slate-50 font-semibold">f'(x)</td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleSign(0)}
                      className={`w-full py-1.5 rounded font-bold text-base transition-colors ${
                        signs[0] === '+'
                          ? 'bg-sky-50 text-sky-800 border border-sky-200'
                          : signs[0] === '-'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {signs[0]}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 border border-slate-300 font-mono-num font-bold">0</td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleSign(1)}
                      className={`w-full py-1.5 rounded font-bold text-base transition-colors ${
                        signs[1] === '+'
                          ? 'bg-sky-50 text-sky-800 border border-sky-200'
                          : signs[1] === '-'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {signs[1]}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 border border-slate-300 font-mono-num font-bold">0</td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleSign(2)}
                      className={`w-full py-1.5 rounded font-bold text-base transition-colors ${
                        signs[2] === '+'
                          ? 'bg-sky-50 text-sky-800 border border-sky-200'
                          : signs[2] === '-'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {signs[2]}
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 border border-slate-300 bg-slate-50 font-semibold">f(x)</td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleTrend(0)}
                      className="w-full py-1.5 rounded font-bold text-base bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                    >
                      {trends[0]}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 border border-slate-300 text-xs font-semibold text-amber-700">
                    극대 (M)
                  </td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleTrend(1)}
                      className="w-full py-1.5 rounded font-bold text-base bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                    >
                      {trends[1]}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 border border-slate-300 text-xs font-semibold text-sky-700">
                    극소 (m)
                  </td>
                  <td className="p-1.5 border border-slate-300">
                    <button
                      type="button"
                      onClick={() => cycleTrend(2)}
                      className="w-full py-1.5 rounded font-bold text-base bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                    >
                      {trends[2]}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SVG Graph */}
        <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none" role="img" aria-label="삼차함수와 도함수 그래프">
            {[-2, -1, 0, 1, 2, 3].map((gx) => (
              <g key={`gx-${gx}`}>
                <line x1={toPxX(gx)} y1={padT} x2={toPxX(gx)} y2={height - padB} stroke="#e2e8f0" strokeWidth="1" />
                <text x={toPxX(gx)} y={height - padB + 14} textAnchor="middle" className="fill-slate-500 text-[11px] font-mono">
                  {gx}
                </text>
              </g>
            ))}
            {[-15, -10, 0, 10, 15].map((gy) => (
              <g key={`gy-${gy}`}>
                <line x1={padL} y1={toPxY(gy)} x2={width - padR} y2={toPxY(gy)} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padL - 6} y={toPxY(gy) + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                  {gy}
                </text>
              </g>
            ))}
            <line x1={padL} y1={toPxY(0)} x2={width - padR} y2={toPxY(0)} stroke="#64748b" strokeWidth="1.5" />
            <line x1={toPxX(0)} y1={padT} x2={toPxX(0)} y2={height - padB} stroke="#64748b" strokeWidth="1.5" />

            {/* Vertical dashed markers at x=-1 and x=2 */}
            <line x1={toPxX(-1)} y1={padT} x2={toPxX(-1)} y2={height - padB} stroke="#d97706" strokeDasharray="4 3" strokeWidth="1.2" />
            <line x1={toPxX(2)} y1={padT} x2={toPxX(2)} y2={height - padB} stroke="#0284c7" strokeDasharray="4 3" strokeWidth="1.2" />

            {showDerivative && (
              <polyline fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" points={fpxPts.join(' ')} />
            )}
            <polyline fill="none" stroke="#0f172a" strokeWidth="2.5" points={fxPts.join(' ')} />

            <circle cx={toPxX(-1)} cy={toPxY(12)} r="5" fill="#d97706" stroke="#fff" strokeWidth="1.5" />
            <circle cx={toPxX(2)} cy={toPxY(-15)} r="5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
          </svg>
          <div className="flex items-center justify-end gap-4 text-xs text-slate-600 mt-1 px-1">
            <span>실선: y = f(x)</span>
            {showDerivative && <span className="text-sky-700">점선: y = f'(x)</span>}
          </div>
        </div>
      </div>

      {/* Right Mission Panel */}
      <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-slate-500">제3실 퍼즐 과제 · 극대와 극소</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-600" />
            극값의 황동 저울 암호
          </h3>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 space-y-3">
          <p>
            함수 <MathText text="$f(x) = 2x^3 - 3x^2 - 12x + 5$" />에 대하여 왼쪽의 <strong>증감표를 완성</strong>한 뒤, 극댓값 <MathText text="$M$" />과 극솟값 <MathText text="$m$" />을 구하세요.
          </p>
          <p>
            두 극값의 차 <MathText text="$M - m$" />의 값이 황동 저울의 잠금 해제 코드입니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-slate-200 p-3.5 flex items-center justify-between text-sm">
            <span className="text-slate-600">증감표 상태</span>
            <span className={`font-semibold ${signTableComplete ? 'text-emerald-700' : 'text-amber-700'}`}>
              {signTableComplete ? '정확히 완성됨' : '미완성 (왼쪽 표 클릭)'}
            </span>
          </div>

          <div>
            <label htmlFor="room3-answer" className="block text-sm font-semibold text-slate-800 mb-2">
              2단계 · <MathText text="$M - m$" />의 값 입력
            </label>
            <input
              id="room3-answer"
              type="text"
              inputMode="numeric"
              disabled={isSolved}
              value={diffInput}
              onChange={(e) => setDiffInput(e.target.value)}
              placeholder="정수를 입력하세요"
              className="w-full h-14 px-4 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-lg border px-4 py-3 text-sm font-medium flex items-start gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />}
              <span>{feedback.message}</span>
            </div>
          )}

          {!isSolved ? (
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-4 h-4" />
              저울 잠금 해제 확인
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextRoom}
              className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              제4실 · 실근의 금고로 이동
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
