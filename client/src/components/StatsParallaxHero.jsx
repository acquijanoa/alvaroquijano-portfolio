import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { DiseaseMappingTiles } from "./StatsAnimations.jsx";

/**
 * Hero with scroll-linked parallax and tile-based spatial field (disease-mapping motif).
 */
export default function StatsParallaxHero({ children }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const yTiles = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 100]);
  const yGrid = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 36]);
  /** Keep Viridis tile layer subtle so hero type stays dominant (matches ~0.38 max opacity). */
  const tileOpacity = useTransform(
    scrollYProgress,
    [0, 0.55],
    reduceMotion ? [0.36, 0.36] : [0.38, 0.06]
  );

  return (
    <section ref={ref} className="hero hero-parallax" aria-labelledby="hero-title">
      <motion.div
        className="hero-parallax-layer hero-parallax-layer--tiles"
        style={{ y: yTiles, opacity: tileOpacity }}
        aria-hidden
      >
        <DiseaseMappingTiles seed={0x5f3759df} />
      </motion.div>
      <motion.div
        className="hero-parallax-layer hero-parallax-layer--grid"
        style={{ y: yGrid }}
        aria-hidden
      />
      <div className="wrap hero-inner">{children}</div>
    </section>
  );
}
