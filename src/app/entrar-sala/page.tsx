"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isValidRoomCode } from "@/lib/roomCode";

export default function EntrarSalaPage() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim().replace(/\s/g, "");
    if (!trimmedName || !isValidRoomCode(trimmedCode)) return;
    sessionStorage.setItem("trio_master", "0");
    sessionStorage.setItem("trio_name", trimmedName);
    sessionStorage.setItem("trio_room", trimmedCode);
    router.push(`/sala/${trimmedCode}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-trio-gold uppercase tracking-wider text-center mb-8">
          Entrar na sala
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-trio-cream/80 text-sm mb-2">
              Seu apelido
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João"
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-trio-dark border border-trio-gold/40 text-trio-cream placeholder-trio-cream/40 focus:outline-none focus:ring-2 focus:ring-trio-gold/50"
            />
          </div>
          <div>
            <label htmlFor="code" className="block text-trio-cream/80 text-sm mb-2">
              Código da sala (6 dígitos)
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              className="w-full px-4 py-3 rounded-xl bg-trio-dark border border-trio-gold/40 text-trio-cream font-mono text-xl tracking-widest placeholder-trio-cream/40 focus:outline-none focus:ring-2 focus:ring-trio-gold/50"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim() || !isValidRoomCode(code.replace(/\s/g, ""))}
            className="w-full py-4 rounded-xl bg-trio-gold text-trio-dark font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-400 transition-colors"
          >
            Entrar
          </button>
        </form>
        <Link href="/" className="block mt-6 text-center text-trio-cream/70 hover:text-trio-cream text-sm">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
