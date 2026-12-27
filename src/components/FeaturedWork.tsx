import { container } from "./ui";

const ALERTS = 177;

const RESULTS = [
  { value: "96%", label: "of its findings were accurate" },
  { value: "54%", label: "faster investigations" },
  { value: "~90 hours", label: "of engineer time saved" },
];

// The Zendesk AI alert triage bot. The section carries the `dark` class so it
// reads like the monitor in the hero in both themes.
const FeaturedWork = () => {
  return (
    <section id="featured-work" className="dark border-y border-line bg-bg py-20 text-ink dark:bg-surface md:py-28">
      <div className={container}>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl md:text-6xl">
              AI alert triage bot
            </h2>
            <div className="mt-6 max-w-[60ch] space-y-4 text-lg leading-relaxed text-ink/85">
              <p>
                On-call engineers spend a lot of time on the first steps of every
                alert: pulling context, checking dashboards, and deciding whether
                it needs a human.
              </p>
              <p>
                At Zendesk, I built a bot that investigates alerts and suggests
                next steps, so the engineer starts from findings instead of a
                blank page.
              </p>
            </div>
          </div>

          <div className="lg:pt-3">
            <h3 className="font-medium">Results from a one-month pilot</h3>
            <ul className="mt-4 border-t border-line">
              {RESULTS.map(({ value, label }) => (
                <li key={label} className="border-b border-line py-4 text-xl leading-snug text-muted">
                  <span className="font-semibold text-ink">{value}</span> {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <figure className="mt-14 md:mt-20">
          <div
            role="img"
            aria-label={`${ALERTS} marks, one for each alert the bot investigated`}
            className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-x-[3px] gap-y-1.5 md:grid-cols-[repeat(59,minmax(0,1fr))] md:gap-x-1 md:gap-y-2"
          >
            {Array.from({ length: ALERTS }, (_, i) => (
              <span key={i} className="h-6 rounded-[2px] bg-accent md:h-9" />
            ))}
          </div>
          <figcaption className="mt-4 text-muted">
            <span className="font-medium text-ink">{ALERTS} alerts investigated.</span> Each mark is one alert.
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default FeaturedWork;
