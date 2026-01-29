import {
  DISTRIBUTION,
  MAX_PLAYERS,
  MIN_PLAYERS,
  checkClassicWin,
} from "./types";
import type { Card, Player, GamePhase } from "./types";
import { createShuffledDeck } from "./deck";

export type TurnAction =
  | { type: "flip_table"; tableIndex: number }
  | { type: "reveal_hand"; playerId: string; end: "lowest" | "highest" };

export type RevealSource =
  | { type: "table"; tableIndex: number }
  | { type: "hand"; playerId: string; end: "lowest" | "highest" };

export interface GameState {
  phase: GamePhase;
  players: Player[];
  tableCards: (Card | null)[];
  /** Cartas reveladas nesta tentativa, com origem (para devolver em caso de falha) */
  currentReveals: { card: Card; source: RevealSource }[];
  currentPlayerIndex: number;
  winnerId: string | null;
}

function getHandSorted(hand: Card[]): Card[] {
  return [...hand].sort((a, b) => a.value - b.value);
}

function dealGame(playerNames: { id: string; name: string; isMaster: boolean }[]): GameState {
  const n = playerNames.length;
  if (n < MIN_PLAYERS || n > MAX_PLAYERS) {
    throw new Error(`TRIO suporta de ${MIN_PLAYERS} a ${MAX_PLAYERS} jogadores.`);
  }
  const [handSize, tableSize] = DISTRIBUTION[n];
  const deck = createShuffledDeck();
  let idx = 0;

  const players: Player[] = playerNames.map((p) => {
    const hand = deck.slice(idx, idx + handSize);
    idx += handSize;
    return {
      id: p.id,
      name: p.name,
      isMaster: p.isMaster,
      hand: getHandSorted(hand),
      trios: [],
      revealedInFront: [],
    };
  });

  const tableCards: (Card | null)[] = deck.slice(idx, idx + tableSize);
  return {
    phase: "playing",
    players,
    tableCards,
    currentReveals: [],
    currentPlayerIndex: 0,
    winnerId: null,
  };
}

function getLowest(hand: Card[]): Card | undefined {
  if (hand.length === 0) return undefined;
  return hand.reduce((min, c) => (c.value < min.value ? c : min));
}
function getHighest(hand: Card[]): Card | undefined {
  if (hand.length === 0) return undefined;
  return hand.reduce((max, c) => (c.value > max.value ? c : max));
}

/** Mão efetiva: cartas na mão que não estão em currentReveals (deste jogador) */
function effectiveHand(player: Player, currentReveals: { card: Card; source: RevealSource }[]): Card[] {
  const revealedIds = new Set(
    currentReveals.filter((r) => r.source.type === "hand" && r.source.playerId === player.id).map((r) => r.card.id)
  );
  return player.hand.filter((c) => !revealedIds.has(c.id));
}

export function initGame(playerNames: { id: string; name: string; isMaster: boolean }[]): GameState {
  return dealGame(playerNames);
}

function applyReveal(
  state: GameState,
  card: Card,
  source: RevealSource
): GameState {
  const rev = [...state.currentReveals, { card, source }];
  const cards = rev.map((r) => r.card);
  const allSame = cards.length >= 2 && cards.every((c) => c.value === cards[0].value);

  if (cards.length === 3 && allSame) {
    const playerId = state.players[state.currentPlayerIndex].id;
    const trioCardIds = new Set(cards.map((c) => c.id));
    const players = state.players.map((p) => {
      const addTrio = p.id === playerId ? [...p.trios, [...cards]] : p.trios;
      const newHand = p.hand.filter((c) => !trioCardIds.has(c.id));
      const newRevealed = p.revealedInFront.filter((c) => !trioCardIds.has(c.id));
      return { ...p, trios: addTrio, hand: newHand, revealedInFront: newRevealed };
    });
    const tableCards = state.tableCards.map((c, i) => {
      if (!c) return null;
      const taken = rev.some((r) => r.source.type === "table" && r.source.tableIndex === i);
      return taken ? null : c;
    });
    const win = checkClassicWin(players.find((p) => p.id === playerId)!.trios);
    return {
      ...state,
      players,
      tableCards,
      currentReveals: [],
      currentPlayerIndex: state.currentPlayerIndex,
      winnerId: win ? playerId : null,
      phase: win ? "finished" : "playing",
    };
  }

  if (cards.length >= 2 && !allSame) {
    return {
      ...state,
      currentReveals: [],
      currentPlayerIndex: (state.currentPlayerIndex + 1) % state.players.length,
    };
  }

  return { ...state, currentReveals: rev };
}

export function applyAction(state: GameState, action: TurnAction): GameState {
  if (state.phase !== "playing" || state.winnerId) return state;

  if (action.type === "flip_table") {
    const card = state.tableCards[action.tableIndex];
    if (!card) return state;
    return applyReveal(state, card, { type: "table", tableIndex: action.tableIndex });
  }

  if (action.type === "reveal_hand") {
    const player = state.players.find((p) => p.id === action.playerId);
    if (!player) return state;
    const hand = getHandSorted(effectiveHand(player, state.currentReveals));
    const card = action.end === "lowest" ? getLowest(hand) : getHighest(hand);
    if (!card) return state;
    return applyReveal(state, card, { type: "hand", playerId: action.playerId, end: action.end });
  }

  return state;
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

/** Retorna a carta e a origem que seriam reveladas por esta ação (para exibir no fim do turno). */
export function getRevealFromAction(
  state: GameState,
  action: TurnAction
): { card: Card; source: RevealSource } | null {
  if (state.phase !== "playing") return null;
  if (action.type === "flip_table") {
    const card = state.tableCards[action.tableIndex];
    if (!card) return null;
    return { card, source: { type: "table", tableIndex: action.tableIndex } };
  }
  if (action.type === "reveal_hand") {
    const player = state.players.find((p) => p.id === action.playerId);
    if (!player) return null;
    const hand = getHandSorted(effectiveHand(player, state.currentReveals));
    const card = action.end === "lowest" ? getLowest(hand) : getHighest(hand);
    if (!card) return null;
    return { card, source: { type: "hand", playerId: action.playerId, end: action.end } };
  }
  return null;
}

/** Cartas da mesa que estão temporariamente reveladas (em currentReveals) continuam no tableCards; as "reveladas" são as que estão em currentReveals com source table. Para UI: mesa mostra tableCards, mas se uma posição está em currentReveals como table, mostrar a carta revelada. */
export function getTableCardDisplay(
  state: GameState,
  tableIndex: number
): Card | null {
  const inReveal = state.currentReveals.find(
    (r) => r.source.type === "table" && r.source.tableIndex === tableIndex
  );
  if (inReveal) return inReveal.card;
  return state.tableCards[tableIndex];
}
