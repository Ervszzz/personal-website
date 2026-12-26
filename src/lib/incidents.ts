// Scripts for the hero simulation. They follow how the real outage logger works
// (see src/content/blog/home-internet-monitoring.md): it checks the router, the
// dish and the internet in order, ignores a single failed check, and labels a
// dish reboot as an update when one was waiting. Times are sped up.

export type Hop = "router" | "dish" | "internet";
export type Service = "logger" | "prometheus" | "loki" | "alertmanager" | "grafana";
export type Level = "info" | "warning" | "error";
export type ScenarioId = "outage" | "update";

export interface LogLine {
  time: string;
  level: Level;
  text: string;
}

export interface Step {
  at: number; // ms after the scenario starts
  line: LogLine;
  down?: Hop[]; // hops not answering from this step on
  active: Service; // the service doing the work, lit up in the scene
  message?: string; // Telegram message delivered at this step
}

export interface Scenario {
  steps: Step[];
  verdict: string;
}

export const IDLE_LINE: LogLine = {
  time: "every 30s",
  level: "info",
  text: "Router, dish and internet all answer",
};

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  outage: {
    verdict: "A real outage. The dish answered, the internet didn't.",
    steps: [
      {
        at: 0,
        line: { time: "21:07:00", level: "warning", text: "Internet check failed. Waiting for a second one" },
        down: ["internet"],
        active: "logger",
      },
      {
        at: 1800,
        line: { time: "21:07:30", level: "error", text: "Outage started: No Starlink service" },
        down: ["internet"],
        active: "loki",
      },
      {
        at: 3600,
        line: { time: "21:08:30", level: "warning", text: "Alert is waiting: Telegram needs the internet too" },
        down: ["internet"],
        active: "alertmanager",
      },
      {
        at: 6200,
        line: { time: "21:10:00", level: "info", text: "Back online after 3m 00s (No Starlink service)" },
        active: "logger",
        message: "Internet was down for 3m. Cause: No Starlink service",
      },
    ],
  },
  update: {
    verdict: "Not an outage, just an update.",
    steps: [
      {
        at: 0,
        line: { time: "14:02:10", level: "info", text: "Starlink update downloaded, waiting to install" },
        active: "prometheus",
        message: "Starlink update downloaded",
      },
      {
        at: 2000,
        line: { time: "14:31:45", level: "warning", text: "Starlink is ready to reboot for the update" },
        active: "alertmanager",
        message: "Rebooting soon. Expect a few minutes offline",
      },
      {
        at: 4000,
        line: { time: "14:32:15", level: "error", text: "Outage started: Starlink dish offline" },
        down: ["dish", "internet"],
        active: "logger",
      },
      {
        at: 6800,
        line: { time: "14:35:40", level: "info", text: "Back online after 3m 25s (Starlink dish offline)" },
        active: "logger",
      },
      {
        at: 8000,
        line: { time: "14:35:40", level: "info", text: "Starlink rebooted to install an update" },
        active: "loki",
        message: "Dish rebooted to install an update",
      },
    ],
  },
};
