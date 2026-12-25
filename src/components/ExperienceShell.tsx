"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowDown,
  ArrowUpRight,
  Cpu,
  Layers,
  Radio,
  Sparkles,
  Volume2,
} from "lucide-react";
import { scrollState } from "@/lib/scrollState";
import Navbar from "./ui/Navbar";
import CustomCursor from "./ui/CustomCursor";
import Preloader from "./ui/Preloader";
import MagneticButton from "./ui/MagneticButton";
import ContactForm from "./ui/ContactForm";

const SceneCanvas = dynamic(() => import("./three/SceneCanvas"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 z-0 bg-[#050507]" />,
});

const LIGHTING_PRESETS = [
  { id: "cyan" as const, label: "Cyan Pulse", swatch: "from-[#00e5ff] to-[#007a99]" },
  { id: "violet" as const, label: "Violet Aura", swatch: "from-[#9b7bff] to-[#4636a8]" },
  { id: "studio" as const, label: "Pure Studio", swatch: "from-[#f0f4ff] to-[#7c8da8]" },
  { id: "obsidian" as const, label: "Obsidian Edge", swatch: "from-[#28f7ff] to-[#111927]" },
];

const INNOVATIONS = [
  {
    index: "01",
    icon: Volume2,
    title: "Adaptive Spatial Engine",
    metric: "1,000 Hz",
    metricLabel: "Head-Tracking Calibration",
    description:
      "Dual-chamber 50mm neodymium drivers paired with real-time binaural ray-tracing anchor every instrument in physical space around you.",
  },
  {
    index: "02",
    icon: Cpu,
    title: "Neural DSP Array",
    metric: "48 dB",
    metricLabel: "Active Noise Silence",
    description:
      "Custom onboard silicon samples ambient acoustics 48,000 times per second, canceling distractions without compressing harmonic warmth.",
  },
  {
    index: "03",
    icon: Radio,
    title: "Lossless Optical Link",
    metric: "2.4 ms",
    metricLabel: "End-to-End Latency",
    description:
      "Uncompressed 24-bit / 96 kHz spatial streaming engineered for mastering rooms, cinema scoring, and pure untethered fidelity.",
  },
];

const EXPLODED_SPECS = [
  { code: "01", label: "Sapphire Glass Touch Plate", detail: "Anti-reflective, zero-drift capacitive control" },
  { code: "02", label: "Electric Acoustic Halo", detail: "Anodized diffuser with reactive status luminescence" },
  { code: "03", label: "50mm Dual Neodymium Core", detail: "Copper-silver voice coil & pleated titanium dome" },
  { code: "04", label: "Neural Audio PCB", detail: "Custom DSP silicon & isolated lithium cell architecture" },
];

export default function ExperienceShell() {
  const mainRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [inspectExplode, setInspectExplode] = useState(false);
  const [lightingPreset, setLightingPreset] = useState<
    "studio" | "cyan" | "violet" | "obsidian"
  >("cyan");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    scrollState.reducedMotion = prefersReduced;

    let rafId = 0;
    let lenis: Lenis | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const ctx = gsap.context(() => {
      // Master scroll timeline driving 3D camera, rotation, exploded view & lighting
      ScrollTrigger.create({
        trigger: mainRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollState.targetProgress = self.progress;
          setScrollPct(self.progress);
        },
      });

      // Track active section cleanly in both scroll directions
      const sectionIds = ["hero", "reveal", "innovation", "experience", "contact"];
      sectionIds.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top center",
          end: "bottom center",
          onEnter: () => {
            setActiveSection(idx);
            if (idx !== 1 && scrollState.inspectExplode) {
              scrollState.inspectExplode = false;
              setInspectExplode(false);
            }
          },
          onEnterBack: () => {
            setActiveSection(idx);
            if (idx !== 1 && scrollState.inspectExplode) {
              scrollState.inspectExplode = false;
              setInspectExplode(false);
            }
          },
        });
      });

      // Section text reveal choreography synced with scroll
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: prefersReduced ? 0 : 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 82%",
              end: "top 40%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, mainRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = (id: string) => {
    if (id !== "reveal" && scrollState.inspectExplode) {
      scrollState.inspectExplode = false;
      setInspectExplode(false);
    }
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.35 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const toggleExplode = () => {
    setInspectExplode((prev) => {
      const next = !prev;
      scrollState.inspectExplode = next;
      return next;
    });
  };

  const selectLighting = (preset: "studio" | "cyan" | "violet" | "obsidian") => {
    setLightingPreset(preset);
    scrollState.lightingPreset = preset;
  };

  // Ambient subtle gradient shift matching active lighting preset
  const presetAmbient =
    lightingPreset === "violet"
      ? "from-[#18102e]/60 via-transparent to-[#050507]"
      : lightingPreset === "studio"
        ? "from-[#1e2636]/50 via-transparent to-[#050507]"
        : lightingPreset === "obsidian"
          ? "from-[#061821]/60 via-transparent to-[#050507]"
          : "from-[#041d29]/55 via-transparent to-[#050507]";

  return (
    <div ref={mainRef} className="relative min-h-screen overflow-x-clip bg-[#050507] text-white">
      <Preloader />
      <CustomCursor />

      {/* Persistent Interactive 3D Canvas */}
      <SceneCanvas />

      {/* Subtle Ambient Radial Atmosphere */}
      <div
        className={`pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b ${presetAmbient} transition-colors duration-700`}
        aria-hidden="true"
      />
      {/* Ultra-subtle Film Grain & Chromatic Edge Vignette */}
      <div className="film-grain pointer-events-none fixed inset-0 z-[2]" aria-hidden="true" />
      <div className="chromatic-vignette pointer-events-none fixed inset-0 z-[3]" aria-hidden="true" />

      {/* Floating Glass Navbar */}
      <Navbar
        activeSection={activeSection}
        scrollPct={scrollPct}
        onNavigate={handleNavigate}
      />

      {/* Side Progress Dots (Desktop) */}
      <aside
        className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3.5 lg:flex"
        aria-label="Section Progress"
      >
        {["hero", "reveal", "innovation", "experience", "contact"].map((id, idx) => (
          <button
            key={id}
            type="button"
            onClick={() => handleNavigate(id)}
            aria-label={`Jump to section ${idx + 1}`}
            className="group relative flex h-5 w-5 items-center justify-center cursor-pointer"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                activeSection === idx
                  ? "h-2.5 w-2.5 bg-[#00e5ff] shadow-[0_0_12px_#00e5ff]"
                  : "h-1.5 w-1.5 bg-white/25 group-hover:bg-white/70"
              }`}
            />
          </button>
        ))}
      </aside>

      {/* Scrolling Cinematic Content Layer */}
      <main className="relative z-10">
        {/* ============================================================
            SECTION 1 — HERO
        ============================================================ */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col items-center justify-between px-6 pb-12 pt-32 text-center sm:px-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[10px] font-medium tracking-[0.28em] text-[#b8f7ff] uppercase backdrop-blur-xl"
          >
            <Sparkles className="h-3 w-3 text-[#00e5ff]" />
            <span>Aether One · Flagship Spatial Audio</span>
          </motion.div>

          <div className="my-auto flex flex-col items-center">
            <motion.h1
              initial={{ opacity: 0, y: 34 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-5xl text-[clamp(2.8rem,7.8vw,6.8rem)] font-extralight leading-[0.94] tracking-[0.06em] text-white uppercase drop-shadow-[0_10px_40px_rgba(0,0,0,0.85)]"
            >
              BEYOND THE{" "}
              <span className="bg-gradient-to-b from-white via-[#d4f7ff] to-[#68c9e0] bg-clip-text font-medium text-transparent">
                ORDINARY.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-sm font-light tracking-[0.08em] text-zinc-300 sm:text-base"
            >
              Experience innovation through a different dimension.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
            >
              <MagneticButton
                variant="primary"
                onClick={() => handleNavigate("reveal")}
              >
                Explore Experience
                <ArrowDown className="h-3.5 w-3.5" />
              </MagneticButton>
              <MagneticButton
                variant="glass"
                onClick={() => handleNavigate("contact")}
              >
                Private Allocation
              </MagneticButton>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.0 }}
            className="flex flex-col items-center gap-3 text-[10px] tracking-[0.34em] text-zinc-400 uppercase"
          >
            <span>Scroll to dissect</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.0, ease: "easeInOut" }}
              className="h-10 w-[1px] bg-gradient-to-b from-[#00e5ff] to-transparent"
            />
          </motion.div>
        </section>

        {/* ============================================================
            SECTION 2 — THE REVEAL (Exploded 3D Architecture)
        ============================================================ */}
        <section
          id="reveal"
          className="relative flex min-h-[155vh] flex-col justify-center px-6 py-28 sm:px-12 lg:px-20"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
            <div data-reveal className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.32em] text-[#00e5ff] uppercase">
                02 — The Reveal
              </p>
              <h2 className="mt-4 text-4xl font-extralight leading-[1.06] tracking-[0.02em] text-white sm:text-5xl lg:text-6xl">
                Precision,{" "}
                <span className="font-normal text-zinc-300">unfolded.</span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
                As you scroll, Aether One separates layer by layer—revealing machined Grade-5 titanium shells, sapphire capacitive plates, copper-silver voice coils, and isolated neural audio silicon suspended in zero gravity.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton variant="glass" onClick={toggleExplode}>
                  <Layers className="h-3.5 w-3.5 text-[#00e5ff]" />
                  {inspectExplode ? "Reassemble Core" : "Lock Exploded View"}
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-3" />

            <div className="flex flex-col gap-3.5 lg:col-span-4">
              {EXPLODED_SPECS.map((spec) => (
                <div
                  key={spec.code}
                  data-reveal
                  className="group rounded-2xl border border-white/12 bg-[#070a11]/82 p-4 backdrop-blur-2xl transition-all duration-300 hover:border-[#00e5ff]/45 hover:bg-[#0c1220]/88 sm:bg-[#080b12]/66"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium tracking-[0.12em] text-white uppercase">
                      {spec.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#00e5ff]">
                      {spec.code}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400">{spec.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3 — INNOVATION (Three Key Engineering Pillars)
        ============================================================ */}
        <section
          id="innovation"
          className="relative flex min-h-[135vh] flex-col justify-center px-6 py-28 sm:px-12 lg:px-20"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12">
            {/* Left space intentionally frames the live 3D headset */}
            <div className="hidden lg:col-span-5 lg:block" />

            <div className="lg:col-span-7">
              <div data-reveal>
                <p className="text-[11px] font-semibold tracking-[0.32em] text-[#00e5ff] uppercase">
                  03 — Innovation
                </p>
                <h2 className="mt-4 text-4xl font-extralight leading-[1.06] text-white sm:text-5xl">
                  Engineered beyond{" "}
                  <span className="bg-gradient-to-r from-white to-[#00e5ff] bg-clip-text font-normal text-transparent">
                    human hearing.
                  </span>
                </h2>
              </div>

              <div className="mt-10 grid gap-5 sm:grid-cols-3">
                {INNOVATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.index}
                      data-reveal
                      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#080b12]/68 p-6 backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1.5 hover:border-[#00e5ff]/50 hover:shadow-[0_20px_60px_rgba(0,229,255,0.12)]"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e5ff]/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#00e5ff]">
                            <Icon className="h-4.5 w-4.5" />
                          </span>
                          <span className="font-mono text-[10px] tracking-widest text-zinc-500">
                            {item.index}
                          </span>
                        </div>

                        <h3 className="mt-6 text-base font-medium tracking-[0.02em] text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-white/10 pt-4">
                        <div className="text-2xl font-light tracking-tight text-white">
                          {item.metric}
                        </div>
                        <div className="mt-0.5 text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                          {item.metricLabel}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 4 — THE EXPERIENCE (Interactive Studio Lighting)
        ============================================================ */}
        <section
          id="experience"
          className="relative flex min-h-[120vh] flex-col items-center justify-between px-6 py-28 text-center sm:px-12"
        >
          <div data-reveal className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-[#00e5ff] uppercase">
              04 — The Experience
            </p>
            <h2 className="mt-4 text-4xl font-extralight leading-[1.06] text-white sm:text-5xl lg:text-6xl">
              Sculpted by light.{" "}
              <span className="font-normal text-zinc-300">Tuned to you.</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Shift the studio lighting rig below and watch Aether One&apos;s anodized titanium finish, sapphire touch plates, and acoustic halo respond in real time.
            </p>
          </div>

          {/* Interactive Lighting Preset Dock */}
          <div
            data-reveal
            className="mt-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/12 bg-[#080b12]/72 p-2.5 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.65)]"
          >
            {LIGHTING_PRESETS.map((preset) => {
              const active = lightingPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectLighting(preset.id)}
                  className={`flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase transition-all cursor-pointer ${
                    active
                      ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.3)]"
                      : "text-zinc-300 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${preset.swatch}`}
                  />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            SECTION 5 — FINAL CTA & CONTACT
        ============================================================ */}
        <section
          id="contact"
          className="relative flex min-h-screen flex-col justify-center px-6 py-28 sm:px-12 lg:px-20"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
            <div data-reveal className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.32em] text-[#00e5ff] uppercase">
                05 — Final Allocation
              </p>
              <h2 className="mt-4 text-4xl font-extralight leading-[1.04] text-white sm:text-5xl lg:text-6xl">
                Reserve your{" "}
                <span className="bg-gradient-to-r from-white via-[#c7f6ff] to-[#00e5ff] bg-clip-text font-normal text-transparent">
                  dimension.
                </span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
                The inaugural Founder&apos;s Edition is limited to 1,000 serialized units worldwide. Submit your inquiry for private allocation or schedule an acoustic studio session.
              </p>

              <div className="mt-8 flex flex-wrap gap-6 border-t border-white/10 pt-6 text-xs text-zinc-400">
                <div>
                  <div className="font-mono text-lg text-white">1,000</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.2em] uppercase">
                    Numbered Units
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg text-white">Q2 2027</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.2em] uppercase">
                    First Dispatch
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg text-white">38 hrs</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.2em] uppercase">
                    Spatial Playback
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <MagneticButton
                  variant="glass"
                  onClick={() => handleNavigate("hero")}
                >
                  Replay Film
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </MagneticButton>
              </div>
            </div>

            <div data-reveal className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      {/* Elegant Minimal Footer with Personal Copyright */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050507]/85 px-6 py-10 backdrop-blur-xl sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5 text-[11px] tracking-[0.28em] text-zinc-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff]" />
            <span>Aether One</span>
          </div>

          <p className="group cursor-default text-xs tracking-[0.12em] text-zinc-400 transition-colors duration-300 hover:text-white">
            <span className="relative inline-block">
              © 2026 Prajeeth Ramanna. All Rights Reserved.
              <span className="absolute -bottom-1 left-0 h-[1px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#6e7bff] via-[#00e5ff] to-white transition-transform duration-500 group-hover:scale-x-100" />
            </span>
          </p>

          <div className="flex items-center gap-5 text-[10px] tracking-[0.22em] text-zinc-500 uppercase">
            <button
              type="button"
              onClick={() => handleNavigate("hero")}
              className="transition-colors hover:text-white cursor-pointer"
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("reveal")}
              className="transition-colors hover:text-white cursor-pointer"
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("contact")}
              className="transition-colors hover:text-white cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
