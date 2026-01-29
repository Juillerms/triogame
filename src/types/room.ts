export interface RoomPlayer {
  id: string;
  name: string;
  isMaster: boolean;
}

export type RoomMessage =
  | { type: "join"; payload: RoomPlayer }
  | { type: "leave"; payload: { id: string } }
  | { type: "sync"; payload: { players: RoomPlayer[] } }
  | { type: "start_game"; payload: { gameState: unknown } }
  | { type: "game_action"; payload: { action: unknown } }
  | { type: "game_state"; payload: { gameState: unknown; lastReveals?: unknown[]; senderId?: string } };
