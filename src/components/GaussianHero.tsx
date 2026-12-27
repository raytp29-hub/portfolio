import { useEffect, useState } from "react";
import { DATASETS } from "../data/dataset";

// Keep the peak at sample 60 and both ends fixed throughout the SVG morph.
function curve(center: number, sigma: number, amplitude: number) {
  return Array.from({ length: 121 }, (_, j) => {
    const side = (j - 60) / 60;
    const x = center + side * (side < 0 ? center : 460 - center);
    const t = Math.min(1, (1 - Math.abs(side)) * 3);
    const taper = t * t * (3 - 2 * t);
    const y = 278 - amplitude * taper * Math.exp(-0.5 * ((x - center) / (80 * sigma)) ** 2);
    return (j ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
  }).join(" ");
}

export default function GaussianHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { label, mu, sigma } = DATASETS[index];
  const center = 230 + mu * 80;
  const next = () => setIndex(i => (i + 1) % DATASETS.length);

  useEffect(() => {
    if (paused) return;
    // Two seconds to morph, followed by the original 1.3 second hold.
    const timer = setInterval(next, 3300);
    return () => clearInterval(timer);
  }, [paused]);

  return <figure className="distribution">
    <svg viewBox="0 0 460 288" role="img" aria-label={label + " normal distribution"}>
      {Array.from({ length: 19 }, (_, i) => {
        const x = 14 + i * 24;
        const height = 8 + 235 * Math.exp(-0.5 * ((x - center) / (80 * sigma)) ** 2);
        return <rect key={i} x={x - 9} y={288 - height} width="18" height={height}
          style={{ animationDelay: i * 40 + "ms" }} />;
      })}
      <g>
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={curve(center, sigma, 264 - i * 14)} pathLength="1"
          style={{ animationDelay: 250 + i * 65 + "ms" }} />)}
        <circle cx={center} cy="14" r="6" />
      </g>
    </svg>
    <figcaption>
      <button onClick={next} aria-label={"Next distribution, currently " + label}>{label} →</button>
      <span>μ {mu} · σ {sigma}</span>
      <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
    </figcaption>
  </figure>;
}
