"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scrollState } from "@/lib/scrollState";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let val = 0;
    const timer = setInterval(() => {
      const target = scrollState.sceneReady ? 100 : 88;
      val += scrollState.sceneReady ? 14 : 6;
      if (val >= target) val = target;
      setProgress(val);
      if (val >= 100) {
        clearInterval(timer);
        setTimeout(() => setDone(true), 240);
      }
    }, 45);

    // Failsafe so slow WebGL devices never stall
    const failsafe = setTimeout(() => {
      setProgress(100);
      setDone(true);
    }, 2600);

    return () => {
      clearInterval(timer);
      clearTimeout(failsafe);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050507]"
          aria-live="polite"
        >
          <div className="relative flex h-28 w-28 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-white/10 border-t-[#00e5ff]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 3.8, ease: "linear" }}
              className="absolute inset-3 rounded-full border border-white/10 border-b-[#6e7bff]"
            />
            <span className="font-mono text-xs tracking-[0.25em] text-white/90">
              {String(Math.round(progress)).padStart(3, "0")}
            </span>
          </div>
          <p className="mt-8 text-[11px] font-medium tracking-[0.42em] text-zinc-400 uppercase">
            Calibrating Acoustics
          </p>
          <div className="mt-4 h-[1px] w-44 overflow-hidden bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-[#6e7bff] via-[#00e5ff] to-white"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
