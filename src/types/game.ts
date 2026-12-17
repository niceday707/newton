export type GamePhase = 'LOBBY' | 'PLAYING' | 'ESCAPED' | 'TIMEOUT';

export type RoomId = 1 | 2 | 3 | 4 | 5;

export interface GroupConfig {
  groupName: string;
  classInfo: string;
  members: string;
  durationMinutes: number;
}

export interface RoomMeta {
  id: RoomId;
  shortTitle: string;
  title: string;
  unit: string;
  subtitle: string;
  conceptTag: string;
  hintTitle: string;
  hintContent: string;
  hintFormula: string;
}

export interface GameState {
  phase: GamePhase;
  group: GroupConfig;
  currentRoom: RoomId;
  solvedRooms: RoomId[];
  unlockedHints: RoomId[];
  hintsRemaining: number;
  totalAttempts: number;
  roomAttempts: Record<RoomId, number>;
  startedAtMs: number | null;
  remainingSeconds: number;
  elapsedSeconds: number;
  completedAtIso: string | null;
  isPaused: boolean;
  isMuted: boolean;
}
