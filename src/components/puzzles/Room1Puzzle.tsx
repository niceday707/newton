import React, { useState } from 'react';
import { CheckCircle2, KeyRound, RotateCcw } from 'lucide-react';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Room1PuzzleProps {
  isSolved: boolean;
  onAttempt: (correct: boolean) => void;
  onNextRoom: () => void;
}

// f(x) = x^2 - 2x + 3
const f = (x: number) => x * x - 2 * x + 3;
const fPrime = (x: number) => 2 * x - 2;

export const Room1Puzzle: React.FC<Room1PuzzleProps> = ({
  isSolved,
  onAttempt,
  onNextRoom,
}) => {
  const [cVal, setCVal] = useState<number>(2.5);
  const [d1, setD1] = useState<string>(isSolved ? '3' : '');
  const [d2, setD2] = useState<string>(isSolved ? '4' : '');
  const [d3, setD3] = useState<string>(isSolved ? '8' : '');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    isSolved
      ? { type: 'success', message: '제1실 금고 잠금이 해제되었습니다. 암호: 3 - 4 - 8' }
      : null
  );

  // SVG Coordinate projection: x in [-0.5, 4.8], y in [0, 13]
  const width = 460;
  const height = 310;
  const padL = 42;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const xMin = -0.5;
  const xMax = 4.8;
  const yMin = 0;
  const yMax = 13;

  const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  const toPxY = (y: number) => height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);

  const curvePoints: string[] = [];
  for (let x = -0.2; x <= 4.5; x += 0.1) {
    curvePoints.push(`${toPxX(x).toFixed(1)},${toPxY(f(x)).toFixed(1)}`);
  }

  // Secant between (1, 2) and (4, 11) -> slope 3
  const secantY = (x: number) => 3 * (x - 1) + 2;

  // Tangent at cVal
  const fc = f(cVal);
  const slopeC = fPrime(cVal);
  const tangentY = (x: number) => slopeC * (x - cVal) + fc;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    const clean1 = d1.trim();
    const clean2 = d2.trim();
    const clean3 = d3.trim();

    if (!clean1 || !clean2 || !clean3) {
      soundEngine.error();
      setFeedback({ type: 'error', message: '세 자리 암호를 모두 입력해 주세요.' });
      return;
    }

    if (clean1 === '3' && clean2 === '4' && clean3 === '8') {
      soundEngine.unlock();
      setFeedback({
        type: 'success',
        message: '정확합니다! 평균변화율 3, f\'(3)=4, 극한값 2f\'(3)=8로 금고가 열렸습니다.',
      });
      onAttempt(true);
    } else {
      soundEngine.error();
      let hintMsg = '암호가 일치하지 않습니다. ';
      if (clean1 !== '3') {
        hintMsg += '첫 번째 숫자(평균변화율)를 다시 계산해 보세요.';
      } else if (clean2 !== '4') {
        hintMsg += '두 번째 숫자 f\'(3)의 값을 확인해 보세요.';
      } else {
        hintMsg += '세 번째 숫자 극한식의 2h 계수를 다시 확인해 보세요.';
      }
      setFeedback({ type: 'error', message: hintMsg });
      onAttempt(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl border border-slate-200 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              기울기 비교 탐색기 · <MathText text="$f(x) = x^2 - 2x + 3$" />
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              점 <MathText text="$P(c, f(c))$" />를 움직여 할선 AB의 기울기와 순간변화율(접선의 기울기)을 비교하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setCVal(2.5);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>

        {/* SVG Graph */}
        <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="이차함수 할선과 접선의 기울기 비교 그래프"
          >
            {/* Grid Lines */}
            {[0, 1, 2, 3, 4].map((gx) => (
              <g key={`gx-${gx}`}>
                <line
                  x1={toPxX(gx)}
                  y1={padT}
                  x2={toPxX(gx)}
                  y2={height - padB}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={toPxX(gx)}
                  y={height - padB + 16}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-mono"
                >
                  {gx}
                </text>
              </g>
            ))}
            {[2, 4, 6, 8, 10, 12].map((gy) => (
              <g key={`gy-${gy}`}>
                <line
                  x1={padL}
                  y1={toPxY(gy)}
                  x2={width - padR}
                  y2={toPxY(gy)}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={toPxY(gy) + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono"
                >
                  {gy}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={padL}
              y1={toPxY(0)}
              x2={width - padR}
              y2={toPxY(0)}
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line
              x1={toPxX(0)}
              y1={padT}
              x2={toPxX(0)}
              y2={height - padB}
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Secant Line AB */}
            <line
              x1={toPxX(0.3)}
              y1={toPxY(secantY(0.3))}
              x2={toPxX(4.4)}
              y2={toPxY(secantY(4.4))}
              stroke="#0284c7"
              strokeWidth="2"
              strokeDasharray="6 4"
            />

            {/* Curve f(x) */}
            <polyline
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.5"
              points={curvePoints.join(' ')}
            />

            {/* Tangent Line at P(c, f(c)) */}
            <line
              x1={toPxX(Math.max(-0.2, cVal - 1.3))}
              y1={toPxY(tangentY(Math.max(-0.2, cVal - 1.3)))}
              x2={toPxX(Math.min(4.6, cVal + 1.3))}
              y2={toPxY(tangentY(Math.min(4.6, cVal + 1.3)))}
              stroke="#d97706"
              strokeWidth="2.5"
            />

            {/* Points A(1,2) and B(4,11) */}
            <circle cx={toPxX(1)} cy={toPxY(2)} r="5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
            <text x={toPxX(1) - 10} y={toPxY(2) - 10} className="fill-sky-700 text-[11px] font-semibold">
              A(1, 2)
            </text>
            <circle cx={toPxX(4)} cy={toPxY(11)} r="5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
            <text x={toPxX(4) - 44} y={toPxY(11) - 8} className="fill-sky-700 text-[11px] font-semibold">
              B(4, 11)
            </text>

            {/* Point P(c, f(c)) */}
            <circle cx={toPxX(cVal)} cy={toPxY(fc)} r="6" fill="#d97706" stroke="#ffffff" strokeWidth="2" />
            <text
              x={toPxX(cVal) + 10}
              y={toPxY(fc) + 16}
              className="fill-amber-700 text-[11px] font-bold"
            >
              P({cVal.toFixed(1)}, {fc.toFixed(2)})
            </text>
          </svg>
        </div>

        {/* Slider & Live Readouts */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="room1-slider" className="text-sm font-semibold text-slate-800 whitespace-nowrap">
              접점 <MathText text="$x = c$" /> 위치 조절: <span className="font-mono-num text-amber-700">{cVal.toFixed(1)}</span>
            </label>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <button
                type="button"
                onClick={() => setCVal(2.5)}
                className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 font-mono-num whitespace-nowrap"
              >
                c = 2.5
              </button>
              <button
                type="button"
                onClick={() => setCVal(3.0)}
                className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 font-mono-num whitespace-nowrap"
              >
                c = 3.0
              </button>
            </div>
          </div>
          <input
            id="room1-slider"
            type="range"
            min={0.5}
            max={4.0}
            step={0.1}
            value={cVal}
            onChange={(e) => setCVal(parseFloat(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-500">파란 할선 AB의 기울기 (구간 [1, 4])</div>
              <div className="text-lg font-bold text-sky-700 font-mono-num mt-0.5">
                평균변화율 = 3.00
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-500">주황 접선의 기울기 (점 P)</div>
              <div className="text-lg font-bold text-amber-700 font-mono-num mt-0.5">
                f'({cVal.toFixed(1)}) = {slopeC.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Mission & Lock Panel */}
      <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-slate-500">제1실 퍼즐 과제 · 미분계수와 도함수</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1">서재의 삼중 자물쇠</h3>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 space-y-3">
          <p>
            함수 <MathText text="$f(x) = x^2 - 2x + 3$" />에 대하여 다음 세 값을 차례로 구해 3자리 금고 암호를 입력하세요.
          </p>
          <ol className="space-y-2 list-decimal list-inside text-slate-800">
            <li>
              <MathText text="$x$" />의 값이 <MathText text="$1$" />에서 <MathText text="$4$" />까지 변할 때의 <strong>평균변화율</strong> <MathText text="$m$" />
            </li>
            <li>
              <MathText text="$x = 3$" />에서의 <strong>미분계수</strong> <MathText text="$f'(3)$" />
            </li>
            <li>
              극한값 <MathText text="$\lim_{h \to 0} \dfrac{f(3 + 2h) - f(3)}{h}$" />의 값
            </li>
          </ol>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              3자리 자물쇠 번호 입력
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="block text-xs text-slate-500 mb-1 text-center">1번 (m)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  disabled={isSolved}
                  value={d1}
                  onChange={(e) => setD1(e.target.value)}
                  placeholder="?"
                  className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <span className="block text-xs text-slate-500 mb-1 text-center">2번 (f'(3))</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  disabled={isSolved}
                  value={d2}
                  onChange={(e) => setD2(e.target.value)}
                  placeholder="?"
                  className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <span className="block text-xs text-slate-500 mb-1 text-center">3번 (극한값)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  disabled={isSolved}
                  value={d3}
                  onChange={(e) => setD3(e.target.value)}
                  placeholder="?"
                  className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
                />
              </div>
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
              금고 잠금 해제 확인
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextRoom}
              className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              제2실 · 접선의 아틀리에로 이동
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
