"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

interface ParallaxHeroImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}

export function ParallaxHeroImage({
  src,
  alt,
  className = "",
}: ParallaxHeroImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={prefersReduced ? undefined : { y, scale }}
        className="w-full h-full object-cover object-[65%_center] sm:object-center will-change-transform"
      />
    </div>
  );
}
