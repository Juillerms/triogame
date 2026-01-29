"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-trio-dark via-trio-felt/20 to-trio-dark p-6">
      <div className="text-center mb-16">
        <h1 className="font-display text-6xl md:text-8xl text-trio-gold tracking-wider drop-shadow-lg">
          TRIO
        </h1>
        <p className="mt-4 text-trio-cream/80 text-lg">
          Memória · Dedução · Instinto
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full max-w-md">
        <Link
          href="/criar-sala"
          className="flex-1 py-5 px-8 rounded-2xl bg-trio-gold text-trio-dark font-bold text-xl uppercase tracking-wider shadow-lg hover:bg-amber-400 hover:scale-105 transition-all duration-200 text-center"
        >
          Criar sala
        </Link>
        <Link
          href="/entrar-sala"
          className="flex-1 py-5 px-8 rounded-2xl border-2 border-trio-gold text-trio-gold font-bold text-xl uppercase tracking-wider hover:bg-trio-gold/10 hover:scale-105 transition-all duration-200 text-center"
        >
          Entrar na sala
        </Link>
      </div>

      <p className="mt-12 text-trio-cream/60 text-sm max-w-xs text-center">
        O mestre cria a sala e compartilha o código. Os outros jogadores entram
        com o código e quando todos estiverem no saguão, o jogo começa.
      </p>
    </main>
  );
}
