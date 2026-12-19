'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

/**
 * Razor-thin spring-smoothed page scroll progress indicator
 * rendered cleanly along the bottom hairline of the floating header.
 */
export const ScrollProgressRail: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`h-[1.5px] origin-left bg-gradient-to-r from-[#0052FF] via-[#60A5FA] to-[#0052FF] pointer-events-none ${className}`}
    />
  );
};

interface TiltSurface3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

/**
 * Hardware-accelerated 3D spring tilt surface with pointer-tracked specular sheen.
 * Uses only GPU compositor transforms and respects prefers-reduced-motion.
 */
export const TiltSurface3D: React.FC<TiltSurface3DProps> = ({
  children,
  className = '',
  maxTilt = 4.2,
  glare = true,
}) => {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [glarePos, setGlarePos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set((0.5 - py) * maxTilt * 2);

    if (glare) {
      setGlarePos({
        x: Math.round(px * 100),
        y: Math.round(py * 100),
        active: true,
      });
    }
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    if (glare) {
      setGlarePos((prev) => ({ ...prev, active: false }));
    }
  };

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1100px' }} className="w-full h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full h-full will-change-transform ${className}`}
      >
        {children}
        {glare && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
            style={{
              opacity: glarePos.active ? 1 : 0,
              background: `radial-gradient(420px circle at ${glarePos.x}% ${glarePos.y}%, rgba(96, 165, 250, 0.14), transparent 62%)`,
            }}
          />
        )}
      </motion.div>
    </div>
  );
};

interface CipherScrambleTextProps {
  text: string;
  className?: string;
}

const CIPHER_GLYPHS = '0123456789abcdefABCDEF';

/**
 * Cryptographic left-to-right character decode scramble.
 * Ideal for rotating vault tokens and live escrow hashes.
 */
export const CipherScrambleText: React.FC<CipherScrambleTextProps> = ({
  text,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [rendered, setRendered] = useState(text);
  const prevTextRef = useRef(text);

  useEffect(() => {
    if (prefersReduced || prevTextRef.current === text) {
      setRendered(text);
      prevTextRef.current = text;
      return;
    }

    prevTextRef.current = text;
    let rafId = 0;
    const duration = 340;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (i < lockedCount || ch === '_' || ch === '•' || ch === ' ' || ch === '-') {
          next += ch;
        } else {
          const idx = Math.floor((now * 0.08 + i * 7) % CIPHER_GLYPHS.length);
          next += CIPHER_GLYPHS[idx];
        }
      }
      setRendered(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setRendered(text);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text, prefersReduced]);

  return <span className={className}>{rendered}</span>;
};

interface OdometerNumberProps {
  value: number;
  format: (val: number) => string;
  className?: string;
}

/**
 * Smooth precision-damped numeric readout that glides between figures
 * with tabular alignment whenever calculator sliders or filters change.
 */
export const OdometerNumber: React.FC<OdometerNumberProps> = ({
  value,
  format,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const springVal = useSpring(value, {
    stiffness: 180,
    damping: 26,
    mass: 0.7,
  });

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    springVal.set(value);
  }, [value, prefersReduced, springVal]);

  useEffect(() => {
    if (prefersReduced) return;
    const unsubscribe = springVal.on('change', (latest) => {
      setDisplay(latest);
    });
    return unsubscribe;
  }, [springVal, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{format(display)}</span>;
};

interface KineticRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Architectural masked reveal for headings and structured sections.
 */
export const KineticReveal: React.FC<KineticRevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 18,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MagneticWrapProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle spring magnetic cursor attraction for primary CTAs (max 4px pull).
 */
export const MagneticWrap: React.FC<MagneticWrapProps> = ({
  children,
  className = '',
  strength = 4,
}) => {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.4 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, dx)) * strength);
    rawY.set(Math.max(-1, Math.min(1, dy)) * strength);
  };

  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (prefersReduced) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x, y }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
};
