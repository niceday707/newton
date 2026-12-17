import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Compass } from 'lucide-react';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Room2PuzzleProps {
  isSolved: boolean;
  onAttempt: (correct: boolean) => void;
  onNextRoom: () => void;
}

// f(x) = x^3 - 3x^2 + 4x + 1
const f = (x: number) => x * x * x - 3 * x * x + 4 * x + 1;
const fPrime = (x: number) => 3 * x * x - 6 * x + 4;

export const Room2Puzzle: React.FC<Room2PuzzleProps> = ({
  isSolved,
  onAttempt,
  onNextRoom,
}) => {
  const [tVal, setTVal] = useState<number>(1.0);
  const [pInput, setPInput] = useState<string>(isSolved ? '2' : '');
  const [qInput, setQInput] = useState<string>(isSolved ? '5' : '');
  const [bAbsInput, setBAbsInput] = useState<string>(isSolved ? '3' : '');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    isSolved
      ? { type: 'success', message: '제2실 아틀리에 잠금이 해제되었습니다. 암호: 2 - 5 - 3' }
      : null
  );

  const width = 460;
  const height = 285;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 32;

  const xMin = -0.8;
  const xMax = 3.4;
  const yMin = -4;
  const yMax = 12;

  const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  const toPxY = (y: number) => height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);

  const curvePts: string[] = [];
  for (let x = -0.6; x <= 3.1; x += 0.06) {
    const y = f(x);
    if (y >= yMin - 2 && y <= yMax + 2) {
      curvePts.push(`${toPxX(x).toFixed(1)},${toPxY(y).toFixed(1)}`);
    }
  }

  const ft = f(tVal);
  const slope = fPrime(tVal);
  const yIntercept = ft - slope * tVal;
  const isParallel = Math.abs(slope - 4) < 0.08;

  const tanY = (x: number) => slope * (x - tVal) + ft;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    const p = pInput.trim();
    const q = qInput.trim();
    const b = bAbsInput.trim();

    if (!p || !q || !b) {
      soundEngine.error();
      setFeedback({ type: 'error', message: '세 칸의 암호 숫자를 모두 입력해 주세요.' });
      return;
    }

    if (p === '2' && q === '5' && b === '3') {
      soundEngine.unlock();
      setFeedback({
        type: 'success',
        message: '정답입니다! 접점 (2, 5)에서의 접선 y = 4x - 3이 설계도와 일치합니다.',
      });
      onAttempt(true);
    } else {
      soundEngine.error();
      let msg = '설계도 암호가 맞지 않습니다. ';
      if (p !== '2') {
        msg += 'f\'(x)=4를 만족하는 양수 x 좌표를 다시 구해보세요.';
      } else if (q !== '5') {
        msg += 'f(2)의 함숫값을 다시 계산해 보세요.';
      } else {
        msg += '접선 y = 4(x-2) + 5의 y절편 b의 절댓값 |b|를 확인하세요.';
      }
      setFeedback({ type: 'error', message: msg });
      onAttempt(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch border-b border-slate-200 pb-4">
          <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 shrink-0">
            <img
              src="/src/assets/images/room_tangent_atelier_1797505935109.jpg"
              alt="접선의 아틀리에 제도판 일러스트"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">아틀리에 제도 도구</div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                삼차곡선 접선 탐색기 · <MathText text="$f(x) = x^3 - 3x^2 + 4x + 1$" />
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                접점의 <MathText text="$x$" />좌표 <MathText text="$t$" />를 움직여 기울기가 <MathText text="$4$" />가 되는 지점을 찾아보세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setTVal(0);
                }}
                className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 font-mono-num"
              >
                t = 0.0
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setTVal(1);
                }}
                className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 font-mono-num"
              >
                t = 1.0
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setTVal(2);
                }}
                className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 font-mono-num"
              >
                t = 2.0
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="삼차함수 접선 기울기 탐색 그래프"
          >
            {[0, 1, 2, 3].map((gx) => (
              <g key={`gx-${gx}`}>
                <line x1={toPxX(gx)} y1={padT} x2={toPxX(gx)} y2={height - padB} stroke="#e2e8f0" strokeWidth="1" />
                <text x={toPxX(gx)} y={height - padB + 15} textAnchor="middle" className="fill-slate-500 text-[11px] font-mono">
                  {gx}
                </text>
              </g>
            ))}
            {[-2, 0, 2, 4, 6, 8, 10].map((gy) => (
              <g key={`gy-${gy}`}>
                <line x1={padL} y1={toPxY(gy)} x2={width - padR} y2={toPxY(gy)} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padL - 8} y={toPxY(gy) + 4} textAnchor="end" className="fill-slate-500 text-[11px] font-mono">
                  {gy}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1={padL} y1={toPxY(0)} x2={width - padR} y2={toPxY(0)} stroke="#64748b" strokeWidth="1.5" />
            <line x1={toPxX(0)} y1={padT} x2={toPxX(0)} y2={height - padB} stroke="#64748b" strokeWidth="1.5" />

            {/* Reference Line y = 4x - 7 (dashed) */}
            <line
              x1={toPxX(1.0)}
              y1={toPxY(-3)}
              x2={toPxX(3.2)}
              y2={toPxY(5.8)}
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <text x={toPxX(2.6)} y={toPxY(3.4) + 14} className="fill-slate-500 text-[10px]">
              기준 직선 y = 4x - 7
            </text>

            {/* Cubic Curve */}
            <polyline fill="none" stroke="#0f172a" strokeWidth="2.5" points={curvePts.join(' ')} />

            {/* Live Tangent Line */}
            <line
              x1={toPxX(tVal - 1.1)}
              y1={toPxY(tanY(tVal - 1.1))}
              x2={toPxX(tVal + 1.1)}
              y2={toPxY(tanY(tVal + 1.1))}
              stroke={isParallel ? '#059669' : '#d97706'}
              strokeWidth="2.5"
            />

            {/* Tangent Point */}
            <circle
              cx={toPxX(tVal)}
              cy={toPxY(ft)}
              r="6"
              fill={isParallel ? '#059669' : '#d97706'}
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="room2-slider" className="font-semibold text-slate-800">
              접점 <MathText text="$t$" /> 값: <span className="font-mono-num text-amber-700">{tVal.toFixed(1)}</span>
            </label>
            <span className="text-xs font-medium text-slate-600 font-mono-num">
              기울기 f'({tVal.toFixed(1)}) = {slope.toFixed(2)} {isParallel ? '· 목표 기울기 4와 일치' : ''}
            </span>
          </div>
          <input
            id="room2-slider"
            type="range"
            min={-0.4}
            max={2.8}
            step={0.1}
            value={tVal}
            onChange={(e) => setTVal(parseFloat(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs text-slate-500">현재 접점 좌표</div>
              <div className="text-sm font-bold text-slate-900 font-mono-num mt-0.5">
                ({tVal.toFixed(1)}, {ft.toFixed(2)})
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs text-slate-500">현재 접선의 방정식</div>
              <div className="text-sm font-bold text-slate-900 font-mono-num mt-0.5">
                y = {slope.toFixed(1)}x {yIntercept >= 0 ? `+ ${yIntercept.toFixed(2)}` : `- ${Math.abs(yIntercept).toFixed(2)}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Mission Panel */}
      <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-slate-500">제2실 퍼즐 과제 · 접선의 방정식</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-600" />
            아틀리에 제도판 암호
          </h3>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 space-y-3">
          <p>
            곡선 <MathText text="$y = x^3 - 3x^2 + 4x + 1$" />에 접하고 직선 <MathText text="$y = 4x - 7$" />과 <strong>평행한 두 접선</strong> 중에서, <strong>접점의 <MathText text="$x$" />좌표가 양수</strong>인 접선을 찾으려 한다.
          </p>
          <p>
            그 접점을 <MathText text="$(p, q)$" />, 접선의 방정식을 <MathText text="$y = ax + b$" />라 할 때, 아래 세 값을 순서대로 입력하여 설계도를 완성하세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1 text-center">접점 x좌표 (p)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                disabled={isSolved}
                value={pInput}
                onChange={(e) => setPInput(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1 text-center">접점 y좌표 (q)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                disabled={isSolved}
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1 text-center">y절편 크기 |b|</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                disabled={isSolved}
                value={bAbsInput}
                onChange={(e) => setBAbsInput(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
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
              설계도 암호 검증
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextRoom}
              className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              제3실 · 극값의 저울실로 이동
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
