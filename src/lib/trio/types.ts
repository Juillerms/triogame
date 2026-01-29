/**
 * Tipos do jogo TRIO (modo clássico).
 * Baralho: 36 cartas (números 1–12, três de cada).
 * Suporte: 3 a 8 jogadores (8 com distribuição mínima: 4 cartas cada, 4 na mesa).
 */

export type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface Card {
  id: string;
  value: CardValue;
}

export interface Player {
  id: string;
  name: string;
  isMaster: boolean;
  hand: Card[];
  trios: Card[][];
  /** Cartas reveladas na mesa na frente do jogador (ordem numérica) */
  revealedInFront: Card[];
}

export type GamePhase = "lobby" | "playing" | "finished";

/** Distribuição por número de jogadores (3–8). [mão, mesa] */
export const DISTRIBUTION: Record<number, [number, number]> = {
  3: [9, 9],
  4: [7, 8],
  5: [6, 6],
  6: [5, 6],
  7: [4, 8], // 7*4 + 8 = 36
  8: [4, 4], // 8*4 + 4 = 36
};

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;

/** Vitória no modo clássico: 3 trios OU trio de 7s */
export function checkClassicWin(trios: Card[][]): boolean {
  if (trios.some((t) => t.length === 3 && t[0].value === 7)) return true;
  return trios.length >= 3;
}
