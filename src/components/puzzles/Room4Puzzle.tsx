import React, { useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, SlidersHorizontal } from 'lucide-react';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Room4PuzzleProps {
  isSolved: boolean;
  onAttempt: (correct: boolean) => void;
  onNextRoom: () => void;
}

// f(x) = x^3 - 6x^2 + 9x
const f = (x: number) => x * x * x - 6 * x * x + 9 * x;

export const Room4Puzzle: React.FC<Room4PuzzleProps> = ({
  isSolved,
  onAttempt,
  onNextRoom,
}) => {
  const [kVal, setKVal] = useState<number>(2.0);
  const [highlightInterval, setHighlightInterval] = useState<boolean>(true);
  const [aInput, setAInput] = useState<string>(isSolved ? '4' : '');
  const [bInput, setBInput] = useState<string>(isSolved ? '3' : '');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    isSolved
      ? { type: 'success', message: '제4실 금고가 열렸습니다. 최댓값+최솟값 = 4, 정수 k 개수 = 3' }
      : null
  );

  // Find numerical roots of f(x) = kVal in [-1, 5]
  const roots = useMemo(() => {
    const found: number[] = [];
    const step = 0.01;
    let prevX = -1.0;
    let prevVal = f(prevX) - kVal;

    for (let x = -1.0 + step; x <= 5.0; x += step) {
      const val = f(x) - kVal;
      if (Math.abs(val) < 0.005) {
        if (found.length === 0 || Math.abs(found[found.length - 1] - x) > 0.12) {
          found.push(x);
        }
      } else if (prevVal * val < 0) {
        const root = prevX + (step * Math.abs(prevVal)) / (Math.abs(prevVal) + Math.abs(val));
        if (found.length === 0 || Math.abs(found[found.length - 1] - root) > 0.12) {
          found.push(root);
        }
      }
      prevX = x;
      prevVal = val;
    }
    return found;
  }, [kVal]);

  // SVG Coordinate projection
  const width = 460;
  const height = 300;
  const padL = 42;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const xMin = -0.8;
  const xMax = 4.6;
  const yMin = -2.5;
  const yMax = 6.5;

  const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  const toPxY = (y: number) => height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);

  const allCurvePts: string[] = [];
  const intervalCurvePts: string[] = [];
  for (let x = -0.4; x <= 4.35; x += 0.05) {
    const y = f(x);
    if (y >= yMin - 1 && y <= yMax + 1) {
      const pt = `${toPxX(x).toFixed(1)},${toPxY(y).toFixed(1)}`;
      allCurvePts.push(pt);
      if (x >= 0 && x <= 4.001) {
        intervalCurvePts.push(pt);
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    const a = aInput.trim();
    const b = bInput.trim();

    if (!a || !b) {
      soundEngine.error();
      setFeedback({ type: 'error', message: 'A와 B의 값을 모두 입력해 주세요.' });
      return;
    }

    if (a === '4' && b === '3') {
      soundEngine.unlock();
      setFeedback({
        type: 'success',
        message: '정답입니다! 구간 [0, 4]의 최대·최소 합 A=4, 세 실근을 갖는 정수 k (1, 2, 3)의 개수 B=3입니다.',
      });
      onAttempt(true);
    } else {
      soundEngine.error();
      let msg = '금고 번호가 일치하지 않습니다. ';
      if (a !== '4') {
        msg += '구간 [0, 4]에서 f(0), f(1), f(3), f(4)를 비교해 최댓값+최솟값 A를 다시 계산하세요.';
      } else {
        msg += '극솟값(0)과 극댓값(4) 사이에 있는 정수 k의 개수 B를 세어보세요.';
      }
      setFeedback({ type: 'error', message: msg });
      onAttempt(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              실근 판독기 · <MathText text="$y = x^3 - 6x^2 + 9x$" /> 와 <MathText text="$y = k$" />
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              수평선 <MathText text="$y = k$" />의 높이를 조절하며 교점(실근)의 개수를 직접 확인하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setHighlightInterval((v) => !v);
            }}
            className={`text-xs px-3 py-1.5 rounded-md border font-medium transition-colors whitespace-nowrap ${
              highlightInterval
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {highlightInterval ? '구간 [0, 4] 강조 중' : '구간 [0, 4] 강조 켜기'}
          </button>
        </div>

        <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label="삼차함수와 수평선 y=k의 교점 개수 그래프"
          >
            {/* Interval [0, 4] shading */}
            {highlightInterval && (
              <rect
                x={toPxX(0)}
                y={padT}
                width={toPxX(4) - toPxX(0)}
                height={height - padT - padB}
                fill="#fef3c7"
                opacity="0.45"
              />
            )}

            {[0, 1, 2, 3, 4].map((gx) => (
              <g key={`gx-${gx}`}>
                <line x1={toPxX(gx)} y1={padT} x2={toPxX(gx)} y2={height - padB} stroke="#e2e8f0" strokeWidth="1" />
                <text x={toPxX(gx)} y={height - padB + 15} textAnchor="middle" className="fill-slate-500 text-[11px] font-mono">
                  {gx}
                </text>
              </g>
            ))}
            {[-2, 0, 2, 4, 6].map((gy) => (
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

            {/* Full Curve */}
            <polyline
              fill="none"
              stroke={highlightInterval ? '#94a3b8' : '#0f172a'}
              strokeWidth="2"
              points={allCurvePts.join(' ')}
            />

            {/* Interval Curve */}
            {highlightInterval && (
              <polyline
                fill="none"
                stroke="#0f172a"
                strokeWidth="3"
                points={intervalCurvePts.join(' ')}
              />
            )}

            {/* Horizontal Line y = k */}
            <line
              x1={padL}
              y1={toPxY(kVal)}
              x2={width - padR}
              y2={toPxY(kVal)}
              stroke="#0284c7"
              strokeWidth="2.2"
            />
            <text
              x={width - padR - 4}
              y={toPxY(kVal) - 6}
              textAnchor="end"
              className="fill-sky-700 text-[11px] font-bold font-mono"
            >
              y = {kVal.toFixed(1)}
            </text>

            {/* Intersection dots */}
            {roots.map((rx, idx) => (
              <circle
                key={idx}
                cx={toPxX(rx)}
                cy={toPxY(kVal)}
                r="5.5"
                fill="#0284c7"
                stroke="#ffffff"
                strokeWidth="1.8"
              />
            ))}
          </svg>
        </div>

        {/* Controls */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="room4-slider" className="font-semibold text-slate-800">
              상수 <MathText text="$k$" /> 값 조절: <span className="font-mono-num text-sky-700">{kVal.toFixed(1)}</span>
            </label>
            <div className="flex items-center gap-1.5">
              {[0, 2, 4].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setKVal(preset)}
                  className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 font-mono-num"
                >
                  k = {preset}
                </button>
              ))}
            </div>
          </div>
          <input
            id="room4-slider"
            type="range"
            min={-1.5}
            max={5.5}
            step={0.5}
            value={kVal}
            onChange={(e) => setKVal(parseFloat(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-500">현재 수평선 y = {kVal.toFixed(1)} 교점 수</div>
              <div className="text-lg font-bold text-sky-700 font-mono-num mt-0.5">
                서로 다른 실근 {roots.length}개
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-500">주요 함숫값 참고</div>
              <div className="text-xs font-semibold text-slate-800 font-mono-num mt-1">
                f(0)=0 · f(1)=4 · f(3)=0 · f(4)=4
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Mission Panel */}
      <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-slate-500">제4실 퍼즐 과제 · 최대·최소와 방정식</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-amber-600" />
            이중 금고 암호 해독
          </h3>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 space-y-3">
          <p>
            함수 <MathText text="$f(x) = x^3 - 6x^2 + 9x$" />에 대하여 두 조건 <MathText text="$A, B$" />를 구하세요.
          </p>
          <ol className="space-y-2 list-decimal list-inside">
            <li>
              닫힌구간 <MathText text="$[0, 4]$" />에서 함수 <MathText text="$f(x)$" />의 <strong>최댓값과 최솟값의 합</strong>을 <MathText text="$A$" />라 하자.
            </li>
            <li>
              방정식 <MathText text="$x^3 - 6x^2 + 9x - k = 0$" />이 <strong>서로 다른 세 실근</strong>을 갖도록 하는 <strong>정수 <MathText text="$k$" />의 개수</strong>를 <MathText text="$B$" />라 하자.
            </li>
          </ol>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="room4-a" className="block text-xs font-semibold text-slate-700 mb-1.5 text-center">
                A (최댓값 + 최솟값)
              </label>
              <input
                id="room4-a"
                type="text"
                inputMode="numeric"
                maxLength={2}
                disabled={isSolved}
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label htmlFor="room4-b" className="block text-xs font-semibold text-slate-700 mb-1.5 text-center">
                B (정수 k의 개수)
              </label>
              <input
                id="room4-b"
                type="text"
                inputMode="numeric"
                maxLength={2}
                disabled={isSolved}
                value={bInput}
                onChange={(e) => setBInput(e.target.value)}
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
              금고 암호 확인
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextRoom}
              className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              마지막 제5실 · 속도의 시계탑으로 이동
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
