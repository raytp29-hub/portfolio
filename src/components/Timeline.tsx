import { useState } from "react";
import { TIMELINE, TIMELINE_YEARS as years } from "../data/timeline";

export default function Timeline() {
  const [index, select] = useState(0);
  const entry = TIMELINE[index];
  const unit = 100 / years.length;
  return <>
    <div className="years">{years.map(year => <span key={year}>{year}</span>)}</div>
    {TIMELINE.map((item, i) => (
      <button className="track reveal" key={item.id} aria-pressed={i === index}
        onClick={() => select(i)}>
        {item.role}
        <span><i style={{
          marginLeft: (item.startYear - years[0]) * unit + "%",
          width: (item.endYear - item.startYear + 1) * unit + "%",
        }}/></span>
      </button>
    ))}
    <div className="job" key={entry.id} aria-live="polite">
      <small>{entry.id} / {entry.start} – {entry.end}</small>
      <h3>{entry.company}</h3>{entry.location}
      <ul>{entry.highlights.map(text => <li key={text}>{text}</li>)}</ul>
    </div>
  </>;
}
