"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "glass" | "ghost";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  cursorLabel?: string;
}

export default function MagneticButton({
  children,
  onClick,
  href,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
  cursorLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * 0.22,
      y: (e.clientY - cy) * 0.22,
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const variantClasses =
    variant === "primary"
      ? "bg-white text-black hover:bg-[#d8f8ff] shadow-[0_0_40px_rgba(0,229,255,0.28)] border border-white/60"
      : variant === "glass"
        ? "bg-white/[0.06] text-white border border-white/15 hover:border-[#00e5ff]/60 hover:bg-white/[0.11] backdrop-blur-xl"
        : "bg-transparent text-zinc-300 border border-white/10 hover:text-white hover:border-white/30";

  const innerClass = `group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all duration-300 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${className}`;

  const content = (
    <>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 260, damping: 18, mass: 0.4 }}
      className="inline-block"
      data-cursor={cursorLabel ?? "action"}
    >
      {href ? (
        <a
          href={href}
          onClick={(e) => {
            if (onClick) {
              e.preventDefault();
              onClick();
            }
          }}
          className={innerClass}
        >
          {content}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={innerClass}
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
