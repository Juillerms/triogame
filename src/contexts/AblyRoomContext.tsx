"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { RoomPlayer, RoomMessage } from "@/types/room";
import type { GameState, TurnAction } from "@/lib/trio/gameEngine";
import type { RevealSource } from "@/lib/trio/gameEngine";
import { initGame, applyAction, getRevealFromAction } from "@/lib/trio/gameEngine";
import { MIN_PLAYERS, MAX_PLAYERS } from "@/lib/trio/types";

type RevealItem = { card: { id: string; value: number }; source: RevealSource };

type AblyRoomContextValue = {
  roomCode: string;
  players: RoomPlayer[];
  myId: string | null;
  myName: string | null;
  isMaster: boolean;
  gameState: GameState | null;
  /** Cartas exibidas por 2s ao fim do turno (quando não forma trinca) */
  endOfTurnRevealsDisplay: RevealItem[] | null;
  joinRoom: (code: string) => void;
  leaveRoom: () => void;
  startGame: () => void;
  sendGameAction: (action: TurnAction) => void;
  ablyReady: boolean;
  error: string | null;
};

const AblyRoomContext = createContext<AblyRoomContextValue | null>(null);

/** Tempo (ms) que as cartas ficam visíveis para todos quando o turno termina sem par (ex.: 1ª carta 3, 2ª carta 5) */
const END_OF_TURN_DISPLAY_MS = 5000;

function getOrCreateClientId(): string {
  if (typeof window === "undefined") return "";
  let id = sessionStorage.getItem("trio_client_id");
  if (!id) {
    id = "p-" + Math.random().toString(36).slice(2, 12);
    sessionStorage.setItem("trio_client_id", id);
  }
  return id;
}

export function AblyRoomProvider({
  children,
  roomCode: initialRoomCode,
}: {
  children: React.ReactNode;
  roomCode: string;
}) {
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const myIdRef = useRef<string | null>(null);
  useEffect(() => {
    myIdRef.current = myId;
  }, [myId]);
  const [myName, setMyName] = useState<string | null>(null);
  const [isMaster, setIsMaster] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [endOfTurnRevealsDisplay, setEndOfTurnRevealsDisplay] = useState<RevealItem[] | null>(null);
  const [ablyReady, setAblyReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [channelRef, setChannelRef] = useState<{ channel: { publish: (name: string, data: RoomMessage) => void; unsubscribe: (name?: string) => void } } | null>(null);


  const joinRoom = useCallback(
    async (code: string) => {
      setRoomCode(code);
      setError(null);
      const key = process.env.NEXT_PUBLIC_ABLY_API_KEY;
      if (!key) {
        setError("Configure NEXT_PUBLIC_ABLY_API_KEY para sincronizar o saguão.");
        setAblyReady(false);
        const master = sessionStorage.getItem("trio_master") === "1";
        const name = sessionStorage.getItem("trio_name") || "Jogador";
        const id = getOrCreateClientId();
        setMyId(id);
        setMyName(name);
        setIsMaster(master);
        setPlayers([{ id, name, isMaster: master }]);
        return;
      }
      try {
        const Ably = (await import("ably")).default;
        const client = new Ably.Realtime({ key });
        const channelName = "room:" + code;
        const channel = client.channels.get(channelName);
        channel.subscribe("message", (msg: { data: RoomMessage }) => {
          const { data } = msg;
          if (data.type === "join") {
            setPlayers((prev) => {
              const exists = prev.some((p) => p.id === data.payload.id);
              if (exists) return prev;
              const next = [...prev, data.payload];
              channel.publish("message", { type: "sync", payload: { players: next } });
              return next;
            });
          } else if (data.type === "leave") {
            setPlayers((prev) => prev.filter((p) => p.id !== data.payload.id));
          } else if (data.type === "sync") {
            setPlayers(data.payload.players);
          } else if (data.type === "start_game") {
            setGameState(data.payload.gameState as GameState);
          } else if (data.type === "game_state") {
            const next = data.payload.gameState as GameState;
            const lastReveals = data.payload.lastReveals as RevealItem[] | undefined;
            const msgSenderId = data.payload.senderId as string | undefined;
            const isFromMe = msgSenderId != null && msgSenderId === myIdRef.current;
            if (lastReveals?.length && !isFromMe) {
              setEndOfTurnRevealsDisplay([...lastReveals]);
              setTimeout(() => setEndOfTurnRevealsDisplay(null), END_OF_TURN_DISPLAY_MS);
            } else {
              setEndOfTurnRevealsDisplay(null);
            }
            setGameState(next);
          } else if (data.type === "game_action") {
            setGameState((prev) => {
              if (!prev) return prev;
              return applyAction(prev, data.payload.action as TurnAction);
            });
          }
        });
        setChannelRef({ channel: { publish: (n, d) => channel.publish(n, d), unsubscribe: (n) => channel.unsubscribe(n) } });
        const master = sessionStorage.getItem("trio_master") === "1";
        const name = sessionStorage.getItem("trio_name") || "Jogador";
        const id = getOrCreateClientId();
        setMyId(id);
        setMyName(name);
        setIsMaster(master);
        const joinPayload: RoomPlayer = { id, name, isMaster: master };
        channel.publish("message", { type: "join", payload: joinPayload });
        setPlayers((prev) => {
          const exists = prev.some((p) => p.id === id);
          if (exists) return prev;
          return [...prev, joinPayload];
        });
        setAblyReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao conectar.");
        setAblyReady(false);
      }
    },
    []
  );

  const leaveRoom = useCallback(() => {
    if (channelRef && myId) {
      channelRef.channel.publish("message", { type: "leave", payload: { id: myId } });
      channelRef.channel.unsubscribe();
    }
    setPlayers([]);
    setGameState(null);
    setEndOfTurnRevealsDisplay(null);
    setChannelRef(null);
    setMyId(null);
    setMyName(null);
    setRoomCode("");
  }, [channelRef, myId]);

  const startGame = useCallback(() => {
    const n = players.length;
    if (n < MIN_PLAYERS || n > MAX_PLAYERS) return;
    const gameStateNew = initGame(
      players.map((p) => ({ id: p.id, name: p.name, isMaster: p.isMaster }))
    );
    setGameState(gameStateNew);
    if (channelRef) {
      channelRef.channel.publish("message", {
        type: "start_game",
        payload: { gameState: gameStateNew },
      });
    }
  }, [players, channelRef]);

  const sendGameAction = useCallback(
    (action: TurnAction) => {
      if (!gameState) return;
      const newState = applyAction(gameState, action);
      const turnJustEnded =
        gameState.currentReveals.length > 0 && newState.currentReveals.length === 0;

      if (turnJustEnded) {
        // Sempre incluir a 1ª e a 2ª carta em lastReveals para TODOS verem por 5 s (mesmo sem match)
        const secondReveal = getRevealFromAction(gameState, action);
        const lastReveals: RevealItem[] =
          secondReveal !== null
            ? [...gameState.currentReveals, secondReveal]
            : [...gameState.currentReveals];
        setEndOfTurnRevealsDisplay(lastReveals);
        setTimeout(() => {
          setGameState(newState);
          setEndOfTurnRevealsDisplay(null);
          if (channelRef && myId) {
            channelRef.channel.publish("message", {
              type: "game_state",
              payload: { gameState: newState, lastReveals, senderId: myId },
            });
          }
        }, END_OF_TURN_DISPLAY_MS);
      } else {
        setEndOfTurnRevealsDisplay(null);
        setGameState(newState);
        if (channelRef) {
          channelRef.channel.publish("message", {
            type: "game_state",
            payload: { gameState: newState },
          });
        }
      }
    },
    [channelRef, gameState, myId]
  );

  useEffect(() => {
    if (initialRoomCode) joinRoom(initialRoomCode);
    return () => {
      if (channelRef && myId) {
        channelRef.channel.publish("message", { type: "leave", payload: { id: myId } });
      }
    };
  }, [initialRoomCode]);

  const value: AblyRoomContextValue = useMemo(
    () => ({
      roomCode,
      players,
      myId,
      myName,
      isMaster,
      gameState,
      endOfTurnRevealsDisplay,
      joinRoom,
      leaveRoom,
      startGame,
      sendGameAction,
      ablyReady,
      error,
    }),
    [
      roomCode,
      players,
      myId,
      myName,
      isMaster,
      gameState,
      endOfTurnRevealsDisplay,
      joinRoom,
      leaveRoom,
      startGame,
      sendGameAction,
      ablyReady,
      error,
    ]
  );

  return (
    <AblyRoomContext.Provider value={value}>{children}</AblyRoomContext.Provider>
  );
}

export function useAblyRoom(): AblyRoomContextValue {
  const ctx = useContext(AblyRoomContext);
  if (!ctx) throw new Error("useAblyRoom must be used within AblyRoomProvider");
  return ctx;
}
