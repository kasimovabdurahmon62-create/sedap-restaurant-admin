"use client";

import React, { useEffect, useRef } from "react";

export function MouseAura() {
  const primaryRef = useRef<HTMLDivElement>(null);
  const secondaryRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;
    let trailX = targetX;
    let trailY = targetY;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    window.addEventListener("pointermove", handleMove, { passive: true });

    const animate = () => {
      // Smooth spring-like interpolation for primary and lagging secondary aura
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      trailX += (targetX - trailX) * 0.07;
      trailY += (targetY - trailY) * 0.07;

      if (primaryRef.current) {
        primaryRef.current.style.transform = `translate3d(${curX - 210}px, ${curY - 210}px, 0)`;
      }
      if (secondaryRef.current) {
        secondaryRef.current.style.transform = `translate3d(${trailX - 260}px, ${trailY - 260}px, 0)`;
      }
      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX - 70}px, ${targetY - 70}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Lagging Cyan-Blue Outer Halo */}
      <div
        ref={secondaryRef}
        className="absolute left-0 top-0 h-[520px] w-[520px] rounded-full opacity-55 blur-[110px] transition-opacity duration-500 will-change-transform dark:opacity-45"
        style={{
          background:
            "radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(16,185,129,0.22) 45%, transparent 72%)",
        }}
      />

      {/* Responsive Emerald Primary Aura */}
      <div
        ref={primaryRef}
        className="absolute left-0 top-0 h-[420px] w-[420px] rounded-full opacity-75 blur-[80px] will-change-transform dark:opacity-65"
        style={{
          background:
            "radial-gradient(circle, rgba(0,176,116,0.52) 0%, rgba(20,184,166,0.26) 45%, transparent 70%)",
        }}
      />

      {/* Crisp Cursor Core Glow */}
      <div
        ref={coreRef}
        className="absolute left-0 top-0 h-[140px] w-[140px] rounded-full opacity-65 blur-[32px] will-change-transform dark:opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(52,211,153,0.55) 0%, rgba(0,176,116,0.18) 55%, transparent 75%)",
        }}
      />
    </div>
  );
}
