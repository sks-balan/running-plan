import { useState } from "react";

// W1 = this week (transition): Fri Apr 24 (3mi), Sat Apr 25 (6mi), Sun Apr 26 (6mi) = 15 total
// W2 = Mon Apr 27: first full week, full plan starts here
const plan = [
  { week: 1,  dates: "Apr 24 – Apr 26",  total: 15, mon: null, tue: null, wed: null, thu: null, fri: 3,  sat: 6,  sun: 6,  cutback: false, transition: true },
  { week: 2,  dates: "Apr 27 – May 3",   total: 24, mon: 0,    tue: 3,    wed: 3,    thu: 3,    fri: 3,  sat: 6,  sun: 6,  cutback: false },
  { week: 3,  dates: "May 4 – May 10",   total: 27, mon: 0,    tue: 4,    wed: 3,    thu: 4,    fri: 3,  sat: 7,  sun: 6,  cutback: false },
  { week: 4,  dates: "May 11 – May 17",  total: 22, mon: 0,    tue: 3,    wed: 3,    thu: 3,    fri: 0,  sat: 7,  sun: 6,  cutback: true  },
  { week: 5,  dates: "May 18 – May 24",  total: 30, mon: 0,    tue: 4,    wed: 4,    thu: 4,    fri: 3,  sat: 8,  sun: 7,  cutback: false },
  { week: 6,  dates: "May 25 – May 31",  total: 33, mon: 0,    tue: 4,    wed: 4,    thu: 4,    fri: 4,  sat: 9,  sun: 8,  cutback: false },
  { week: 7,  dates: "Jun 1 – Jun 7",    total: 36, mon: 0,    tue: 5,    wed: 4,    thu: 5,    fri: 4,  sat: 10, sun: 8,  cutback: false },
  { week: 8,  dates: "Jun 8 – Jun 14",   total: 29, mon: 0,    tue: 4,    wed: 3,    thu: 3,    fri: 3,  sat: 9,  sun: 7,  cutback: true  },
  { week: 9,  dates: "Jun 15 – Jun 21",  total: 40, mon: 0,    tue: 5,    wed: 5,    thu: 5,    fri: 5,  sat: 11, sun: 9,  cutback: false },
  { week: 10, dates: "Jun 22 – Jun 28",  total: 44, mon: 0,    tue: 6,    wed: 5,    thu: 6,    fri: 5,  sat: 13, sun: 9,  cutback: false },
  { week: 11, dates: "Jun 29 – Jul 5",   total: 48, mon: 0,    tue: 6,    wed: 6,    thu: 6,    fri: 6,  sat: 14, sun: 10, cutback: false },
  { week: 12, dates: "Jul 6 – Jul 12",   total: 38, mon: 0,    tue: 5,    wed: 5,    thu: 5,    fri: 3,  sat: 12, sun: 8,  cutback: true  },
  { week: 13, dates: "Jul 13 – Jul 19",  total: 52, mon: 0,    tue: 7,    wed: 6,    thu: 7,    fri: 6,  sat: 15, sun: 11, cutback: false },
  { week: 14, dates: "Jul 20 – Jul 26",  total: 56, mon: 0,    tue: 7,    wed: 7,    thu: 7,    fri: 7,  sat: 16, sun: 12, cutback: false },
  { week: 15, dates: "Jul 27 – Aug 2",   total: 46, mon: 0,    tue: 6,    wed: 5,    thu: 6,    fri: 5,  sat: 14, sun: 10, cutback: true  },
  { week: 16, dates: "Aug 3 – Aug 9",    total: 60, mon: 0,    tue: 8,    wed: 8,    thu: 8,    fri: 8,  sat: 18, sun: 10, cutback: false },
];

const days =    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// True heatmap: interpolate across a color ramp keyed to global max (18mi)
// Low miles → deep navy, mid → teal/cyan, high → bright white-blue
// Transition week uses green ramp, cutback uses amber ramp
function lerp(a, b, t) { return a + (b - a) * t; }

function heatColor(miles, maxMiles, ramp) {
  const t = Math.pow(Math.min(miles / maxMiles, 1), 0.7); // power curve — low end more visible
  const stops = ramp;
  const seg = t * (stops.length - 1);
  const i = Math.min(Math.floor(seg), stops.length - 2);
  const f = seg - i;
  const r = Math.round(lerp(stops[i][0], stops[i+1][0], f));
  const g = Math.round(lerp(stops[i][1], stops[i+1][1], f));
  const b = Math.round(lerp(stops[i][2], stops[i+1][2], f));
  // text: dark on bright cells, light on dark cells
  const brightness = 0.299*r + 0.587*g + 0.114*b;
  const text = brightness > 140 ? "#071624" : "#e0f2fe";
  return { bg: `rgb(${r},${g},${b})`, text };
}

// Color ramps: [r,g,b] stops from low→high mileage
const BLUE_RAMP   = [[10,20,45],[15,50,100],[20,90,160],[40,140,210],[80,185,240],[180,225,255]];
const AMBER_RAMP  = [[40,25,5],[90,55,10],[160,100,15],[210,150,20],[245,190,50],[255,230,150]];
const GREEN_RAMP  = [[5,35,20],[10,70,40],[15,110,60],[30,160,90],[60,210,130],[160,245,200]];

function mileColor(miles, cutback, transition) {
  if (miles === null) return { bg: "rgba(255,255,255,0.015)", text: "#1a2030", dashed: true };
  if (miles === 0)    return { bg: "rgba(255,255,255,0.03)", text: "#2d3748", dashed: false };
  const ramp = transition ? GREEN_RAMP : cutback ? AMBER_RAMP : BLUE_RAMP;
  const max  = transition ? 8 : cutback ? 12 : 18;
  const { bg, text } = heatColor(miles, max, ramp);
  return { bg, text, dashed: false };
}

function Cell({ miles, cutback, transition, isWeekend }) {
  const { bg, text, dashed } = mileColor(miles, cutback, transition);
  return (
    <td style={{ padding: "3px 3px", textAlign: "center" }}>
      <div
        className={miles > 0 ? "cell-hover" : ""}
        style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 44, height: 36, borderRadius: 5,
          background: dashed ? "rgba(255,255,255,0.015)" : miles === 0 ? "rgba(255,255,255,0.03)" : bg,
          border: dashed
            ? "1px dashed rgba(255,255,255,0.06)"
            : miles === 0
            ? "1px solid rgba(255,255,255,0.04)"
            : isWeekend ? "1px solid rgba(99,179,237,0.3)" : "none",
          fontSize: miles === 0 ? 11 : 13,
          fontWeight: miles >= 10 ? 500 : 400,
          color: dashed ? "#1f2937" : miles === 0 ? "#2d3748" : text,
          transition: "all 0.12s ease", letterSpacing: "0.04em",
        }}
      >
        {dashed ? "" : miles === 0 ? "—" : miles}
      </div>
    </td>
  );
}

export default function RunningPlan() {
  const [hovered, setHovered] = useState(null);

  return (
    <div style={{ fontFamily: "'DM Mono','Courier New',monospace", background: "#0f1117", minHeight: "100vh", padding: "32px 24px", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Bebas+Neue&display=swap');
        .cell-hover:hover { opacity:0.85; transform:scale(1.08); transition:all 0.12s ease; cursor:default; }
        ::-webkit-scrollbar { height:6px; }
        ::-webkit-scrollbar-track { background:#1a1d27; }
        ::-webkit-scrollbar-thumb { background:#2d3748; border-radius:3px; }
      `}</style>

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 42, letterSpacing: "0.08em", color: "#63b3ed", lineHeight: 1, marginBottom: 6 }}>
          60 MILES / WEEK
        </div>
        <div style={{ fontSize: 12, color: "#718096", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          16-Week Ramp-Up · Starting Apr 24, 2026 · Sat &amp; Sun ≥ 6mi · All run days ≥ 3mi
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 20, fontSize: 11, letterSpacing: "0.1em", flexWrap: "wrap" }}>
        {[
          { color: "rgba(99,179,237,0.5)",   label: "Build week" },
          { color: "rgba(251,191,36,0.4)",   label: "Cutback week" },
          { color: "rgba(167,243,208,0.4)",  label: "Transition week" },
          { color: "rgba(255,255,255,0.05)", label: "Rest day" },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 14, height: 14, borderRadius: 3, background: color }} />
            <span style={{ color: "#718096", textTransform: "uppercase" }}>{label}</span>
          </div>
        ))}
        <div style={{ marginLeft: "auto", color: "#4a5568", fontSize: 11 }}>Darker = more miles</div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "separate", borderSpacing: "3px", width: "100%", minWidth: 700 }}>
          <thead>
            <tr>
              <th style={{ padding: "8px 10px", textAlign: "left", fontSize: 10, letterSpacing: "0.1em", color: "#4a5568", fontWeight: 400, textTransform: "uppercase" }}>Week</th>
              <th style={{ padding: "8px 10px", textAlign: "left", fontSize: 10, letterSpacing: "0.1em", color: "#4a5568", fontWeight: 400, textTransform: "uppercase", whiteSpace: "nowrap" }}>Dates</th>
              {days.map(d => (
                <th key={d} style={{
                  padding: "8px 6px", textAlign: "center", fontSize: 11,
                  letterSpacing: "0.12em", textTransform: "uppercase",
                  color: (d === "Sat" || d === "Sun") ? "#63b3ed" : d === "Mon" ? "#374151" : "#4a5568",
                  fontWeight: (d === "Sat" || d === "Sun") ? 500 : 400,
                }}>{d}</th>
              ))}
              <th style={{ padding: "8px 12px", textAlign: "center", fontSize: 11, letterSpacing: "0.12em", color: "#4a5568", fontWeight: 400, textTransform: "uppercase" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {plan.map((row) => (
              <tr
                key={row.week}
                onMouseEnter={() => setHovered(row.week)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  transition: "background 0.15s",
                  background: hovered === row.week
                    ? "rgba(255,255,255,0.03)"
                    : row.transition ? "rgba(167,243,208,0.03)"
                    : row.cutback ? "rgba(251,191,36,0.03)"
                    : "transparent",
                }}
              >
                <td style={{ padding: "4px 10px", fontSize: 12, letterSpacing: "0.06em", whiteSpace: "nowrap",
                  color: row.transition ? "#6ee7b7" : row.cutback ? "#d69e2e" : "#718096" }}>
                  W{row.week}
                  {row.transition && <span style={{ marginLeft: 5, fontSize: 9, color: "#6ee7b7", background: "rgba(167,243,208,0.15)", padding: "1px 5px", borderRadius: 2 }}>~</span>}
                  {row.cutback   && <span style={{ marginLeft: 5, fontSize: 9, color: "#d69e2e", background: "rgba(251,191,36,0.15)",  padding: "1px 4px", borderRadius: 2 }}>↓</span>}
                </td>
                <td style={{ padding: "4px 10px", fontSize: 10, color: "#4a5568", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
                  {row.dates}
                </td>
                {dayKeys.map((dk) => (
                  <Cell
                    key={dk}
                    miles={row[dk] ?? null}
                    cutback={row.cutback}
                    transition={row.transition}
                    isWeekend={dk === "sat" || dk === "sun"}
                  />
                ))}
                <td style={{ padding: "3px 12px", textAlign: "center" }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    width: 52, height: 36, borderRadius: 5,
                    background: row.transition ? "rgba(167,243,208,0.12)"
                      : row.cutback ? "rgba(251,191,36,0.12)"
                      : `rgba(99,179,237,${0.08 + (row.total / 60) * 0.25})`,
                    fontSize: 13, fontWeight: 500, letterSpacing: "0.04em",
                    color: row.transition ? "#6ee7b7" : row.cutback ? "#d69e2e" : "#90cdf4",
                    border: `1px solid ${row.transition ? "rgba(167,243,208,0.2)" : row.cutback ? "rgba(251,191,36,0.2)" : "rgba(99,179,237,0.15)"}`,
                  }}>
                    {row.total}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)", fontSize: 11, color: "#4a5568", letterSpacing: "0.08em", display: "flex", gap: 24, flexWrap: "wrap" }}>
        <span>· W1 = Fri Apr 24 + weekend only (transition)</span>
        <span>· Full plan from W2 (Mon Apr 27)</span>
        <span>· Monday always rest</span>
        <span>· Sat = long run · Sun = medium-long</span>
        <span>· 80–85% easy pace · Cutback every 4th week</span>
      </div>
    </div>
  );
}
