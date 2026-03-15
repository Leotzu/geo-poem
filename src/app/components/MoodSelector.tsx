"use client";

import { motion } from "framer-motion";
import type { Mood } from "@/lib/types";
import { MOOD_LABELS } from "@/lib/constants";

interface MoodSelectorProps {
  selected: Mood;
  onChange: (mood: Mood) => void;
}

const moods = Object.keys(MOOD_LABELS) as Mood[];

export default function MoodSelector({ selected, onChange }: MoodSelectorProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div
        className="flex items-center gap-1.5 px-3 py-2 rounded-full backdrop-blur-md"
        style={{ background: "rgba(10, 14, 26, 0.75)", border: "1px solid rgba(201, 168, 76, 0.15)" }}
      >
        {moods.map((mood) => (
          <button
            key={mood}
            onClick={() => onChange(mood)}
            className="relative px-3 py-1.5 text-xs tracking-wide rounded-full cursor-pointer transition-colors"
            style={{
              color: selected === mood ? "var(--color-background)" : "var(--color-muted)",
            }}
          >
            {selected === mood && (
              <motion.div
                layoutId="mood-pill"
                className="absolute inset-0 rounded-full"
                style={{ background: "var(--color-amber)" }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
              />
            )}
            <span className="relative z-10">{MOOD_LABELS[mood]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
