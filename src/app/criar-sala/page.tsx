"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { generateRoomCode } from "@/lib/roomCode";

export default function CriarSalaPage() {
  const [name, setName] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const newCode = generateRoomCode();
    setCode(newCode);
    sessionStorage.setItem("trio_master", "1");
    sessionStorage.setItem("trio_name", trimmed);
    sessionStorage.setItem("trio_room", newCode);
  };

  const goToLobby = () => {
    if (code) router.push(`/sala/${code}`);
  };

  if (code) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark">
        <div className="bg-trio-felt/40 border border-trio-gold/30 rounded-2xl p-8 max-w-md w-full text-center">
          <h2 className="font-display text-2xl text-trio-gold uppercase tracking-wider mb-2">
            Sala criada
          </h2>
          <p className="text-trio-cream/80 mb-6">
            Compartilhe o código com os outros jogadores:
          </p>
          <p className="font-mono text-4xl tracking-[0.4em] text-trio-gold mb-8">
            {code}
          </p>
          <button
            type="button"
            onClick={goToLobby}
            className="w-full py-4 rounded-xl bg-trio-gold text-trio-dark font-bold uppercase tracking-wider hover:bg-amber-400 transition-colors"
          >
            Ir para o saguão
          </button>
        </div>
        <Link href="/" className="mt-6 text-trio-cream/70 hover:text-trio-cream text-sm">
          Voltar ao início
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-trio-gold uppercase tracking-wider text-center mb-8">
          Criar sala
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-trio-cream/80 text-sm mb-2">
              Seu nome (mestre)
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Maria"
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-trio-dark border border-trio-gold/40 text-trio-cream placeholder-trio-cream/40 focus:outline-none focus:ring-2 focus:ring-trio-gold/50"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-4 rounded-xl bg-trio-gold text-trio-dark font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-400 transition-colors"
          >
            Criar sala
          </button>
        </form>
        <Link href="/" className="block mt-6 text-center text-trio-cream/70 hover:text-trio-cream text-sm">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
