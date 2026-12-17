import React, { useState } from 'react';
import { ArrowRight, Clock, HelpCircle, Lock, Award } from 'lucide-react';
import { GroupConfig } from '../types/game';
import { ROOMS } from '../data/rooms';
import { soundEngine } from '../utils/sound';

interface LobbyViewProps {
  initialGroup: GroupConfig;
  onStartGame: (config: GroupConfig) => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({ initialGroup, onStartGame }) => {
  const [groupName, setGroupName] = useState(initialGroup.groupName);
  const [classInfo, setClassInfo] = useState(initialGroup.classInfo);
  const [members, setMembers] = useState(initialGroup.members);
  const [durationMinutes, setDurationMinutes] = useState(initialGroup.durationMinutes);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      soundEngine.error();
      setError('모둠 이름을 입력해 주세요. (예: 뉴턴 탐험대 또는 3모둠)');
      return;
    }
    if (!members.trim()) {
      soundEngine.error();
      setError('모둠원 이름을 입력해 주세요. 탈출 인증서에 기재됩니다.');
      return;
    }
    soundEngine.unlock();
    onStartGame({
      groupName: groupName.trim(),
      classInfo: classInfo.trim() || '고등학교 2학년 수학Ⅱ',
      members: members.trim(),
      durationMinutes,
    });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* 2-Column Hero Split */}
      <section id="mission-brief" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Setup & Intro */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs font-medium text-amber-400 tracking-wide">
              고등학교 2학년 수학Ⅱ · 미분 단원 모둠 협력 방탈출
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-tight">
              뉴턴의 봉인을 풀고 비밀 연구실을 탈출하라
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">
              미분계수부터 접선의 방정식, 극대와 극소, 실근의 개수, 속도와 가속도까지 총 5개의 연구실 퍼즐이 잠겨 있습니다. 모둠원들과 그래프를 탐색하며 제한 시간 안에 모든 자물쇠를 여세요.
            </p>
          </div>

          {/* Group Registration Form */}
          <form
            id="group-setup"
            onSubmit={handleSubmit}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-semibold text-white">모둠 정보 등록</h2>
              <span className="text-xs text-slate-400">인증서에 자동 기재됩니다</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="class-info" className="block text-xs font-medium text-slate-300 mb-1.5">
                  학반 정보
                </label>
                <input
                  id="class-info"
                  type="text"
                  value={classInfo}
                  onChange={(e) => setClassInfo(e.target.value)}
                  placeholder="예: 2학년 3반"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label htmlFor="group-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  모둠 이름
                </label>
                <input
                  id="group-name"
                  type="text"
                  value={groupName}
                  onChange={(e) => {
                    setGroupName(e.target.value);
                    setError(null);
                  }}
                  placeholder="예: 4모둠 (도함수 원정대)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="group-members" className="block text-xs font-medium text-slate-300 mb-1.5">
                모둠원 이름 (쉼표로 구분)
              </label>
              <input
                id="group-members"
                type="text"
                value={members}
                onChange={(e) => {
                  setMembers(e.target.value);
                  setError(null);
                }}
                placeholder="예: 김서연, 박도현, 이지민, 최우진"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">수업 제한 시간 설정</span>
              <div className="grid grid-cols-3 gap-2">
                {[25, 35, 45].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setDurationMinutes(mins);
                    }}
                    className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors font-mono-num whitespace-nowrap ${
                      durationMinutes === mins
                        ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mins}분 모드
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400 bg-rose-950/50 border border-rose-800 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              연구실 입장 및 타이머 시작
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Hero Artwork */}
        <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[340px]">
          <img
            src="/src/assets/images/hero_calculus_vault_1797505934119.jpg"
            alt="뉴턴의 비밀 연구실 내부 일러스트"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 space-y-1.5">
            <div className="text-xs font-medium text-amber-400">
              Archive Mission · 5 Chambers
            </div>
            <p className="text-sm text-slate-100 leading-relaxed max-w-md">
              각 방의 인터랙티브 그래프와 시뮬레이터를 직접 조작해 숨겨진 수치 단서를 찾아내세요.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Feature Strip */}
      <section id="escape-rules" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <Lock className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">5개 단계별 퍼즐 방</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            평균변화율부터 속도와 가속도까지 고2 미분 핵심 5개 소단원을 순서대로 돌파합니다.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <HelpCircle className="w-5 h-5 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">모둠별 힌트 3회 제공</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            전체 게임 동안 모둠당 3회의 힌트를 사용할 수 있습니다. 전략적으로 결정적인 순간에 활용하세요.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <Clock className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">실시간 수업 타이머</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            수업 시간에 맞춰 25분, 35분, 45분 중 선택할 수 있으며 탈출 소요 시간이 자동 기록됩니다.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <Award className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">디지털 탈출 인증서</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            5개의 방을 모두 탈출하면 모둠 이름과 기록이 담긴 공식 인증서를 인쇄하거나 PNG로 저장합니다.
          </p>
        </div>
      </section>

      {/* 5 Rooms Curriculum Roadmap */}
      <section id="curriculum-rooms" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-3">
          <h2 className="text-2xl font-bold text-white">미분 연구실 5개 방 구성</h2>
          <span className="text-xs text-slate-400">순차 잠금 해제 방식 · 각 방 인터랙티브 탐색 도구 포함</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {ROOMS.map((room) => (
            <div
              key={room.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono-num text-amber-400 font-semibold">
                  ROOM 0{room.id}
                </div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {room.shortTitle.replace(/^\d+\.\s*/, '')}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{room.subtitle}</p>
              </div>
              <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500">
                {room.conceptTag}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
