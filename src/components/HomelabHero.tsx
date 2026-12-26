import { useCallback, useEffect, useRef, useState } from "react";
import { useIncident } from "../hooks/useIncident";
import { IDLE_LINE, SCENARIOS, type Hop, type Level } from "../lib/incidents";
import type { HomelabScene, LabelId } from "../lib/homelabScene";
import { blogLink } from "../lib/route";
import { btnSecondary } from "./ui";
import posterLight from "../assets/images/homelab/homelab-light.webp";
import posterDark from "../assets/images/homelab/homelab-dark.webp";

// Where each label sits on the still image, in percent. The 3D scene moves them
// from here. To refresh these and the two images after changing the scene, run
// `__homelabSnapshot()` in the dev server's console, once per theme.
const LABELS: { id: LabelId; text: string; hop?: Hop; x: number; y: number }[] = [
  { id: "grafana", text: "Grafana", x: 50.1, y: 23.8 },
  { id: "internet", text: "Internet", hop: "internet", x: 74.9, y: 7.5 },
  { id: "dish", text: "Dish", hop: "dish", x: 73.9, y: 74.8 },
  { id: "router", text: "Router", hop: "router", x: 62.1, y: 56.7 },
  { id: "mini", text: "Mac Mini", x: 17.7, y: 71.9 },
  { id: "telegram", text: "Telegram", x: 48.5, y: 83.5 },
];

const DOT: Record<Level, string> = { info: "bg-ok", warning: "bg-warn", error: "bg-down" };

type Mode = "still" | "loading" | "live";

const hasWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Load the 3D scene unasked only where it's cheap: larger screens, a decent
// connection, and no request for less motion or less data.
const shouldAutoLoad = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const slow = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "");
  return window.matchMedia("(min-width: 1024px)").matches && !prefersReducedMotion() && !slow;
};

const HomelabHero = () => {
  const { state, run } = useIncident();
  const [mode, setMode] = useState<Mode>("still");
  const [supported] = useState(hasWebGL);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<Partial<Record<LabelId, HTMLElement | null>>>({});
  const sceneRef = useRef<HomelabScene | null>(null);
  const stateRef = useRef(state);

  const load = useCallback(() => setMode((m) => (m === "still" ? "loading" : m)), []);

  // Wait until the page has loaded and is idle, so the scene never delays it
  useEffect(() => {
    if (!supported || !shouldAutoLoad()) return;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(load, 200);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", schedule);
    };
  }, [supported, load]);

  const wanted = mode !== "still";
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!wanted || !canvas) return;
    let cancelled = false;

    import("../lib/homelabScene")
      .then(({ createHomelabScene }) =>
        createHomelabScene({
          canvas,
          labels: labelRefs.current,
          reducedMotion: prefersReducedMotion(),
          onLost: () => setMode("still"),
        })
      )
      .then((scene) => {
        if (cancelled) return scene.dispose();
        sceneRef.current = scene;
        scene.setState(stateRef.current);
        if (import.meta.env.DEV) Object.assign(window, { __homelabSnapshot: scene.snapshot });
        setMode("live");
      })
      .catch(() => {
        if (!cancelled) setMode("still");
      });

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [wanted]);

  useEffect(() => {
    stateRef.current = state;
    sceneRef.current?.setState(state);
  }, [state]);

  const log = state.log.length ? state.log : state.scenario ? [] : [IDLE_LINE];
  const headline = state.finished && state.scenario ? SCENARIOS[state.scenario].verdict : "Was it an outage, or just an update?";

  return (
    <div>
      <div className="relative aspect-[4/3]">
        <div
          role="img"
          aria-label="My homelab: a Mac Mini running Outage Logger, Prometheus, Loki, Alertmanager and Grafana, connected through a router and a Starlink dish to the internet, with alerts arriving on a phone in Telegram"
          className="absolute inset-0"
        >
          {/* Only the image for the current theme is fetched: a hidden lazy image never loads */}
          <div className={mode === "live" ? "invisible" : ""}>
            <img src={posterLight} alt="" width={1360} height={1020} loading="lazy" className="absolute inset-0 h-full w-full dark:hidden" />
            <img src={posterDark} alt="" width={1360} height={1020} loading="lazy" className="absolute inset-0 hidden h-full w-full dark:block" />
          </div>
          {wanted && (
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 h-full w-full touch-pan-y cursor-grab active:cursor-grabbing ${mode === "live" ? "" : "opacity-0"}`}
            />
          )}

          {LABELS.map(({ id, text, hop, x, y }) => {
            const down = hop && state.down.includes(hop);
            return (
              <span
                key={id}
                ref={(el) => {
                  labelRefs.current[id] = el;
                }}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`pointer-events-none absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded border bg-surface px-1.5 text-xs font-medium leading-5 text-ink sm:px-2 sm:text-[13px] sm:leading-6 ${
                  down ? "border-down" : "border-line"
                }`}
              >
                {hop && <span className={`h-1.5 w-1.5 rounded-full ${down ? "bg-down" : "bg-ok"}`} />}
                {text}
                {down && " down"}
              </span>
            );
          })}
        </div>

        {supported && mode !== "live" && (
          <button
            type="button"
            onClick={load}
            aria-disabled={mode === "loading"}
            className="absolute left-0 top-0 min-h-11 rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            {mode === "loading" ? "Loading 3D…" : "View in 3D"}
          </button>
        )}
      </div>

      <div className="mt-3">
        <p className="text-lg font-semibold tracking-tight text-ink">{headline}</p>
        <p className="mt-1 text-sm text-muted">
          A sped-up simulation of the outage logger in my homelab.{" "}
          <a href={blogLink("home-internet-monitoring")} className="font-medium text-accent underline underline-offset-4 hover:text-ink">
            How it tells them apart
          </a>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:flex">
          <button type="button" onClick={() => run("outage")} className={`${btnSecondary} min-h-11 max-sm:px-2`}>
            Cut the connection
          </button>
          <button type="button" onClick={() => run("update")} className={`${btnSecondary} min-h-11 max-sm:px-2`}>
            Install an update
          </button>
        </div>

        <ol role="log" aria-label="Outage logger" className={`mt-4 space-y-1.5 font-mono text-xs leading-5 text-ink ${state.scenario ? "min-h-[14rem] sm:min-h-[8.25rem]" : ""}`}>
          {log.map((line, i) => (
            <li key={`${state.scenario}-${i}`} className="flex items-baseline gap-2.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[line.level]}`} aria-hidden="true" />
              <span className="w-[4.75rem] shrink-0 text-muted">{line.time}</span>
              <span>
                <span className="sr-only">{line.level}: </span>
                {line.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default HomelabHero;
