import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";

// Status-page style "uptime" bar: one bar per month since the first role.
// Months are 0-indexed (Jan = 0). `end: null` means the role is current.
interface Role {
  title: string;
  company: string;
  label: string;
  start: [number, number];
  end: [number, number] | null;
}

const ROLES: Role[] = [
  { title: "Software Engineer", company: "Lingayen Provincial Capitol", label: "Lingayen Capitol", start: [2021, 1], end: [2022, 1] },
  { title: "Software Engineer", company: "Giant International Software Station", label: "Giant Intl.", start: [2022, 9], end: [2023, 8] },
  { title: "Python Developer", company: "Kodexa", label: "Kodexa", start: [2023, 9], end: [2025, 3] },
  { title: "Site Reliability Engineer", company: "Zendesk", label: "Zendesk", start: [2025, 4], end: null },
];

const FIRST = ROLES[0].start;
const monthIndex = ([y, m]: [number, number]) => (y - FIRST[0]) * 12 + (m - FIRST[1]);
const monthName = (i: number) =>
  new Date(FIRST[0], FIRST[1] + i, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });

interface Segment {
  role: Role | null;
  start: number;
  length: number;
}

const CareerUptime = () => {
  const [selected, setSelected] = useState<number | null>(null);

  const { months, segments } = useMemo(() => {
    const now = new Date();
    const total = monthIndex([now.getFullYear(), now.getMonth()]) + 1;
    const months: (Role | null)[] = Array.from({ length: total }, (_, i) =>
      ROLES.find((r) => i >= monthIndex(r.start) && i <= (r.end ? monthIndex(r.end) : total - 1)) ?? null
    );

    const segments: Segment[] = [];
    months.forEach((role, i) => {
      const last = segments[segments.length - 1];
      if (last && last.role === role) last.length++;
      else segments.push({ role, start: i, length: 1 });
    });
    return { months, segments };
  }, []);

  const current = ROLES[ROLES.length - 1];
  const readout =
    selected === null
      ? `Now: ${current.title} at ${current.company}`
      : `${monthName(selected)}: ${months[selected] ? `${months[selected]!.title}, ${months[selected]!.company}` : "Between roles"}`;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * months.length);
    setSelected(Math.max(0, Math.min(months.length - 1, i)));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = months.length - 1;
    const now = selected ?? last;
    const next = {
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      PageDown: now - 12,
      PageUp: now + 12,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(Math.max(0, Math.min(last, next)));
  };

  const columns = { gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` };

  return (
    <figure className="rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-4">
        <figcaption className="font-medium text-ink">Career uptime</figcaption>
        <span className="font-mono text-xs text-muted">{monthName(0)} – today</span>
      </div>

      {/* One slider rather than a stop per month: arrow keys, mouse and touch all pick a month */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Career timeline, by month"
        aria-valuemin={0}
        aria-valuemax={months.length - 1}
        aria-valuenow={selected ?? months.length - 1}
        aria-valuetext={readout}
        onKeyDown={onKeyDown}
        onBlur={() => setSelected(null)}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(e) => e.pointerType === "mouse" && setSelected(null)}
        className="grid h-11 cursor-pointer touch-pan-y gap-[2px] rounded-sm sm:h-12 sm:gap-[3px]"
        style={columns}
      >
        {months.map((role, i) => (
          <div
            key={i}
            className={`uptime-bar rounded-[2px] ${
              selected === i ? "bg-ink" : role ? "bg-accent" : "bg-line"
            }`}
            style={{ animationDelay: `${i * 12}ms` }}
          />
        ))}
      </div>

      {/* Employer spans under the bars. Phones get a list, since the labels don't fit */}
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted sm:hidden" aria-hidden="true">
        {ROLES.map((r) => (
          <li key={r.label}>
            <span className="text-ink">{r.label}</span> {r.start[0]}–{r.end ? r.end[0] : "now"}
          </li>
        ))}
      </ul>
      <div className="mt-2 hidden sm:grid" style={columns} aria-hidden="true">
        {segments.map((s) => (
          <div
            key={s.start}
            className="border-l border-line pl-1.5 pt-1 text-xs text-muted truncate"
            style={{ gridColumn: `${s.start + 1} / span ${s.length}` }}
          >
            {s.role?.label ?? ""}
          </div>
        ))}
      </div>

      <p className="mt-4 font-mono text-xs text-muted min-h-[1.25rem]" aria-hidden="true">
        {readout}
      </p>

      <p className="sr-only">
        Career timeline:{" "}
        {ROLES.map((r) => `${r.title} at ${r.company}, ${monthName(monthIndex(r.start))} to ${r.end ? monthName(monthIndex(r.end)) : "present"}`).join("; ")}.
      </p>
    </figure>
  );
};

export default CareerUptime;
