import React from 'react';
import { HelpCircle, X, AlertTriangle } from 'lucide-react';
import { RoomMeta } from '../types/game';
import { MathText } from './MathText';

interface HintPanelProps {
  room: RoomMeta;
  isHintUnlocked: boolean;
  hintsRemaining: number;
  onUnlockHint: () => void;
  onClose: () => void;
}

export const HintPanel: React.FC<HintPanelProps> = ({
  room,
  isHintUnlocked,
  hintsRemaining,
  onUnlockHint,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-dialog-title"
    >
      <div className="w-full max-w-lg bg-white text-slate-900 rounded-xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-600" />
            <h3 id="hint-dialog-title" className="text-base font-bold text-slate-900">
              {room.shortTitle} · 모둠 힌트 카드
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="힌트 창 닫기"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
            <span>모둠 남은 힌트 횟수</span>
            <span className="font-mono-num font-bold text-slate-900">
              {hintsRemaining} / 3회 남음
            </span>
          </div>

          {isHintUnlocked ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-emerald-700">
                이 방의 힌트가 열려 있습니다 (추가 차감 없음)
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-3">
                <div className="text-sm font-bold text-amber-950">{room.hintTitle}</div>
                <p className="text-sm text-amber-900 leading-relaxed">{room.hintContent}</p>
                <div className="rounded-md bg-white border border-amber-200 px-3 py-2 text-center overflow-x-auto">
                  <MathText text={`$$${room.hintFormula}$$`} />
                </div>
              </div>
            </div>
          ) : hintsRemaining > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                힌트를 열면 모둠의 남은 힌트 기회 <strong>1회</strong>가 차감됩니다. 모둠원들과 상의한 뒤 열어보세요. (한 번 연 방의 힌트는 언제든 다시 볼 수 있습니다.)
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={onUnlockHint}
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-sm font-semibold text-white transition-colors"
                >
                  힌트 1회 사용하여 열기
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-rose-900">사용 가능한 힌트를 모두 소진했습니다</div>
                <p className="text-xs text-rose-800 leading-relaxed">
                  모둠별 힌트 3회를 모두 사용했습니다. 왼쪽 인터랙티브 그래프와 도구를 조작하며 모둠원들과 함께 추론해 보세요!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
