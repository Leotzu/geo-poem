"use client";

import { motion } from "framer-motion";

export default function LoadingState({ city }: { city: string }) {
  return (
    <div className="space-y-6 p-6">
      <motion.p
        className="text-sm tracking-widest uppercase"
        style={{ color: "var(--color-muted)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        composing for {city}...
      </motion.p>

      <div className="space-y-4">
        {[0.8, 1, 0.6, 0.9, 0.5, 0.7].map((width, i) => (
          <motion.div
            key={i}
            className="h-4 rounded"
            style={{
              width: `${width * 100}%`,
              background: "var(--color-surface-hover)",
            }}
            initial={{ opacity: 0.3 }}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}
