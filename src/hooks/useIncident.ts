import { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS, type Hop, type LogLine, type ScenarioId, type Service } from "../lib/incidents";

export interface IncidentState {
  scenario: ScenarioId | null;
  finished: boolean;
  log: LogLine[];
  down: Hop[];
  active: Service | null;
  messages: string[];
}

const IDLE: IncidentState = { scenario: null, finished: false, log: [], down: [], active: null, messages: [] };

// Plays a scenario step by step. Starting one replaces whatever was running.
export function useIncident() {
  const [state, setState] = useState<IncidentState>(IDLE);
  const timers = useRef<number[]>([]);

  const stop = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const run = useCallback(
    (scenario: ScenarioId) => {
      stop();
      setState({ ...IDLE, scenario });

      const { steps } = SCENARIOS[scenario];
      timers.current = steps.map((step, i) =>
        window.setTimeout(() => {
          setState((prev) => ({
            scenario,
            finished: i === steps.length - 1,
            log: [...prev.log, step.line],
            down: step.down ?? [],
            active: step.active,
            messages: step.message ? [...prev.messages, step.message] : prev.messages,
          }));
        }, step.at)
      );
    },
    [stop]
  );

  useEffect(() => stop, [stop]);

  return { state, run };
}
