"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

const greetings = [
  { text: "مرحباً", language: "ARABIC" },
  { text: "स्वागत है", language: "HINDI" },
  { text: "Welcome", language: "ENGLISH" },
];

export default function AuthVisual({
  mode = "login",
}: {
  mode?: "login" | "register";
}) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % greetings.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const title =
    mode === "login"
      ? "Your voice workspace awaits."
      : "Give your ideas a voice.";

  return (
    <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-[#0B1626] p-10 text-white lg:flex xl:p-14">
      <div className="pointer-events-none absolute -start-40 -top-40 h-96 w-96 rounded-full bg-[#0E8A5F]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -end-20 h-96 w-96 rounded-full bg-[#C9A85C]/10 blur-[100px]" />

      <div className="relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight">
          BoliBridge <span className="text-[#C9A85C]">AI</span>
        </Link>
        <p className="mt-2 text-[10px] font-semibold tracking-[0.25em] text-white/40">
          ONE API. EVERY VOICE.
        </p>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl py-12">
        <div className="relative flex h-64 items-center justify-center sm:h-72">
          <div className="absolute h-52 w-52 rounded-full border border-[#C9A85C]/20" />
          <div className="absolute h-64 w-64 rounded-full border border-[#0E8A5F]/25" />

          <svg
            viewBox="0 0 520 220"
            role="img"
            aria-label="Decorative animated sound waveform bridge"
            className="relative z-10 w-full overflow-visible"
          >
            {Array.from({ length: 13 }).map((_, index) => {
              const y = 110 + (index - 6) * 7;
              const curve = 35 + index * 2;

              return (
                <motion.path
                  key={index}
                  d={`M 15 ${y + 25} Q 130 ${y - curve} 260 ${y} T 505 ${y - 25}`}
                  fill="none"
                  stroke={index % 2 === 0 ? "#C9A85C" : "#0E8A5F"}
                  strokeWidth={index % 3 === 0 ? 2.2 : 1.2}
                  strokeLinecap="round"
                  initial={false}
                  animate={
                    reduceMotion
                      ? { opacity: 0.7 }
                      : {
                          opacity: [0.25, 0.85, 0.25],
                          pathLength: [0.65, 1, 0.65],
                        }
                  }
                  transition={{
                    duration: 3 + index * 0.13,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.08,
                  }}
                />
              );
            })}
          </svg>

          <div className="absolute bottom-2 start-0 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <p className="text-[9px] font-bold tracking-[0.2em] text-[#C9A85C]">SPEECH INPUT</p>
            <p className="mt-1 text-xs text-white/80">Arabic · Hindi · English</p>
          </div>

          <div className="absolute end-0 top-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <p className="text-[9px] font-bold tracking-[0.2em] text-[#0ECA91]">VOICE OUTPUT</p>
            <p className="mt-1 text-xs text-white/80">Natural AI speech</p>
          </div>
        </div>

        <div className="mt-9 text-center">
          <p className="text-xs font-bold tracking-[0.25em] text-[#C9A85C]">
            {mode === "login" ? "WELCOME BACK" : "START BUILDING"}
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight xl:text-4xl">
            {title}
          </h2>

          <div className="mt-7 flex min-h-16 flex-col items-center justify-center">
            <motion.p
              key={active}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              dir={active === 0 ? "rtl" : "auto"}
              className="text-3xl font-semibold text-[#C9A85C]"
            >
              {greetings[active].text}
            </motion.p>
            <p className="mt-1 text-[9px] font-semibold tracking-[0.2em] text-white/40">
              {greetings[active].language}
            </p>
          </div>

          <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-white/55">
            One developer platform for Speech-to-Text, Text-to-Speech,
            dialect intelligence and voice translation.
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[9px] font-semibold tracking-[0.18em] text-white/35">
        <span>BUILT FOR EVERY VOICE</span>
        <span>INDIA · GULF · BEYOND</span>
      </div>
    </aside>
  );
}
