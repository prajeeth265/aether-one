"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

interface NavbarProps {
  activeSection: number;
  scrollPct: number;
  onNavigate: (id: string) => void;
}

const NAV_ITEMS = [
  { id: "hero", label: "Overview" },
  { id: "reveal", label: "Architecture" },
  { id: "innovation", label: "Innovation" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Inquire" },
];

export default function Navbar({
  activeSection,
  scrollPct,
  onNavigate,
}: NavbarProps) {
  const [open, setOpen] = useState(false);

  const handleLink = (id: string) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-8 sm:pt-6">
      <nav
        className="relative mx-auto flex max-w-6xl items-center justify-between overflow-hidden rounded-full border border-white/12 bg-[#0a0c12]/65 px-5 py-3 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
        aria-label="Primary Navigation"
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLink("hero")}
          className="group flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00e5ff] opacity-55" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#00e5ff]" />
          </span>
          <span className="text-xs font-semibold tracking-[0.28em] text-white uppercase">
            Aether <span className="text-zinc-400 font-normal">One</span>
          </span>
        </button>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item, idx) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleLink(item.id)}
                className={`relative text-[11px] font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                  activeSection === idx
                    ? "text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
                {activeSection === idx && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className="absolute -bottom-1.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* Right CTA */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleLink("contact")}
            className="hidden rounded-full border border-[#00e5ff]/45 bg-[#00e5ff]/10 px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#b8f7ff] uppercase transition-all hover:bg-[#00e5ff] hover:text-black md:inline-flex cursor-pointer"
          >
            Reserve
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-200 md:hidden cursor-pointer"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Scroll Progress Hairline */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-left bg-gradient-to-r from-[#6e7bff] via-[#00e5ff] to-white opacity-75"
          style={{ transform: `scaleX(${scrollPct})` }}
        />
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
            className="mx-auto mt-3 max-w-6xl rounded-3xl border border-white/12 bg-[#0a0c12]/90 p-5 backdrop-blur-2xl md:hidden"
          >
            <ul className="flex flex-col gap-3">
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleLink(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-xs tracking-[0.2em] uppercase transition-colors ${
                      activeSection === idx
                        ? "bg-white/10 text-[#00e5ff]"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      0{idx + 1}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
