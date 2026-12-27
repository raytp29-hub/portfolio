import { useEffect, useState } from "react";
import type { SkillWindow as WindowType } from "../data/skills";
import "./skill-window.css";

const files = {
  python: "skills.py", sql: "skills.sql", excel: "skills_matrix.xlsm",
  data: "Power BI / Overview", ops: "Operations / Kanban",
};

const python = `# biagio_spada/skills.py

data_manipulation = {
    "Pandas": "core",
    "NumPy": "core",
    "scikit-learn": "familiar",
}

visualization = ["Matplotlib", "Plotly", "Seaborn"]
optimization = ["PuLP", "SciPy", "Scikit-learn"]

web = {
    "Streamlit": "core",
    "FastAPI": "familiar",
    "BeautifulSoup": "proficient",
    "Requests": "proficient",
}`;

const query = `SELECT skill_name, category, proficiency_level
FROM biagio.competencies
WHERE domain = 'SQL'
ORDER BY proficiency_level DESC;`;

const macro = `Sub AutomateReport()
    Dim ws As Worksheet
    For Each ws In ThisWorkbook.Sheets
        ws.PivotTables(1).RefreshTable
    Next
End Sub`;

const sqlRows = [
  ["skill", "category", "level"],
  ["JOINs (all types)", "Queries", "★★★"],
  ["GROUP BY / HAVING", "Queries", "★★★"],
  ["Window Functions", "Advanced", "★★☆"],
  ["CTEs", "Advanced", "★★☆"],
  ["Subqueries", "Queries", "★★☆"],
  ["PostgreSQL", "Platform", "★★☆"],
  ["SQLite", "Platform", "★★☆"],
  ["Indexes", "Design", "★☆☆"],
];

const cells = [
  ["", "A", "B", "C"],
  ["1", "Skill", "Category", "Level"],
  ["2", "VLOOKUP / XLOOKUP", "Formulas", "★★★"],
  ["3", "INDEX / MATCH", "Formulas", "★★★"],
  ["4", "Pivot Tables", "Data Tools", "★★★"],
  ["5", "Power Query", "Data Tools", "★★☆"],
  ["6", "Macros & VBA", "Automation", "★★★"],
  ["7", "Array Formulas", "Advanced", "★★☆"],
];

function highlight(text: string, length: number) {
  const tokens = /#[^\n]*|"[^"]*"|'[^']*'|\w+|\s+|./g;
  return Array.from(text.matchAll(tokens), ({ 0: word, index }) => {
    if (index >= length) return null;
    let kind = "plain";
    if (word.startsWith("#")) kind = "comment";
    else if (/^["']/.test(word)) kind = "string";
    else if (/^\d+$/.test(word)) kind = "number";
    else if (/^(For|Each|In|Next|End)$/i.test(word)) kind = "control";
    else if (/^(SELECT|FROM|WHERE|ORDER|BY|DESC|Sub|Dim|As)$/i.test(word)) kind = "keyword";
    else if (/^(Worksheet|ThisWorkbook|biagio)$/.test(word)) kind = "type";
    else if (/^(AutomateReport|PivotTables|RefreshTable)$/.test(word)) kind = "method";
    else if (/^\w/.test(word)) kind = "name";
    else if (/^[()[\]{}]$/.test(word)) kind = "bracket";
    return <span key={index} className={kind}>{word.slice(0, length - index)}</span>;
  });
}

function Editor({ text, children }: { text: string; children?: React.ReactNode }) {
  const [length, setLength] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0);
  const done = length >= text.length;
  useEffect(() => {
    if (done) return;
    let position = 0;
    let timer: number;
    function write() {
      const char = text[position++];
      setLength(position);
      if (position < text.length) {
        timer = window.setTimeout(write, char === "\n" ? 55 : 8);
      }
    }
    timer = window.setTimeout(write, 240);
    return () => clearTimeout(timer);
  }, [text, done]);

  return <>
    <div className="editor">
      <pre aria-label={text}><span aria-hidden>{highlight(text, length)}{!done && <i />}</span><span className="unwritten" aria-hidden>{text.slice(length)}</span></pre>
      {!done && <button onClick={() => setLength(text.length)}>Skip typing →</button>}
    </div>
    {children && <div className={done ? "results" : "results pending"}>{children}</div>}
  </>;
}

function Matrix({ rows }: { rows: string[][] }) {
  return <table><tbody>{rows.map((row, i) =>
    <tr key={i} style={{animationDelay: i * 110 + "ms"}}>
      {row.map((cell, j) => i === 0 ? <th key={j}>{cell}</th> : <td key={j}>{cell}</td>)}
    </tr>)}</tbody></table>;
}

function Dashboard() {
  const progress = [20, 35, 28, 50, 42, 65, 58, 75, 70, 85];
  const metrics = [["Charts", 85], ["DAX", 60], ["Model", 55], ["ETL", 50], ["Filter", 70], ["KPIs", 75]] as const;
  return <div className="dashboard">
    <dl>{[["Measures", "12+"], ["Reports", "5"], ["Sources", "3"]].map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="charts">
      <div><small>Learning progress</small>
        <svg viewBox="0 0 200 100" role="img" aria-label="Learning progress">
          <polyline pathLength="1" points={progress.map((n,i) => [i * 22, 100 - n].join(",")).join(" ")} />
        </svg>
        <small>Skill distribution</small>
        <p>Visuals 35% · DAX 25% · Model 22% · ETL 18%</p>
      </div>
      <div><small>Competency breakdown</small>
        {metrics.map(([label, value], i) => <div key={label}>{label}
          <i style={{width: value + "%", animationDelay: 100 * i + "ms"}} /></div>)}
      </div>
    </div>
  </div>;
}

function Operations() {
  const columns = [
    {
      title: "Core",
      items: [
        "Lean Management",
        "Process Mapping",
        "Cost Reduction",
        "Budget Planning",
        "Team Management",
      ],
    },
    {
      title: "Proficient",
      items: [
        "SOP Development",
        "Vendor Negotiation",
        "Stakeholder Reporting",
      ],
    },
    {
      title: "Metrics",
      items: ["Costs cut 15-25%", "10+ people managed", "7 years experience"],
    },
  ];
  return <div className="board">{columns.map((col, i) =>
    <div key={col.title}><small>{col.title}</small>
      {col.items.map((item, j) => <div key={item} style={{animationDelay: (i * 3 + j) * 110 + "ms"}}>{item}</div>)}
    </div>)}</div>;
}

export default function SkillWindow({ type }: {type: WindowType}) {
  return <div className="workspace">
    <div className="file">{files[type]}</div>
    {type === "python" && <Editor text={python} />}
    {type === "sql" && <Editor text={query}><Matrix rows={sqlRows} /></Editor>}
    {type === "excel" && <><Matrix rows={cells} /><Editor text={macro} /></>}
    {type === "data" && <Dashboard />}
    {type === "ops" && <Operations />}
  </div>;
}
