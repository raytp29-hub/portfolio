export type ProjectKpi = {
  /** Label piccola uppercase — es. "COMPETITORS", "TIME", "OUTPUT". */
  label: string;
  /** Valore mostrato grande — es. "20+", "<2 min", "PDF". */
  value: string;
};

export type ProjectHeroImage = {
  /** Path pubblico dell'immagine (es. "/screenshots/color_guide.png"). */
  src: string;
  /** Rotazione in gradi durante lo slide-in (default 30). */
  tilt?: number;
};

export type Project = {
  slug: string;
  
  /** ID stile "P-001" mostrato in alto a sinistra nella card. */
  id: string;
  /** Anno (o range) mostrato in alto a destra nella card. */
  year: string;
  title: string;
  tags: string[];
  context: string;
  /** KPI grid (3 celle). Sostituisce la vecchia "KEY RESULTS" bullet list. */
  kpis?: ProjectKpi[];
  screenshots?: string[];
  /** Immagine di reveal su hover (usata quando la card non ha screenshots panel). */
  heroImage?: ProjectHeroImage;
  /**
   * Se true, la card usa il pattern hover-reveal invece del pannello screenshots fisso a destra.
   * Su hover l'immagine (heroImage.src oppure screenshots ciclati) sale davanti al contenuto.
   * Su click apre il modal gallery. Utile per progetti con visual forte.
   */
  heroReveal?: boolean;
  repoUrl?: string;
  demoUrl?: string;
  results?: string[];
};

export const PROJECTS: Project[] = [
  {
    slug: "catania-restaurant-market",
    title: "Catania Restaurant Market Analysis",
    tags: ["Python", "SQL", "Power BI", "Web Scraping"],
    context: "End-to-end analysis of 230 restaurants in Catania: TripAdvisor data collected with Scrapy, enriched with Overture Maps, stored in PostgreSQL and modeled as a star schema in a 6-page interactive Power BI dashboard. It shows where competition is concentrated and what sets restaurants apart.",
    results: [
      "33% of restaurants (76 of 230) combine Italian cuisine and seafood, with no rating edge over the others (4.40 vs 4.38)",
      "Visibility, not rating, separates restaurants: the top 10% collect 42% of all 129,947 reviews",
      "Price does not explain success: no significant correlation with rating or review count across 26 full menus",
      "Three postcodes hold 65% of the 218 restaurants with a known postcode",
      "Pistachio is as common as potato: each is named in 19 of 26 full menus",
    ],
    repoUrl: "https://github.com/raytp29-hub/restaurant_analysis",
    demoUrl: "https://app.powerbi.com/view?r=eyJrIjoiNjk0OWViNzUtZDFkYy00MjkyLTlmMGEtMTNmNWEwMTAwN2Q4IiwidCI6Ijc0NTkwNTUzLTkzMjYtNDE4Yi04MDA2LTI4ODQzNjhjYTNmMiJ9",
    id: "P-001",
    year: "2025",
    
    
  },
  {
    slug: "competitive-intelligence",
    id: "P-002",
    year: "2024",
    title: "Competitive Intelligence Platform",
    tags: ["Python", "Yelp API", "Claude API"],
    context:
      "Market intelligence platform that combines Yelp business data with AI-powered analysis to generate automated competitive reports for restaurant markets.",
    kpis: [
      { label: "Competitors / area", value: "20+" },
      { label: "Report time", value: "< 2 min" },
      { label: "Output", value: "PDF" },
    ],
    screenshots: [
      "/screenshots/rest_P.png",
      "/screenshots/rest_p2.png",
      "/screenshots/rest_pAI.png",
      "/screenshots/rest_pGra.png",
    ],
    heroReveal: true,
    repoUrl: "https://github.com/raytp29-hub/restaurant-analytics-dashboard",
  },
  {
    slug: "big-ambitions-analyzer",
    id: "P-003",
    year: "2024",
    title: "Big Ambitions Analyzer",
    tags: ["Python", "Streamlit", "Pandas"],
    context:
      "Modular dashboard for P&L analysis, ABC cost allocation, and revenue forecasting using weighted moving averages across 15+ simulated business scenarios.",
    
    screenshots: [
      "/screenshots/sc1.png",
      "/screenshots/sc2.png",
      "/screenshots/sc3.png",
    ],
    heroReveal: true,
    repoUrl: "https://github.com/raytp29-hub/big-ambitions-analyzer1.0",
    demoUrl: "https://raytp29-big-ambitions-analyzer.hf.space",
  },
  {
    slug: "palio-brand-identity",
    id: "P-004",
    year: "2026",
    title: "Palio d'Ateneo 2026 — Brand Identity",
    screenshots: [
      "/screenshots/palio-tee.svg",
      "/screenshots/palio-tote.svg",
      "/screenshots/palio-bottle.svg",

      "/screenshots/color_guide.png",
    ],
    tags: ["CorelDRAW", "Branding", "Design System"],
    context:
      "Complete visual identity for the 21st Palio d'Ateneo UniCT/CUS, from concept to production across digital and print media.",
    kpis: [
      { label: "Formats", value: "8+" },
      { label: "Scope", value: "Brand ID" },
      { label: "Tool", value: "CorelDRAW" },
    ],
    heroImage: {
      src: "/screenshots/color_guide.png",
      tilt: 30,
    },
  },
];
