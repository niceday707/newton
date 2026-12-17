import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Pause, Play, RotateCcw } from 'lucide-react';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Room5PuzzleProps {
  isSolved: boolean;
  onAttempt: (correct: boolean) => void;
  onViewCertificate: () => void;
}

// x(t) = t^3 - 6t^2 + 9t + 2
const pos = (t: number) => t * t * t - 6 * t * t + 9 * t + 2;
const vel = (t: number) => 3 * t * t - 12 * t + 9;
const acc = (t: number) => 6 * t - 12;

export const Room5Puzzle: React.FC<Room5PuzzleProps> = ({
  isSolved,
  onAttempt,
  onViewCertificate,
}) => {
  const [tVal, setTVal] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [t1Input, setT1Input] = useState<string>(isSolved ? '1' : '');
  const [a4Input, setA4Input] = useState<string>(isSolved ? '12' : '');
  const [sInput, setSInput] = useState<string>(isSolved ? '8' : '');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    isSolved
      ? { type: 'success', message: '최종 시계탑의 봉인이 풀렸습니다! 탈출 인증서를 확인하세요.' }
      : null
  );

  useEffect(() => {
    if (!isPlaying) return;
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setTVal((prev) => {
        const next = prev + dt * 0.75;
        if (next >= 4.2) {
          setIsPlaying(false);
          return 4.2;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const currentX = pos(tVal);
  const currentV = vel(tVal);
  const currentA = acc(tVal);

  // Track mapping: x in [0, 14]
  const trackMin = 0;
  const trackMax = 14;
  const cartPercent = Math.min(100, Math.max(0, ((currentX - trackMin) / (trackMax - trackMin)) * 100));

  const directionLabel =
    Math.abs(currentV) < 0.05
      ? '정지 (방향 전환 순간)'
      : currentV > 0
      ? '양(+)의 방향 (오른쪽)'
      : '음(-)의 방향 (왼쪽)';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved) return;

    const c1 = t1Input.trim();
    const c2 = a4Input.trim();
    const c3 = sInput.trim();

    if (!c1 || !c2 || !c3) {
      soundEngine.error();
      setFeedback({ type: 'error', message: '세 가지 운동 단서를 모두 입력해 주세요.' });
      return;
    }

    if (c1 === '1' && c2 === '12' && c3 === '8') {
      soundEngine.victory();
      setFeedback({
        type: 'success',
        message: '탈출 성공! 첫 방향 전환 t=1, 가속도 a(4)=12, 이동 거리 S=8로 연구실 대문이 열렸습니다!',
      });
      onAttempt(true);
    } else {
      soundEngine.error();
      let msg = '시계탑 마스터 키가 맞지 않습니다. ';
      if (c1 !== '1') {
        msg += 'v(t)=0이 되는 두 시각 중 처음으로 운동 방향을 바꾸는 t₁을 확인하세요.';
      } else if (c2 !== '12') {
        msg += 'a(t)=v\'(t)=6t-12에 t=4를 대입한 가속도를 확인하세요.';
      } else {
        msg += 't=0→1(거리 4)과 t=1→3(거리 4)을 더한 실제 움직인 거리를 계산해 보세요.';
      }
      setFeedback({ type: 'error', message: msg });
      onAttempt(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Simulator */}
      <div className="lg:col-span-7 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch border-b border-slate-200 pb-4">
          <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 shrink-0">
            <img
              src="/src/assets/images/room_velocity_clockwork_1797505935137.jpg"
              alt="속도와 가속도의 시계탑 일러스트"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">시계탑 궤도 시뮬레이터</div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                수직선 운동 장치 · <MathText text="$x(t) = t^3 - 6t^2 + 9t + 2$" />
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                재생 버튼을 누르거나 시간 <MathText text="$t$" />를 움직여 궤도차의 방향 전환과 이동 거리를 관찰하세요.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  if (tVal >= 4.2) setTVal(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? '일시정지' : '운동 재생'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setIsPlaying(false);
                  setTVal(0);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                t=0 초기화
              </button>
            </div>
          </div>
        </div>

        {/* 1D Number Line Track */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>수직선 궤도 (단위: m)</span>
            <span className="font-mono-num text-slate-800">운동 상태: {directionLabel}</span>
          </div>

          <div className="relative pt-8 pb-6 px-3">
            {/* Cart Marker */}
            <div
              className="absolute top-0 -translate-x-1/2 transition-transform duration-75"
              style={{ left: `${cartPercent}%` }}
            >
              <div className="px-2 py-0.5 rounded bg-amber-600 text-white text-xs font-bold font-mono-num whitespace-nowrap shadow-sm">
                P ({currentX.toFixed(2)})
              </div>
              <div className="w-0.5 h-3 bg-amber-600 mx-auto" />
            </div>

            {/* Track Rail */}
            <div className="h-2 bg-slate-300 rounded-full relative">
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-600 border-2 border-white shadow"
                style={{ left: `${cartPercent}%` }}
              />
            </div>

            {/* Number Line Ticks */}
            <div className="flex justify-between mt-2 text-[11px] font-mono-num text-slate-500">
              {[0, 2, 4, 6, 8, 10, 12, 14].map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Time Slider & Readouts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="room5-slider" className="font-semibold text-slate-800">
              시각 <MathText text="$t$" /> (초): <span className="font-mono-num text-amber-700">{tVal.toFixed(2)}s</span>
            </label>
            <div className="flex items-center gap-1.5">
              {[0, 1, 3, 4].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTVal(preset);
                  }}
                  className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 font-mono-num"
                >
                  t={preset}
                </button>
              ))}
            </div>
          </div>
          <input
            id="room5-slider"
            type="range"
            min={0}
            max={4.2}
            step={0.05}
            value={tVal}
            onChange={(e) => {
              setIsPlaying(false);
              setTVal(parseFloat(e.target.value));
            }}
            className="w-full accent-amber-600 cursor-pointer"
          />

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-xs text-slate-500">위치 x(t)</div>
              <div className="text-base font-bold text-slate-900 font-mono-num mt-0.5">
                {currentX.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-xs text-slate-500">속도 v(t)</div>
              <div className="text-base font-bold text-sky-700 font-mono-num mt-0.5">
                {currentV.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-xs text-slate-500">가속도 a(t)</div>
              <div className="text-base font-bold text-amber-700 font-mono-num mt-0.5">
                {currentA.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Mission Panel */}
      <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <div className="text-xs font-medium text-slate-500">제5실 최종 관문 · 속도와 가속도</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1">시계탑의 최종 탈출문</h3>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 space-y-3">
          <p>
            수직선 위를 움직이는 점 <MathText text="$P$" />의 시각 <MathText text="$t \ (t \ge 0)$" />에서의 위치가
            <MathText text="$$x(t) = t^3 - 6t^2 + 9t + 2$$" />
            일 때, 다음 세 값을 구해 연구실의 마지막 문을 여세요.
          </p>
          <ol className="space-y-2 list-decimal list-inside">
            <li>
              출발 후 <strong>처음으로 운동 방향을 바꾸는 시각</strong> <MathText text="$t_1$" />
            </li>
            <li>
              시각 <MathText text="$t = 4$" />에서의 점 <MathText text="$P$" />의 <strong>가속도</strong> <MathText text="$a(4)$" />
            </li>
            <li>
              <MathText text="$t = 0$" />부터 <MathText text="$t = 3$" />까지 점 <MathText text="$P$" />가 <strong>실제로 움직인 거리</strong> <MathText text="$S$" />
            </li>
          </ol>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="room5-t1" className="block text-xs text-slate-600 mb-1 text-center font-medium">
                1. 시각 t₁
              </label>
              <input
                id="room5-t1"
                type="text"
                inputMode="numeric"
                maxLength={3}
                disabled={isSolved}
                value={t1Input}
                onChange={(e) => setT1Input(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label htmlFor="room5-a4" className="block text-xs text-slate-600 mb-1 text-center font-medium">
                2. 가속도 a(4)
              </label>
              <input
                id="room5-a4"
                type="text"
                inputMode="numeric"
                maxLength={3}
                disabled={isSolved}
                value={a4Input}
                onChange={(e) => setA4Input(e.target.value)}
                placeholder="?"
                className="w-full h-14 text-center text-2xl font-bold font-mono-num rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label htmlFor="room5-s" className="block text-xs text-slate-600 mb-1 text-center font-medium">
                3. 이동 거리 S
              </label>
              <input
                id="room5-s"
                type="text"
                inputMode="numeric"
                maxLength={3}
                disabled={isSolved}
                value={sInput}
                onChange={(e) => setSInput(e.target.value)}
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
              className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-4 h-4" />
              최종 탈출문 열기
            </button>
          ) : (
            <button
              type="button"
              onClick={onViewCertificate}
              className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              탈출 인증서 발급받기
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
