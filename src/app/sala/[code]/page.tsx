"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AblyRoomProvider, useAblyRoom } from "@/contexts/AblyRoomContext";
import { MIN_PLAYERS, MAX_PLAYERS } from "@/lib/trio/types";
import Link from "next/link";
import { GameBoard } from "@/components/GameBoard";

function SalaContent() {
  const params = useParams();
  const router = useRouter();
  const code = typeof params.code === "string" ? params.code : "";
  const {
    roomCode,
    players,
    myId,
    myName,
    isMaster,
    gameState,
    joinRoom,
    leaveRoom,
    startGame,
    sendGameAction,
    endOfTurnRevealsDisplay,
    ablyReady,
    error,
  } = useAblyRoom();

  useEffect(() => {
    if (code) joinRoom(code);
  }, [code]);

  const inLobby = gameState === null;
  const canStart = players.length >= MIN_PLAYERS && players.length <= MAX_PLAYERS && isMaster;

  if (inLobby) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl text-trio-gold uppercase tracking-wider">
              Saguão
            </h1>
            <span className="font-mono text-lg text-trio-cream/80">{roomCode || code}</span>
          </div>
          {error && (
            <div className="rounded-xl bg-amber-900/40 border border-amber-600/50 text-amber-200 text-sm px-4 py-3">
              {error}
            </div>
          )}
          {ablyReady && (
            <p className="text-trio-cream/70 text-sm">Conectado. Aguardando jogadores.</p>
          )}
          <div className="rounded-2xl bg-trio-felt/30 border border-trio-gold/20 p-6">
            <h2 className="text-trio-gold font-semibold uppercase tracking-wider mb-4">
              Jogadores ({players.length})
            </h2>
            <ul className="space-y-2">
              {players.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-2 text-trio-cream"
                >
                  <span className="w-2 h-2 rounded-full bg-trio-gold" />
                  {p.name}
                  {p.isMaster && (
                    <span className="text-xs text-trio-gold uppercase">Mestre</span>
                  )}
                  {p.id === myId && (
                    <span className="text-xs text-trio-cream/60">(você)</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          {players.length < MIN_PLAYERS && (
            <p className="text-trio-cream/60 text-sm text-center">
              Mínimo {MIN_PLAYERS} jogadores para iniciar.
            </p>
          )}
          {players.length > MAX_PLAYERS && (
            <p className="text-amber-300 text-sm text-center">
              Máximo {MAX_PLAYERS} jogadores.
            </p>
          )}
          {canStart && (
            <button
              type="button"
              onClick={startGame}
              className="w-full py-4 rounded-xl bg-trio-gold text-trio-dark font-bold uppercase tracking-wider hover:bg-amber-400 transition-colors"
            >
              Iniciar jogo
            </button>
          )}
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              onClick={() => {
                leaveRoom();
                router.push("/");
              }}
              className="text-trio-cream/70 hover:text-trio-cream text-sm"
            >
              Sair da sala
            </button>
            <Link href="/" className="text-trio-cream/70 hover:text-trio-cream text-sm">
              Voltar ao início
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col p-4 bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark">
      <GameBoard
        gameState={gameState!}
        myId={myId}
        myName={myName || "Você"}
        isMaster={isMaster}
        sendGameAction={sendGameAction}
        endOfTurnRevealsDisplay={endOfTurnRevealsDisplay}
      />
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => {
            leaveRoom();
            router.push("/");
          }}
          className="text-trio-cream/60 hover:text-trio-cream text-sm"
        >
          Sair do jogo
        </button>
      </div>
    </main>
  );
}

export default function SalaPage() {
  const params = useParams();
  const code = typeof params.code === "string" ? params.code : "";
  return (
    <AblyRoomProvider roomCode={code}>
      <SalaContent />
    </AblyRoomProvider>
  );
}
