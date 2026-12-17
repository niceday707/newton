import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameState, RoomId } from '../types/game';
import { ROOMS, ROOM_MAP } from '../data/rooms';
import { Room1Puzzle } from './puzzles/Room1Puzzle';
import { Room2Puzzle } from './puzzles/Room2Puzzle';
import { Room3Puzzle } from './puzzles/Room3Puzzle';
import { Room4Puzzle } from './puzzles/Room4Puzzle';
import { Room5Puzzle } from './puzzles/Room5Puzzle';
import { HintPanel } from './HintPanel';
import { soundEngine } from '../utils/sound';

interface GameWorkspaceProps {
  state: GameState;
  maxUnlockedRoom: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
  onRoomAttempt: (roomId: RoomId, correct: boolean) => void;
  onUnlockHint: (roomId: RoomId) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onViewCertificate: () => void;
}

export const GameWorkspace: React.FC<GameWorkspaceProps> = ({
  state,
  maxUnlockedRoom,
  onSelectRoom,
  onRoomAttempt,
  onUnlockHint,
  onTogglePause,
  onToggleMute,
  onViewCertificate,
}) => {
  const [isHintOpen, setIsHintOpen] = useState(false);

  const activeRoomMeta = ROOM_MAP[state.currentRoom];
  const isCurrentSolved = state.solvedRooms.includes(state.currentRoom);
  const isCurrentHintUnlocked = state.unlockedHints.includes(state.currentRoom);

  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const isLowTime = state.remainingSeconds <= 180;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Workspace HUD Toolbar */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Group Info */}
        <div className="space-y-0.5">
          <div className="text-xs text-slate-400">
            {state.group.classInfo} · {state.group.members}
          </div>
          <div className="text-base font-bold text-white">{state.group.groupName}</div>
        </div>

        {/* Live HUD Controls: Timer, Hints, Audio */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Timer Box */}
          <div
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border ${
              isLowTime
                ? 'bg-rose-950/60 border-rose-700 text-rose-200'
                : 'bg-slate-950 border-slate-800 text-slate-100'
            }`}
          >
            <Clock className={`w-4 h-4 ${isLowTime ? 'text-rose-400' : 'text-amber-400'}`} />
            <span className="text-lg font-bold font-mono-num">{formattedTime}</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                onTogglePause();
              }}
              aria-label={state.isPaused ? '타이머 재개' : '타이머 일시정지'}
              className="ml-1 p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              {state.isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Group Hint Button (3 total) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setIsHintOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-sky-700/60 bg-sky-950/50 hover:bg-sky-900/50 text-sky-100 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-sky-400" />
            <span>힌트</span>
            <span className="font-mono-num text-sky-300">
              {isCurrentHintUnlocked ? '열림' : `${state.hintsRemaining}/3`}
            </span>
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={state.isMuted ? '효과음 켜기' : '효과음 끄기'}
            className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            {state.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </section>

      {/* 5-Room Progress Stepper */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {ROOMS.map((room) => {
          const solved = state.solvedRooms.includes(room.id);
          const unlocked = room.id <= maxUnlockedRoom || solved;
          const active = state.currentRoom === room.id;

          return (
            <button
              key={room.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                soundEngine.click();
                onSelectRoom(room.id);
              }}
              className={`text-left px-3.5 py-3 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                active
                  ? 'bg-amber-600/15 border-amber-500 text-white'
                  : solved
                  ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-200 hover:bg-emerald-950/60'
                  : unlocked
                  ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono-num opacity-80">ROOM 0{room.id}</div>
                <div className="text-xs font-semibold truncate">{room.shortTitle.replace(/^\d+\.\s*/, '')}</div>
              </div>
              {solved ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : !unlocked ? (
                <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              ) : null}
            </button>
          );
        })}
      </section>

      {/* Room Title Header */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs text-amber-400 font-medium">
            {activeRoomMeta.unit} · {activeRoomMeta.conceptTag}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{activeRoomMeta.title}</h2>
          <p className="text-sm text-slate-300">{activeRoomMeta.subtitle}</p>
        </div>
        <div className="text-xs text-slate-400 font-mono-num">
          해결 완료: {state.solvedRooms.length} / 5개 방
        </div>
      </section>

      {/* Paused Overlay Banner */}
      {state.isPaused ? (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-12 text-center space-y-4">
          <h3 className="text-xl font-bold text-white">타이머가 일시정지되었습니다</h3>
          <p className="text-sm text-slate-400">
            퍼즐 화면은 부정 방지를 위해 잠시 가려집니다. 준비가 되면 재개 버튼을 눌러주세요.
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              onTogglePause();
            }}
            className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            도전 재개하기
          </button>
        </div>
      ) : (
        <>
          {state.currentRoom === 1 && (
            <Room1Puzzle
              isSolved={isCurrentSolved}
              onAttempt={(correct) => onRoomAttempt(1, correct)}
              onNextRoom={() => onSelectRoom(2)}
            />
          )}
          {state.currentRoom === 2 && (
            <Room2Puzzle
              isSolved={isCurrentSolved}
              onAttempt={(correct) => onRoomAttempt(2, correct)}
              onNextRoom={() => onSelectRoom(3)}
            />
          )}
          {state.currentRoom === 3 && (
            <Room3Puzzle
              isSolved={isCurrentSolved}
              onAttempt={(correct) => onRoomAttempt(3, correct)}
              onNextRoom={() => onSelectRoom(4)}
            />
          )}
          {state.currentRoom === 4 && (
            <Room4Puzzle
              isSolved={isCurrentSolved}
              onAttempt={(correct) => onRoomAttempt(4, correct)}
              onNextRoom={() => onSelectRoom(5)}
            />
          )}
          {state.currentRoom === 5 && (
            <Room5Puzzle
              isSolved={isCurrentSolved}
              onAttempt={(correct) => onRoomAttempt(5, correct)}
              onViewCertificate={onViewCertificate}
            />
          )}
        </>
      )}

      {isHintOpen && (
        <HintPanel
          room={activeRoomMeta}
          isHintUnlocked={isCurrentHintUnlocked}
          hintsRemaining={state.hintsRemaining}
          onUnlockHint={() => {
            soundEngine.hint();
            onUnlockHint(state.currentRoom);
          }}
          onClose={() => setIsHintOpen(false)}
        />
      )}
    </main>
  );
};
