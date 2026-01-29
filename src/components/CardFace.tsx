"use client";

import type { Card as CardType } from "@/lib/trio/types";

interface CardFaceProps {
  card: CardType;
  faceUp?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-10 h-14",
  md: "w-14 h-20",
  lg: "w-20 h-28",
};

/** Tamanho do número na carta: ocupa bastante espaço sem aumentar a carta */
const sizeNumberClasses = {
  sm: "text-base",
  md: "text-2xl",
  lg: "text-4xl",
};

/** Cores fortes e bem distintas por número (1–12), sem tons pastel */
const CARD_VALUE_COLORS: Record<number, string> = {
  1: "bg-red-500 text-white border-red-700",
  2: "bg-orange-500 text-white border-orange-700",
  3: "bg-amber-500 text-white border-amber-700",
  4: "bg-yellow-400 text-yellow-950 border-yellow-600",
  5: "bg-lime-500 text-white border-lime-700",
  6: "bg-green-500 text-white border-green-700",
  7: "bg-teal-500 text-white border-teal-700",
  8: "bg-cyan-500 text-white border-cyan-800",
  9: "bg-blue-500 text-white border-blue-700",
  10: "bg-indigo-500 text-white border-indigo-700",
  11: "bg-purple-500 text-white border-purple-700",
  12: "bg-pink-500 text-white border-pink-700",
};

export function CardFace({ card, faceUp = true, size = "md", className = "" }: CardFaceProps) {
  if (!faceUp) {
    return (
      <div
        className={`card-back ${sizeClasses[size]} flex items-center justify-center ${className}`}
        aria-label="Carta virada"
      />
    );
  }
  const colorClass = CARD_VALUE_COLORS[card.value] ?? "bg-trio-cream text-trio-dark border-trio-gold/30";
  return (
    <div
      className={`card-face ${sizeClasses[size]} ${sizeNumberClasses[size]} flex items-center justify-center font-display font-bold border-2 ${colorClass} ${className}`}
      aria-label={`Carta ${card.value}`}
    >
      {card.value}
    </div>
  );
}
