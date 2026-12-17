import React, { useEffect, useState } from 'react';
import { GameState, GroupConfig, RoomId } from './types/game';
import { HeaderBar } from './components/HeaderBar';
import { LobbyView } from './components/LobbyView';
import { GameWorkspace } from './components/GameWorkspace';
import { CertificateView } from './components/CertificateView';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'newton_calculus_escape_v1';

const DEFAULT_GROUP: GroupConfig = {
  groupName: '',
  classInfo: '2학년 수학Ⅱ',
  members: '',
  durationMinutes: 35,
};

const createInitialState = (group: GroupConfig = DEFAULT_GROUP): GameState => ({
  phase: 'LOBBY',
  group,
  currentRoom: 1,
  solvedRooms: [],
  unlockedHints: [],
  hintsRemaining: 3,
  totalAttempts: 0,
  roomAttempts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  startedAtMs: null,
  remainingSeconds: group.durationMinutes * 60,
  elapsedSeconds: 0,
  completedAtIso: null,
  isPaused: false,
  isMuted: false,
});

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.phase || !parsed.group) return createInitialState();
    return parsed;
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<GameState>(() => loadSavedState());

  // Sync sound engine mute state
  useEffect(() => {
    soundEngine.setMuted(state.isMuted);
  }, [state.isMuted]);

  // Persist game state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Live countdown timer when playing and not paused
  useEffect(() => {
    if (state.phase !== 'PLAYING' || state.isPaused) return;

    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.phase !== 'PLAYING' || prev.isPaused) return prev;
        if (prev.remainingSeconds <= 1) {
          return {
            ...prev,
            remainingSeconds: 0,
            elapsedSeconds: prev.elapsedSeconds + 1,
            phase: 'TIMEOUT',
          };
        }
        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
          elapsedSeconds: prev.elapsedSeconds + 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [state.phase, state.isPaused]);

  const maxUnlockedRoom: RoomId = (() => {
    for (let id = 1 as RoomId; id <= 5; id = (id + 1) as RoomId) {
      if (!state.solvedRooms.includes(id)) return id;
    }
    return 5;
  })();

  const handleStartGame = (config: GroupConfig) => {
    setState({
      ...createInitialState(config),
      phase: 'PLAYING',
      startedAtMs: Date.now(),
      remainingSeconds: config.durationMinutes * 60,
      isMuted: state.isMuted,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToLobby = () => {
    soundEngine.click();
    setState((prev) => createInitialState(prev.group));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRoom = (roomId: RoomId) => {
    setState((prev) => ({
      ...prev,
      currentRoom: roomId,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRoomAttempt = (roomId: RoomId, correct: boolean) => {
    setState((prev) => {
      const updatedRoomAttempts = {
        ...prev.roomAttempts,
        [roomId]: (prev.roomAttempts[roomId] || 0) + 1,
      };
      const nextSolved =
        correct && !prev.solvedRooms.includes(roomId)
          ? [...prev.solvedRooms, roomId]
          : prev.solvedRooms;

      return {
        ...prev,
        totalAttempts: prev.totalAttempts + 1,
        roomAttempts: updatedRoomAttempts,
        solvedRooms: nextSolved,
      };
    });
  };

  const handleUnlockHint = (roomId: RoomId) => {
    setState((prev) => {
      if (prev.unlockedHints.includes(roomId) || prev.hintsRemaining <= 0) {
        return prev;
      }
      return {
        ...prev,
        unlockedHints: [...prev.unlockedHints, roomId],
        hintsRemaining: prev.hintsRemaining - 1,
      };
    });
  };

  const handleViewCertificate = () => {
    setState((prev) => ({
      ...prev,
      phase: 'ESCAPED',
      completedAtIso: prev.completedAtIso || new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueAfterTimeout = () => {
    soundEngine.click();
    setState((prev) => ({
      ...prev,
      phase: 'PLAYING',
      remainingSeconds: 600,
      isPaused: false,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <HeaderBar
        phase={state.phase}
        currentRoom={state.currentRoom}
        solvedRooms={state.solvedRooms}
        maxUnlockedRoom={maxUnlockedRoom}
        onSelectRoom={handleSelectRoom}
        onPrimaryAction={() => {
          if (state.phase === 'LOBBY') {
            const form = document.getElementById('group-setup');
            form?.scrollIntoView({ behavior: 'smooth' });
          } else {
            handleResetToLobby();
          }
        }}
        onGoLobby={handleResetToLobby}
      />

      <div className="flex-1">
        {state.phase === 'LOBBY' && (
          <LobbyView initialGroup={state.group} onStartGame={handleStartGame} />
        )}

        {state.phase === 'PLAYING' && (
          <GameWorkspace
            state={state}
            maxUnlockedRoom={maxUnlockedRoom}
            onSelectRoom={handleSelectRoom}
            onRoomAttempt={handleRoomAttempt}
            onUnlockHint={handleUnlockHint}
            onTogglePause={() =>
              setState((prev) => ({ ...prev, isPaused: !prev.isPaused }))
            }
            onToggleMute={() =>
              setState((prev) => ({ ...prev, isMuted: !prev.isMuted }))
            }
            onViewCertificate={handleViewCertificate}
          />
        )}

        {(state.phase === 'ESCAPED' || state.phase === 'TIMEOUT') && (
          <CertificateView
            state={state}
            onRestart={handleResetToLobby}
            onContinueAfterTimeout={handleContinueAfterTimeout}
          />
        )}
      </div>

      <footer className="no-print border-t border-slate-900 py-5 px-4 sm:px-6 text-center text-xs text-slate-500">
        고2 수학Ⅱ · 미분 단원 방탈출 수업용 웹앱 · 모든 기록은 현재 브라우저에 자동 저장됩니다
      </footer>
    </div>
  );
}
