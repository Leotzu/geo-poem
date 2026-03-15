"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Poem } from "@/lib/types";
import SourceCard from "./SourceCard";
import LoadingState from "./LoadingState";

interface PoemPanelProps {
  poem: Poem | null;
  isLoading: boolean;
  loadingCity: string;
  error: string | null;
  onRegenerate: () => void;
  onClose: () => void;
}

export default function PoemPanel({
  poem,
  isLoading,
  loadingCity,
  error,
  onRegenerate,
  onClose,
}: PoemPanelProps) {
  const [expandedLine, setExpandedLine] = useState<number | null>(null);
  const isVisible = isLoading || poem !== null || error !== null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 260 }}
          className="fixed top-0 right-0 h-full w-full sm:w-[420px] z-50 overflow-y-auto"
          style={{ background: "var(--color-background)", borderLeft: "1px solid var(--color-surface-hover)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 sticky top-0 z-10"
            style={{ background: "var(--color-background)" }}
          >
            {poem && (
              <div className="flex items-center gap-2">
                <span className="text-xs tracking-widest uppercase" style={{ color: "var(--color-muted)" }}>
                  {poem.location.city}, {poem.location.country}
                </span>
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ color: "var(--color-amber)", background: "var(--color-surface)" }}>
                  {poem.mood}
                </span>
              </div>
            )}
            <button
              onClick={onClose}
              className="text-xl leading-none p-1 hover:opacity-70 cursor-pointer ml-auto"
              style={{ color: "var(--color-muted)" }}
              aria-label="Close panel"
            >
              &times;
            </button>
          </div>

          {/* Content */}
          <div className="px-6 pb-8">
            {isLoading && <LoadingState city={loadingCity} />}

            {error && (
              <div className="p-4 rounded-lg text-sm" style={{ background: "var(--color-surface)", color: "#d17d4a" }}>
                <p className="font-medium mb-1">Something went wrong</p>
                <p style={{ color: "var(--color-muted)" }}>{error}</p>
                <button
                  onClick={onRegenerate}
                  className="mt-3 text-xs underline underline-offset-2 cursor-pointer"
                  style={{ color: "var(--color-amber)" }}
                >
                  Try again
                </button>
              </div>
            )}

            {poem && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <h2
                  className="text-2xl mb-6 leading-snug"
                  style={{ fontFamily: "var(--font-serif)", color: "var(--color-warm-white)" }}
                >
                  {poem.title}
                </h2>

                <div className="space-y-1">
                  {poem.lines.map((line, i) => (
                    <SourceCard
                      key={i}
                      line={line}
                      isOpen={expandedLine === i}
                      onToggle={() => setExpandedLine(expandedLine === i ? null : i)}
                    />
                  ))}
                </div>

                <div className="mt-8 flex items-center gap-3">
                  <button
                    onClick={onRegenerate}
                    className="text-xs tracking-wider uppercase px-4 py-2 rounded-full cursor-pointer transition-colors"
                    style={{
                      border: "1px solid var(--color-amber-dim)",
                      color: "var(--color-amber)",
                    }}
                  >
                    Regenerate
                  </button>
                  <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                    Click any line to see its source
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
