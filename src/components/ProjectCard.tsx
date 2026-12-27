import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "../data/projects";

const slideInterval = 3000;

function Slide({ src, alt, columns }: { src: string; alt: string; columns: boolean }) {
  const stage = useRef<HTMLSpanElement>(null);
  const previous = useRef(src);

  useLayoutEffect(() => {
    const host = stage.current!;
    const old = previous.current;
    previous.current = src;
    if (old === src || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Keep the new image underneath so interrupted transitions always settle cleanly.
    const overlay = document.createElement("span");
    overlay.className = "slide-overlay";
    overlay.setAttribute("aria-hidden", "true");
    host.append(overlay);
    function layer(url: string) {
      const frame = document.createElement("span");
      const img = new Image();
      img.src = url;
      frame.append(img);
      overlay.append(frame);
      return frame;
    }
    const outgoing = layer(old);
    const easing = "cubic-bezier(.42,0,.24,1)";
    const options = { duration: 760, easing, fill: "both" } as const;
    let last: Animation;
    if (columns) {
      for (let i = 0; i < 5; i++) {
        const sides = `${80 - i * 20}% 0 ${i * 20}%`;
        last = layer(src).animate([
          { clipPath: `inset(100% ${sides})` },
          { clipPath: `inset(0% ${sides})` },
        ], { ...options, duration: 640, delay: i * 60 });
      }
    } else {
      outgoing.animate([{ transform: "none" }, { transform: "translateX(-3%)" }], options);
      last = layer(src).animate([
        { clipPath: "inset(0 0 0 100%)", transform: "translateX(3%) scale(1.02)" },
        { clipPath: "inset(0)", transform: "none" },
      ], options);
    }
    last!.onfinish = () => overlay.remove();
    return () => overlay.remove();
  }, [src, columns]);

  return <span className="slide-stage" ref={stage}><img className="current" src={src} alt={alt} /></span>;
}

export default function ProjectCard({ project }: { project: Project }) {
  const images = project.screenshots ?? (project.heroImage ? [project.heroImage.src] : []);
  const [index, setIndex] = useState(0);
  const [demo, setDemo] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const gallery = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hover, setHover] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [touching, setTouching] = useState(false);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [foreground, setForeground] = useState(!document.hidden);

  useEffect(() => {
    const sync = () => setForeground(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!gallery.current || images.length < 2) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.3), { threshold: 0.3 });
    observer.observe(gallery.current);
    return () => observer.disconnect();
  }, [images.length]);

  useEffect(() => {
    if (!visible || paused || hover || demo || zoom || touching || !foreground) return;
    const slides = gallery.current!.querySelectorAll<HTMLImageElement>(".preload");
    const next = (index + 1) % images.length;
    let cancelled = false;
    let timer: number;
    Promise.all([slides[index].decode(), slides[next].decode()]).then(() => {
      if (!cancelled) timer = window.setTimeout(() => setIndex(next), slideInterval);
    }).catch(() => { /* Keep manual navigation available if an image fails. */ });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [images.length, index, visible, paused, hover, demo, zoom, touching, foreground]);

  function enlarge() {
    setZoom(true);
    dialog.current?.showModal();
  }

  const move = (delta: number) => setIndex(i => (i + delta + images.length) % images.length);
  const swipe = {
    onPointerDown(e: React.PointerEvent) {
      swiped.current = false;
      if (e.pointerType === "mouse" || images.length < 2) return;
      if (!e.isPrimary) {
        start.current = null;
        setTouching(false);
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      setTouching(true);
    },
    onPointerUp(e: React.PointerEvent) {
      const origin = start.current;
      if (origin?.id !== e.pointerId) return;
      start.current = null;
      setTouching(false);
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      swiped.current = true;
      move(dx < 0 ? 1 : -1);
    },
    onPointerCancel() {
      start.current = null;
      setTouching(false);
    },
  };
  const controls = images.length > 1 && <div className="controls">
    <button aria-label="Previous image" onClick={() => move(-1)}>←</button>
    <span>{index + 1} / {images.length}</span>
    <button aria-label="Next image" onClick={() => move(1)}>→</button>
  </div>;
  const image = images.length > 0 && <Slide columns={project.slug === "palio-brand-identity"}
    src={images[index]} alt={project.title + " — " + (index + 1)} />;

  return <article className="split reveal">
    {images.length ? <figure ref={gallery} className="gallery"
      onPointerEnter={e => setHover(e.pointerType === "mouse")} onPointerLeave={() => setHover(false)}>
      <button className="preview" aria-label="Enlarge image" {...swipe}
        onClick={e => { if (!swiped.current || !e.detail) enlarge(); }}>
        {images.map(src => <img key={src} src={src} hidden className="preload" alt="" />)}
        {image}
      </button>
      <figcaption>
        {images.length > 1 ? <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
          : <small>{project.id}</small>}
        {controls}
        <button onClick={enlarge}>Zoom ↗</button>
      </figcaption>
    </figure> : <div className="findings">
      <small>Key findings</small>
      <ul>{project.results?.map(text => <li key={text}>{text}</li>)}</ul>
    </div>}
    <div>
      <small>{project.id} / {project.year}</small>
      <h3>{project.title}</h3>
      <small>{project.tags.join(" · ")}</small>
      <p>{project.context}</p>
      {project.kpis && <dl>{project.kpis.map(kpi =>
        <div key={kpi.label}><dt>{kpi.label}</dt><dd>{kpi.value}</dd></div>)}</dl>}
      {project.demoUrl && <button className="primary" onClick={() => {
        setDemo(true);
        dialog.current?.showModal();
      }}>Live demo ↗</button>}
      {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
    </div>
    <dialog ref={dialog} aria-label={project.title} onClose={() => { setDemo(false); setZoom(false); }}
      onKeyDown={e => {
        if (demo || images.length < 2) return;
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}>
      <header>{project.title}<button onClick={() => dialog.current?.close()}>Close ×</button></header>
      {demo ? <>
        <iframe src={project.demoUrl} title={project.title} allowFullScreen />
        <a href={project.demoUrl} target="_blank" rel="noreferrer">Open in new tab ↗</a>
      </> : zoom && <><div className="zoom-slide" {...swipe}>{image}</div>{controls}</>}
    </dialog>
  </article>;
}
