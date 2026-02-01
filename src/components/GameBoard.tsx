"use client";

import type { GameState, TurnAction } from "@/lib/trio/gameEngine";
import { getCurrentPlayer } from "@/lib/trio/gameEngine";
import { CardFace } from "./CardFace";

type RevealItem = {
  card: { id: string; value: number };
  source: { type: string; tableIndex?: number; playerId?: string; end?: "lowest" | "highest" };
};

interface GameBoardProps {
  gameState: GameState;
  myId: string | null;
  myName: string;
  isMaster: boolean;
  sendGameAction: (action: TurnAction) => void;
  endOfTurnRevealsDisplay?: RevealItem[] | null;
}

export function GameBoard({
  gameState,
  myId,
  myName,
  isMaster,
  sendGameAction,
  endOfTurnRevealsDisplay = null,
}: GameBoardProps) {
  const current = getCurrentPlayer(gameState);
  const isMyTurn = myId === current.id;
  const phase = gameState.phase;
  const winner = gameState.winnerId
    ? gameState.players.find((p) => p.id === gameState.winnerId)
    : null;

  if (phase === "finished" && winner) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <h2 className="font-display text-4xl text-trio-gold uppercase tracking-wider mb-4">
          Fim de jogo
        </h2>
        <p className="text-trio-cream text-xl mb-2">
          Vencedor: <strong className="text-trio-gold">{winner.name}</strong>
        </p>
        <p className="text-trio-cream/70 text-sm">
          {winner.trios.length} trio(s) formado(s)
        </p>
      </div>
    );
  }

  const revealCount = gameState.currentReveals.length;
  const canRevealMore = isMyTurn && revealCount < 3;

  const myPlayer = myId ? gameState.players.find((p) => p.id === myId) : null;
  const myHandSorted = myPlayer
    ? [...myPlayer.hand].sort((a, b) => a.value - b.value)
    : [];

  /**
   * Durante o turno: currentReveals (carta(s) revelada(s) aparecem na mesa e nos campos).
   * Fim do turno (sem trinca): endOfTurnRevealsDisplay por 5 s. Só usamos endOfTurn quando
   * está preenchido; ao fazer nova ação, o contexto limpa endOfTurn para não sobrescrever.
   */
  const revealsToShow: RevealItem[] =
    endOfTurnRevealsDisplay != null && endOfTurnRevealsDisplay.length > 0
      ? endOfTurnRevealsDisplay
      : gameState.currentReveals;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="font-display text-3xl text-trio-gold uppercase tracking-wider">
          TRIO
        </h1>
        <p className="text-trio-cream/80 mt-1">
          Vez de <strong className="text-trio-gold">{current.name}</strong>
          {current.id === myId && " (você)"}
        </p>
        {endOfTurnRevealsDisplay?.length ? (
          <p className="text-trio-cream/60 text-sm mt-1">
            Fim do turno — analisem as cartas (5 s)
          </p>
        ) : null}
      </header>

      {/* Mesa: duas linhas de cartas; viradas quando reveladas (no turno ou nos 5 s de fim de turno) */}
      <section className="rounded-2xl bg-trio-felt/60 border-2 border-trio-gold/30 p-6">
        <h2 className="text-trio-gold font-semibold uppercase tracking-wider mb-4 text-center text-sm">
          Mesa
        </h2>
        {(() => {
          const tableCards = gameState.tableCards;
          const indices = tableCards
            .map((c, i) => (c ? i : -1))
            .filter((i) => i >= 0);
          const half = Math.ceil(indices.length / 2);
          const row1 = indices.slice(0, half);
          const row2 = indices.slice(half);

          const renderCard = (i: number) => {
            const tableCard = gameState.tableCards[i];
            if (!tableCard) return null;
            const revealForPosition = revealsToShow.find(
              (r) => r.source.type === "table" && r.source.tableIndex === i
            );
            const inReveal = !!revealForPosition;
            const cardToShow = revealForPosition?.card ?? tableCard;
            const faceUp = inReveal;
            return (
              <button
                key={i}
                type="button"
                disabled={!canRevealMore || faceUp}
                onClick={() => sendGameAction({ type: "flip_table", tableIndex: i })}
                className="disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-trio-gold rounded-xl"
              >
                {faceUp ? (
                  <div className="card-reveal-animation">
                    <CardFace card={cardToShow} faceUp size="md" />
                  </div>
                ) : (
                  <CardFace card={cardToShow} faceUp={false} size="md" />
                )}
              </button>
            );
          };

          return (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap justify-center gap-3">
                {row1.map(renderCard)}
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                {row2.map(renderCard)}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Minhas cartas: só o dono vê, ordenadas */}
      {myPlayer && (
        <section className="rounded-2xl bg-trio-felt/40 border-2 border-trio-gold/40 p-6">
          <h2 className="text-trio-gold font-semibold uppercase tracking-wider mb-4 text-sm">
            Suas cartas
          </h2>
          <div className="flex flex-wrap gap-2 justify-center">
            {myHandSorted.map((card) => (
              <CardFace key={card.id} card={card} faceUp size="md" />
            ))}
          </div>
        </section>
      )}

      {/* Revelar da mão: menor ou maior de um jogador */}
      {canRevealMore && (
        <section className="rounded-2xl bg-trio-dark/60 border border-trio-gold/20 p-6">
          <h2 className="text-trio-gold font-semibold uppercase tracking-wider mb-4 text-sm">
            Revelar carta da mão
          </h2>
          <p className="text-trio-cream/70 text-sm mb-4">
            Escolha um jogador e a extremidade (menor ou maior número na mão).
          </p>
          <div className="space-y-4">
            {gameState.players.map((player) => {
              const handSize = player.hand.length;
              const revealedIds = new Set(
                gameState.currentReveals
                  .filter((r) => r.source.type === "hand" && r.source.playerId === player.id)
                  .map((r) => r.card.id)
              );
              const effectiveHand = player.hand.filter((c) => !revealedIds.has(c.id));
              if (effectiveHand.length === 0) return null;
              return (
                <div
                  key={player.id}
                  className="flex flex-wrap items-center gap-3"
                >
                  <span className="text-trio-cream font-medium w-24">
                    {player.name}
                    {player.id === myId && " (você)"}
                  </span>
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-trio-felt/60 text-trio-cream text-sm hover:bg-trio-felt border border-trio-gold/30"
                    onClick={() =>
                      sendGameAction({
                        type: "reveal_hand",
                        playerId: player.id,
                        end: "lowest",
                      })
                    }
                  >
                    Menor
                  </button>
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-trio-felt/60 text-trio-cream text-sm hover:bg-trio-felt border border-trio-gold/30"
                    onClick={() =>
                      sendGameAction({
                        type: "reveal_hand",
                        playerId: player.id,
                        end: "highest",
                      })
                    }
                  >
                    Maior
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mesa: cartas reveladas da mesa nesta jogada (quando há revelação da mesa) */}
      {revealsToShow.some((r) => r.source.type === "table") && (
        <section className="rounded-xl border-2 border-trio-gold/30 bg-trio-felt/30 p-4">
          <h3 className="text-trio-gold font-semibold uppercase tracking-wider text-sm mb-2">
            Mesa — cartas reveladas
          </h3>
          <div className="flex flex-wrap gap-2 items-center">
            {revealsToShow
              .filter((r) => r.source.type === "table")
              .map((r) => (
                <div key={r.card.id} className="card-reveal-animation">
                  <CardFace card={r.card} faceUp size="sm" />
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Jogadores: trios e cartas reveladas na frente (com Menor/Maior) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {gameState.players.map((player) => (
          <div
            key={player.id}
            className={`rounded-xl border-2 p-4 ${
              player.id === current.id
                ? "border-trio-gold bg-trio-gold/10"
                : "border-trio-gold/20 bg-trio-felt/20"
            }`}
          >
            <h3 className="text-trio-gold font-semibold uppercase tracking-wider text-sm mb-2">
              {player.name}
              {player.id === myId && " (você)"}
              {player.id === current.id && " — vez"}
            </h3>
            <div className="flex flex-wrap gap-2 items-center">
              {player.trios.flat().map((c) => (
                <CardFace key={c.id} card={c} size="sm" />
              ))}
              {player.revealedInFront.map((c) => (
                <CardFace key={c.id} card={c} size="sm" />
              ))}
              {revealsToShow
                .filter((r) => r.source.type === "hand" && r.source.playerId === player.id)
                .map((r) => (
                  <span key={r.card.id} className="inline-flex flex-col items-center gap-0.5">
                    <div className="card-reveal-animation">
                      <CardFace card={r.card} faceUp size="sm" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-trio-gold">
                      {r.source.end === "lowest" ? "Menor" : r.source.end === "highest" ? "Maior" : ""}
                    </span>
                  </span>
                ))}
            </div>
            <p className="text-trio-cream/50 text-xs mt-2">
              Trios: {player.trios.length}
              {player.id === myId ? (
                <> · Sua mão acima</>
              ) : (
                <> · Mão: {player.hand.length} carta(s)</>
              )}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
