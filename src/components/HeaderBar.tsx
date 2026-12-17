import React from 'react';
import { GamePhase, RoomId } from '../types/game';
import { ROOMS } from '../data/rooms';

interface HeaderBarProps {
  phase: GamePhase;
  currentRoom: RoomId;
  solvedRooms: RoomId[];
  maxUnlockedRoom: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
  onPrimaryAction: () => void;
  onGoLobby: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  phase,
  currentRoom,
  solvedRooms,
  maxUnlockedRoom,
  onSelectRoom,
  onPrimaryAction,
  onGoLobby,
}) => {
  return (
    <header className="no-print border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={onGoLobby}
          className="font-display text-lg font-bold tracking-tight text-slate-100 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
        >
          뉴턴의 비밀 연구실
        </button>

        {/* Zone 2: 4-5 concise single-line nav links */}
        {phase === 'LOBBY' ? (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#mission-brief" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              게임 안내
            </a>
            <a href="#group-setup" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              모둠 설정
            </a>
            <a href="#curriculum-rooms" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              5개 방 구성
            </a>
            <a href="#escape-rules" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              진행 규칙
            </a>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-300">
            {ROOMS.map((room) => {
              const isUnlocked = room.id <= maxUnlockedRoom || solvedRooms.includes(room.id);
              const isActive = phase === 'PLAYING' && currentRoom === room.id;
              const isSolved = solvedRooms.includes(room.id);
              return (
                <button
                  key={room.id}
                  type="button"
                  disabled={!isUnlocked || phase !== 'PLAYING'}
                  onClick={() => onSelectRoom(room.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                    isActive
                      ? 'text-amber-400 border-amber-400 font-semibold'
                      : isSolved
                      ? 'text-emerald-400 border-transparent hover:text-emerald-300'
                      : isUnlocked && phase === 'PLAYING'
                      ? 'text-slate-200 border-transparent hover:text-white'
                      : 'text-slate-600 border-transparent cursor-not-allowed'
                  }`}
                >
                  {room.id}번 방
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            {phase === 'LOBBY'
              ? '방탈출 시작'
              : phase === 'PLAYING'
              ? '새 모둠으로 재시작'
              : '로비로 돌아가기'}
          </button>
        </div>
      </div>
    </header>
  );
};
