import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ZshTerminal from "../components/ZshTerminal";
import SkillWindow from "../components/SkillWindow";
import ProjectCard from "../components/ProjectCard";
import Timeline from "../components/Timeline";
import GaussianHero from "../components/GaussianHero";
import { PROJECTS } from "../data/projects";
import { SKILLS } from "../data/skills";
import { ABOUT_PARAGRAPHS, CONTACT_LINKS } from "../data/about";
import "./portfolio.css";

const sections = ["home", "projects", "skills", "career", "about"];
const descriptions = {
  python: "Data preparation with Pandas and NumPy, web scraping and automated reports.",
  sql: "PostgreSQL queries, joins and aggregation for market analysis.",
  excel: "VBA dashboards, reporting automation and shift planning.",
  data: "Interactive Power BI dashboards, star schemas and geographic analysis.",
  ops: "Process mapping, budget planning, cost reduction and team management.",
};

function showIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !sessionStorage.getItem("portfolio-intro"); }
  catch { return true; }
}

function Skills() {
  const [selected, select] = useState<number | null>(null);
  const [replay, restart] = useState(0);
  const anchor = useRef<{ row: HTMLElement; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!anchor.current) return;
    const { row, top } = anchor.current;
    anchor.current = null;
    // Compensate for the previous panel collapsing above the clicked row.
    window.scrollBy({ top: row.getBoundingClientRect().top - top, behavior: "instant" });
    const header = document.querySelector(".portfolio > header")!;
    const available = window.innerHeight - header.getBoundingClientRect().bottom - 24;
    const bounds = row.getBoundingClientRect();
    const offset = bounds.top - header.getBoundingClientRect().bottom - 12;
    if (offset < 0 || bounds.bottom > window.innerHeight - 12) {
      window.scrollBy({ top: offset - Math.max(0, available - bounds.height) / 2 });
    }
  }, [selected]);
  return SKILLS.map((skill, i) => (
    <div key={skill.name} className="skill reveal">
      <button aria-expanded={selected === i} onClick={event => {
        const row = event.currentTarget.parentElement!;
        if (selected !== i) anchor.current = { row, top: row.getBoundingClientRect().top };
        select(selected === i ? null : i);
      }}>
        <strong>{skill.name}<small>{skill.label}</small></strong>
        <span>{descriptions[skill.window]}</span>
        <b aria-hidden>{selected === i ? "−" : "+"}</b>
      </button>
      {selected === i && <div className={"example " + skill.window}>
        <button onClick={() => restart(n => n + 1)}>↻ Replay</button>
        <SkillWindow key={replay} type={skill.window} />
      </div>}
    </div>
  ));
}

export default function HomePage() {
  const [intro, setIntro] = useState(showIntro);
  const [ready, setReady] = useState(!intro);
  const reveal = useCallback(() => setReady(true), []);
  const [active, setActive] = useState("home");
  const finish = useCallback(() => {
    try { sessionStorage.setItem("portfolio-intro", "1"); }
    catch { /* Storage can be disabled. */ }
    setIntro(false);
  }, []);

  useEffect(() => {
    if (intro) return;
    const nodes = sections.map(id => document.getElementById(id)!);
    function track() {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const current = nodes.filter(el => el.getBoundingClientRect().top <= 135).pop();
      setActive(bottom ? "about" : current?.id ?? "home");
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      }
    }));
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
    return () => { observer.disconnect(); window.removeEventListener("scroll", track); };
  }, [intro]);

  useEffect(() => { document.title = "Biagio Spada — " + active; }, [active]);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView();
  return <>
    {intro && <ZshTerminal onReveal={reveal} onComplete={finish} />}
    {ready && <div className={intro ? "portfolio waiting" : "portfolio"} inert={intro}>
    <header>
      <button className="mark" onClick={() => go("home")}>B.</button>
      <nav>{sections.map(id => <button key={id} aria-current={active === id ? "location" : undefined}
        onClick={() => go(id)}>{id}</button>)}</nav>
      <a href={import.meta.env.BASE_URL + "cv/Biagio_Spada_CV.pdf"} download>CV ↓</a>
    </header>
    <main>
      <section id="home" className="split">
        <div className="copy">
          <small>Data Analyst</small>
          <h1>Biagio <em>Spada<span>.</span></em></h1>
          <i>Curious analyst and hands-on experimenter. I build to understand.</i>
          <p>I analyze data with Python, SQL, and Excel to find patterns and build tools that support real decisions — from automated dashboards to competitive intelligence reports.</p>
          <button className="primary" onClick={() => go("projects")}>View Projects ↓</button>
          <button onClick={() => go("about")}>About Me ↗</button>
          <small className="available">Available for new opportunities</small>
        </div>
        <GaussianHero />
      </section>
      <section id="projects">
        <small>01 / Projects</small><h2 className="reveal">Selected <em>projects</em></h2>
        {PROJECTS.map(project => <ProjectCard key={project.slug} project={project} />)}
      </section>
      <section id="skills">
        <small>02 / Expertise</small><h2 className="reveal">Stack <em>&amp; tools</em></h2>
        <Skills />
      </section>
      <section id="career">
        <small>03 / Timeline</small><h2 className="reveal">Career <em>path</em></h2>
        <Timeline />
      </section>
      <section id="about" className="split">
        <div><small>04 / About</small><h2 className="reveal">Who <em>I am</em></h2></div>
        <div>{ABOUT_PARAGRAPHS.map(p => <p key={p}>{p}</p>)}
          {CONTACT_LINKS.map(link => <a key={link.label} href={link.url}>{link.label} <span>↗</span></a>)}
        </div>
      </section>
    </main>
    <footer>© Biagio Spada 2026 <button onClick={() => go("home")}>Back to top ↑</button></footer>
  </div>}
  </>;
}
