import { useEffect, useRef } from "react";
import * as d3 from "d3";

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Slow tile choropleth: small-area values with spatial smoothing (CAR-like)
 * and drifting random clusters (Bayesian disease mapping metaphor, light UI).
 */
export function DiseaseMappingTiles({ seed = 0x1a2b3c4d }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    const container = wrapRef.current;
    const svgNode = svgRef.current;
    if (!container || !svgNode) return;

    const svg = d3.select(svgNode);
    const rand = mulberry32(seed);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /** Viridis-style sequential palette (same family as R’s viridis::viridis). */
    const color = d3.scaleSequential(d3.interpolateViridis).domain([0, 1]);

    let nx = 0;
    let ny = 0;
    let cellW = 0;
    let cellH = 0;
    let W = 0;
    let H = 0;

    /** Drifting “hotspots”: random spatial clusters that move slowly. */
    const bumps = d3.range(5).map(() => ({
      cx: rand(),
      cy: rand(),
      amp: 0.35 + rand() * 0.45,
      sigma: 0.08 + rand() * 0.12,
      vx: (rand() - 0.5) * 0.0004,
      vy: (rand() - 0.5) * 0.0004,
    }));

    let t = rand() * 100;

    function latent(i, j) {
      const u = (i + 0.5) / nx;
      const v = (j + 0.5) / ny;
      let s =
        0.32 * Math.sin(2.2 * u + 0.38 * t) * Math.cos(2 * v - 0.28 * t) +
        0.22 * Math.sin(4.6 * u + 1.1 * v + 0.11 * t) +
        0.18 * Math.sin(1.65 * (u + v) + 0.36 * t) +
        0.12 * Math.sin(6.28 * u * 1.4 + t * 0.08) * Math.sin(6.28 * v * 1.1 - t * 0.06);

      for (const b of bumps) {
        const dx = u - b.cx;
        const dy = v - b.cy;
        s += b.amp * Math.exp(-(dx * dx + dy * dy) / (2 * b.sigma * b.sigma));
      }
      return 0.5 + 0.5 * Math.tanh(s);
    }

    function neighborAvg(inp, i, j) {
      const idx = j * nx + i;
      let sum = 0;
      let n = 0;
      if (i > 0) {
        sum += inp[idx - 1];
        n++;
      }
      if (i < nx - 1) {
        sum += inp[idx + 1];
        n++;
      }
      if (j > 0) {
        sum += inp[idx - nx];
        n++;
      }
      if (j < ny - 1) {
        sum += inp[idx + nx];
        n++;
      }
      return n ? sum / n : inp[idx];
    }

    /** Two Jacobi passes: borrow strength across tiles (ICAR / smoothing intuition). */
    function smoothCAR(inp, out, w) {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const idx = j * nx + i;
          const m = neighborAvg(inp, i, j);
          out[idx] = (1 - w) * inp[idx] + w * m;
        }
      }
    }

    function buildField() {
      const raw = new Float32Array(nx * ny);
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          raw[j * nx + i] = latent(i, j);
        }
      }
      const a = raw;
      const b = new Float32Array(nx * ny);
      smoothCAR(a, b, 0.22);
      smoothCAR(b, a, 0.16);
      return a;
    }

    function stepBumps() {
      for (const b of bumps) {
        b.cx = Math.max(0.08, Math.min(0.92, b.cx + b.vx));
        b.cy = Math.max(0.08, Math.min(0.92, b.cy + b.vy));
        if (rand() < 0.0008) {
          b.vx = (rand() - 0.5) * 0.0005;
          b.vy = (rand() - 0.5) * 0.0005;
        }
      }
    }

    function render() {
      const values = Array.from(buildField());
      svg
        .select(".tiles")
        .selectAll("rect")
        .data(values)
        .join("rect")
        .attr("x", (_d, idx) => (idx % nx) * cellW)
        .attr("y", (_d, idx) => Math.floor(idx / nx) * cellH)
        .attr("width", cellW + 0.55)
        .attr("height", cellH + 0.55)
        .attr("fill", (d) => color(d))
        .attr("stroke", "rgba(255, 255, 255, 0.12)")
        .attr("stroke-width", 0.25);
    }

    function layout() {
      W = container.clientWidth || 600;
      H = container.clientHeight || 400;
      const target = Math.max(14, Math.min(22, Math.floor(W / 36)));
      nx = Math.min(48, Math.max(22, Math.ceil(W / target)));
      ny = Math.min(32, Math.max(14, Math.ceil(H / target)));
      cellW = W / nx;
      cellH = H / ny;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("preserveAspectRatio", "none");
      svg.selectAll(".tiles").remove();
      svg.append("g").attr("class", "tiles");
      render();
    }

    let raf = 0;
    let last = performance.now();
    /** ~3 updates/sec, slow drift for choropleth readout. */
    const MIN_STEP_MS = 320;
    /** Phase advance per tick (keeps latent surface moving slowly). */
    const PHASE_PER_TICK = 0.0065;

    function loop(now) {
      if (!reduced) {
        if (now - last >= MIN_STEP_MS) {
          last = now;
          t += PHASE_PER_TICK;
          stepBumps();
          render();
        }
      }
      raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => layout());
    ro.observe(container);
    layout();

    if (!reduced) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      svg.selectAll("*").remove();
    };
  }, [seed]);

  return (
    <div ref={wrapRef} className="stats-anim stats-anim--tiles">
      <svg ref={svgRef} className="stats-anim-svg" aria-hidden />
    </div>
  );
}
