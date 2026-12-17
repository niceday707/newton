import React, { useState } from 'react';
import { Download, Printer, RotateCcw, Award, Clock } from 'lucide-react';
import { GameState } from '../types/game';
import { ROOMS } from '../data/rooms';
import { soundEngine } from '../utils/sound';

interface CertificateViewProps {
  state: GameState;
  onRestart: () => void;
  onContinueAfterTimeout?: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  state,
  onRestart,
  onContinueAfterTimeout,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const hintsUsed = 3 - state.hintsRemaining;
  const elapsedMins = Math.floor(state.elapsedSeconds / 60);
  const elapsedSecs = state.elapsedSeconds % 60;
  const elapsedLabel = `${elapsedMins}분 ${String(elapsedSecs).padStart(2, '0')}초`;

  const completedDate = state.completedAtIso
    ? new Date(state.completedAtIso).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  const wrongAttempts = Math.max(0, state.totalAttempts - state.solvedRooms.length);

  // Factual rank derived from hints & wrong attempts
  const rankTitle =
    hintsUsed === 0 && wrongAttempts <= 1
      ? '최우수 · 무힌트 미분 마스터'
      : hintsUsed <= 1
      ? '우수 · 황금 컴퍼스 탐정'
      : '달성 · 뉴턴 연구실 수료 모둠';

  const handleDownloadPng = async () => {
    setIsDownloading(true);
    soundEngine.click();

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background parchment
      ctx.fillStyle = '#fcfaf5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer navy frame & inner gold frame
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 14;
      ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

      // Header text
      ctx.fillStyle = '#b45309';
      ctx.font = '600 24px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATHEMATICS II · DIFFERENTIATION ESCAPE CHALLENGE', canvas.width / 2, 145);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 62px "Noto Serif KR", Georgia, serif';
      ctx.fillText('뉴턴의 비밀 연구실 탈출 인증서', canvas.width / 2, 230);

      // Divider
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(260, 275);
      ctx.lineTo(canvas.width - 260, 275);
      ctx.stroke();

      // Group Name & Class
      ctx.fillStyle = '#475569';
      ctx.font = '500 26px "Noto Sans KR", sans-serif';
      ctx.fillText(state.group.classInfo, canvas.width / 2, 345);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 48px "Noto Sans KR", sans-serif';
      ctx.fillText(state.group.groupName, canvas.width / 2, 412);

      ctx.fillStyle = '#334155';
      ctx.font = '500 28px "Noto Sans KR", sans-serif';
      ctx.fillText(`모둠원: ${state.group.members}`, canvas.width / 2, 468);

      // Body Statement
      ctx.fillStyle = '#1e293b';
      ctx.font = '400 26px "Noto Sans KR", sans-serif';
      ctx.fillText(
        '위 모둠은 고등학교 2학년 미분 단원 5개 관문 퍼즐을 협력하여 모두 해결하고',
        canvas.width / 2,
        555
      );
      ctx.fillText(
        '제한 시간 내에 뉴턴의 비밀 연구실을 성공적으로 탈출하였음을 인증합니다.',
        canvas.width / 2,
        600
      );

      // Metrics Boxes
      const metrics = [
        { label: '총 탈출 소요 시간', value: elapsedLabel },
        { label: '사용한 힌트', value: `${hintsUsed} / 3회` },
        { label: '달성 등급', value: rankTitle.split('·')[0].trim() },
      ];

      metrics.forEach((m, idx) => {
        const boxW = 360;
        const boxH = 128;
        const gap = 45;
        const startX = (canvas.width - (boxW * 3 + gap * 2)) / 2;
        const x = startX + idx * (boxW + gap);
        const y = 665;

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, y, boxW, boxH);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, boxW, boxH);

        ctx.fillStyle = '#64748b';
        ctx.font = '500 20px "Noto Sans KR", sans-serif';
        ctx.fillText(m.label, x + boxW / 2, y + 46);

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 32px "JetBrains Mono", "Noto Sans KR", sans-serif';
        ctx.fillText(m.value, x + boxW / 2, y + 96);
      });

      // Load Seal Image cleanly if available
      const sealImg = new Image();
      sealImg.crossOrigin = 'anonymous';
      await new Promise<void>((resolve) => {
        sealImg.onload = () => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(canvas.width / 2, 910, 62, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(sealImg, canvas.width / 2 - 62, 910 - 62, 124, 124);
          ctx.restore();
          resolve();
        };
        sealImg.onerror = () => resolve();
        sealImg.src = '/src/assets/images/certificate_seal_emblem_1797505934976.jpg';
      });

      // Date & Footer
      ctx.fillStyle = '#475569';
      ctx.font = '500 24px "Noto Sans KR", sans-serif';
      ctx.fillText(`발급일자: ${completedDate}`, canvas.width / 2, 1020);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `미분방탈출_인증서_${state.group.groupName}.png`;
      a.click();
    } finally {
      setIsDownloading(false);
    }
  };

  if (state.phase === 'TIMEOUT') {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-rose-950 border border-rose-800 flex items-center justify-center mx-auto">
            <Clock className="w-7 h-7 text-rose-400" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-rose-400">제한 시간 종료</div>
            <h1 className="text-3xl font-bold text-white">연구실 봉인이 닫혔습니다</h1>
            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              {state.group.groupName}은(는) 5개 중 <strong className="text-white">{state.solvedRooms.length}개 방</strong>을 해결했습니다. 남은 방을 계속 도전해 인증서를 받거나 새 게임을 시작할 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onContinueAfterTimeout && (
              <button
                type="button"
                onClick={onContinueAfterTimeout}
                className="px-5 py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors"
              >
                추가 시간(+10분)으로 계속 풀기
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="px-5 py-3 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              처음부터 다시 시작
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl px-5 py-4">
        <div className="flex items-center gap-2.5 text-emerald-400 text-sm font-semibold">
          <Award className="w-5 h-5" />
          <span>5개 미분 관문 모두 돌파 완료 · 탈출 인증서가 발급되었습니다</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadPng}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {isDownloading ? '이미지 생성 중...' : '인증서 PNG 저장'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              window.print();
            }}
            className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            인쇄 / PDF 저장
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            새 모둠 도전
          </button>
        </div>
      </div>

      {/* Printable Official Certificate */}
      <article className="print-only-certificate bg-[#fcfaf5] text-slate-900 rounded-xl border-4 border-slate-900 p-4 sm:p-6 shadow-2xl">
        <div className="border-2 border-amber-700/70 rounded-lg px-6 py-8 sm:px-12 sm:py-10 space-y-8">
          {/* Header */}
          <div className="text-center space-y-2 border-b border-slate-300 pb-6">
            <div className="text-xs font-semibold tracking-widest text-amber-800">
              HIGH SCHOOL MATHEMATICS II · CALCULUS ESCAPE ROOM
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              뉴턴의 비밀 연구실 탈출 인증서
            </h1>
            <p className="text-sm text-slate-600">{rankTitle}</p>
          </div>

          {/* Group Identity */}
          <div className="text-center space-y-2">
            <div className="text-sm font-medium text-slate-600">{state.group.classInfo}</div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900">{state.group.groupName}</div>
            <div className="text-base text-slate-700">모둠원: {state.group.members}</div>
          </div>

          <p className="text-center text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl mx-auto">
            위 모둠은 고등학교 2학년 미분 단원 5개 관문 퍼즐을 협력하여 모두 해결하고, 제한 시간 내에 뉴턴의 비밀 연구실을 성공적으로 탈출하였음을 인증합니다.
          </p>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-300 bg-white px-4 py-4 text-center">
              <div className="text-xs text-slate-500">총 탈출 소요 시간</div>
              <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">{elapsedLabel}</div>
            </div>
            <div className="rounded-lg border border-slate-300 bg-white px-4 py-4 text-center">
              <div className="text-xs text-slate-500">사용한 모둠 힌트</div>
              <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">{hintsUsed} / 3회</div>
            </div>
            <div className="rounded-lg border border-slate-300 bg-white px-4 py-4 text-center">
              <div className="text-xs text-slate-500">오답 시도 횟수</div>
              <div className="text-xl font-bold text-slate-900 font-mono-num mt-1">{wrongAttempts}회</div>
            </div>
          </div>

          {/* 5-Room Mastery Breakdown */}
          <div className="rounded-lg border border-slate-300 bg-white p-4">
            <div className="text-xs font-semibold text-slate-600 mb-3">돌파 완료 단원 기록</div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              {ROOMS.map((r) => (
                <div key={r.id} className="border border-slate-200 rounded-md p-2.5 bg-slate-50">
                  <div className="font-semibold text-slate-900">{r.shortTitle}</div>
                  <div className="text-slate-500 mt-0.5">{r.unit}</div>
                  <div className="text-emerald-700 font-mono-num font-semibold mt-1">
                    시도 {state.roomAttempts[r.id] || 1}회
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Seal & Date Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-slate-300">
            <div className="text-sm text-slate-600 space-y-1 text-center sm:text-left">
              <div>발급일자: {completedDate}</div>
              <div>인증 기관: 고2 미적분 · 수학Ⅱ 방탈출 수업 위원회</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-700 shadow-sm bg-slate-900">
                <img
                  src="/src/assets/images/certificate_seal_emblem_1797505934976.jpg"
                  alt="탈출 인증서 공식 황금 인장"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
};
