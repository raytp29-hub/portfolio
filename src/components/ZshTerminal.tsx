import { useState, useEffect, useRef } from "react";

import { PROJECTS } from "../data/projects";
import { SKILLS } from "../data/skills";

type ZshTerminalProps = {
  onReveal: () => void;
  onComplete: () => void;
};

type Line = {
  d: number;
  type: "prompt" | "blank" | "ascii" | "info" | "step" | "done";
  text?: string;
  cmd?: string;
  bar?: string;
};

function ZshTerminal({ onReveal, onComplete }: ZshTerminalProps) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = frame.current!;
    const body = content.current!;
    const fit = () => {
      const height = body.offsetHeight;
      panel.style.height = height + "px";
      panel.style.transform = "scale(" + Math.min(1, (window.innerHeight - 32) / height) + ")";
    };
    const observer = new ResizeObserver(fit);
    observer.observe(body);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  const [lines, setLines] = useState<Line[]>([]);
  const [bars, setBars] = useState<Record<string, number>>({});
  const [dissolving, setDissolving] = useState(false);
  const t = (ms: number) => ms * 0.45;
  

  function animateBar(id: string) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20 + 8;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }
      setBars((prev) => ({ ...prev, [id]: Math.min(progress, 100) }));
    }, 18);
    return interval;
  }

  useEffect(() => {
    const seq: Line[] = [
      { d: t(200), type: "prompt", cmd: "biagio --init portfolio" },
      { d: t(700), type: "blank" },
      { d: t(850), type: "ascii" },
      { d: t(1200), type: "info", text: "  runtime  React 19 · Canvas · Vite 8" },
      {
        d: t(1450),
        type: "info",
        text: "  target   production · gzip · tree-shaken",
      },
      { d: t(1700), type: "blank" },
      {
        d: t(1900),
        type: "step",
        text: "▶ Installing dependencies…",
        bar: "deps",
      },
      { d: t(2800), type: "done", text: "  ✔ 12 packages installed" },
      { d: t(3050), type: "step", text: "▶ Compiling modules…", bar: "mod" },
      {
        d: t(3900),
        type: "done",
        text: "  ✔ GaussianEngine · ProjectCards · SkillBars",
      },
      { d: t(4150), type: "step", text: "▶ Loading assets…", bar: "assets" },
      { d: t(4900), type: "done", text: `  ✔ ${PROJECTS.length} projects · ${SKILLS.length} skills · ready` },
      { d: t(5200), type: "blank" },
      { d: t(5400), type: "prompt", cmd: "launch --mode=interactive" },
    ];

    const timers: ReturnType<typeof setTimeout>[] = [];

    seq.forEach((item) => {
      timers.push(
        setTimeout(() => {
          setLines((prev) => [...prev, item]);
          if (item.bar) timers.push(animateBar(item.bar));
        }, item.d),
      );
    });

    timers.push(setTimeout(() => setDissolving(true), t(5900)));

    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!dissolving) return;
    onReveal();
    const timer = window.setTimeout(onComplete, t(7200) - t(5900));
    return () => clearTimeout(timer);
  }, [dissolving, onReveal, onComplete]);

  const renderLine = (line: Line, i: number) => {
    if (line.type === "blank") return <div key={i} style={{ height: 12 }} />;

    if (line.type === "ascii") {
      return (
        <div key={i} style={{ animation: "tIn .2s ease forwards", opacity: 0 }}>
          <pre
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(8px,2.7vw,11px)",
              lineHeight: 1.4,
              color: "#e0e0e0",
              margin: "4px 0 8px",
            }}
          >{`  ____  _             _         _____ 
 |  _ \\(_)           (_)       / ____|
 | |_) |_  __ _  __ _ _  ___  | (___  
 |  _ <| |/ _\` |/ _\` | |/ _ \\  \\___ \\ 
 | |_) | | (_| | (_| | | (_) | ____) |
 |____/|_|\\__,_|\\__, |_|\\___/ |_____/ 
                 __/ |                 
                |___/   portfolio v2.0`}</pre>
        </div>
      );
    }

    if (line.type === "prompt") {
      return (
        <div
          key={i}
          style={{
            animation: "tIn .15s ease forwards",
            opacity: 0,
            display: "flex",
            alignItems: "center",
            gap: 0, flexWrap: "wrap",
            marginBottom: 2,
            marginTop: 2,
          }}
        >
          <span
            style={{
              background: "#ce3518",
              color: "#fff",
              padding: "1px 10px 1px 8px",
              fontSize: 12,
              fontWeight: 600,
              borderRadius: "4px 0 0 4px",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            ⚡
          </span>
          <span
            style={{
              background: "#ff8867",
              color: "#1a1a1a",
              padding: "1px 10px",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            biagio
          </span>
          <span
            style={{
              background: "#554943",
              color: "#fff",
              padding: "1px 10px",
              fontSize: 12,
              fontWeight: 500,
              borderRadius: "0 4px 4px 0",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            ~/portfolio
          </span>
          <span
            style={{
              color: "#ff8867",
              fontSize: 14,
              margin: "0 6px",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            ❯
          </span>
          <span
            style={{
              color: "#e0e0e0",
              fontSize: 13,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {line.cmd}
          </span>
        </div>
      );
    }

    const colorMap: Record<string, string> = {
      info: "#aaa",
      step: "#b0b0b0",
      done: "#ff8867",
    };

    return (
      <div
        key={i}
        style={{
          animation: "tIn .15s ease forwards",
          opacity: 0,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: colorMap[line.type] || "#999",
          }}
        >
          {line.text}
        </span>
        {line.bar && bars[line.bar] !== undefined && (
          <div
            style={{
              margin: "5px 0 3px 16px",
              width: 220,
              height: 3,
              background: "#333",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${bars[line.bar]}%`,
                borderRadius: 2,
                background:
                  bars[line.bar] >= 100
                    ? "#ff8867"
                    : "linear-gradient(90deg, #ce3518, #554943)",
                transition: "width 0.06s linear, background 0.3s",
              }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#f6f3eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: dissolving ? 0 : 1,
        transform: dissolving ? "scale(1.02)" : "scale(1)",
        transition:
          "opacity .7s cubic-bezier(.4,0,.2,1), transform .7s cubic-bezier(.4,0,.2,1)",
        pointerEvents: dissolving ? "none" : "auto",
      }}
    >
      <div ref={frame} style={{
        height: 100, overflow: "hidden", width: "min(580px, 92vw)",
        transition: "height .12s ease-out, transform .12s ease-out",
        boxShadow: "8px 8px #ce3518",
      }}>
      <div ref={content}
        style={{
          background: "#212121",
          border: "1px solid #333",
          borderRadius: 2,

        }}
      >
        {/* Title bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "11px 14px",
            background: "#2a2a2a",
            borderBottom: "1px solid #333",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#ff5f57",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#febc2e",
            }}
          />
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#28c840",
            }}
          />
          <span
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 12,
              color: "#ccc",
              marginLeft: 16,
              fontWeight: 500,
            }}
          >
            biagio — zsh — 80×24
          </span>
          <button onClick={() => setDissolving(true)} style={{marginLeft:"auto", color:"#ff8867"}}>Skip ↗</button>
        </div>

        {/* Terminal body */}
        <div
          style={{
            padding: "16px 20px 20px",
            fontFamily: "'JetBrains Mono', monospace",
            minHeight: 75,
          }}
        >
          {lines.map((l, i) => renderLine(l, i))}
          <span
            style={{
              display: "inline-block",
              width: 7,
              height: 15,
              background: "#e0e0e0",
              verticalAlign: "middle",
              animation: "cBlink 1s step-end infinite",
              marginTop: 4,
            }}
          />
        </div>
      </div>
      </div>
    </div>
  );
}

export default ZshTerminal;
