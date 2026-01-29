import type { Card, CardValue } from "./types";

const VALUES: CardValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const COPIES = 3;

function createDeck(): Card[] {
  const deck: Card[] = [];
  let id = 0;
  for (const value of VALUES) {
    for (let i = 0; i < COPIES; i++) {
      deck.push({ id: `c-${id++}`, value });
    }
  }
  return deck;
}

function shuffle<T>(array: T[]): T[] {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createShuffledDeck(): Card[] {
  return shuffle(createDeck());
}
