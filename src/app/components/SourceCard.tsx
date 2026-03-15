"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { PoemLine } from "@/lib/types";
import { SOURCE_TYPE_COLORS } from "@/lib/constants";

interface SourceCardProps {
  line: PoemLine;
  isOpen: boolean;
  onToggle: () => void;
}

export default function SourceCard({ line, isOpen, onToggle }: SourceCardProps) {
  const color = SOURCE_TYPE_COLORS[line.sourceType] || "#888";

  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-start gap-3 py-2">
          <div
            className="w-0.5 self-stretch rounded-full shrink-0 mt-1"
            style={{ background: color }}
          />
          <p
            className="text-lg leading-relaxed"
            style={{ fontFamily: "var(--font-serif)", color: "var(--color-warm-white)" }}
          >
            {line.text}
          </p>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden ml-5"
          >
            <div
              className="rounded-lg p-3 mb-2 text-sm space-y-1"
              style={{ background: "var(--color-surface)" }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-medium uppercase tracking-wider px-1.5 py-0.5 rounded"
                  style={{ color, background: `${color}18` }}
                >
                  {line.sourceType}
                </span>
                <span style={{ color: "var(--color-warm-white)" }}>
                  {line.sourceName}
                </span>
              </div>

              {line.sourceDate && (
                <p style={{ color: "var(--color-muted)" }}>{line.sourceDate}</p>
              )}

              {line.context && (
                <p style={{ color: "var(--color-muted)" }}>{line.context}</p>
              )}

              {line.sourceUrl && (
                <a
                  href={line.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs underline underline-offset-2 hover:opacity-80"
                  style={{ color: "var(--color-amber)" }}
                >
                  View source
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
