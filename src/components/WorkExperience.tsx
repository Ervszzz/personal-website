import Disclosure from "./Disclosure";
import SectionHeading from "./SectionHeading";
import { container, listClass, split } from "./ui";

interface Experience {
  id: number;
  title: string;
  company: string;
  period: string;
  highlights: string[];
  details?: React.ReactNode;
  technologies: string[];
}

const experiences: Experience[] = [
  {
    id: 1,
    title: "Software Engineer II – Site Reliability Engineer",
    company: "Zendesk",
    period: "May 2025 – Present",
    highlights: [
      "Built the AI alert triage bot above, which investigates alerts and suggests next steps.",
      "Resolve 10+ SEV-1 to SEV-4 incidents monthly as an on-call engineer, using incident.io and Datadog.",
      "Built Claude Code tooling that automates alert and runbook review and onboarding.",
      "Review deployment PRs and GitHub Actions CI/CD pipelines to keep releases safe.",
      "Tune Datadog monitors and maintain runbooks to keep alerts accurate and actionable.",
      "Contribute investigation findings to incident postmortems and root-cause analysis.",
    ],
    technologies: ["Python", "Datadog", "incident.io", "Bash", "GitHub Actions", "AWS", "Kubernetes", "AI", "Jira", "Confluence"],
  },
  {
    id: 2,
    title: "Python Developer",
    company: "Kodexa",
    period: "Oct 2023 – May 2025",
    highlights: [
      "Built ETL pipelines with Python, GitHub Actions and Cronicle that generate 7+ daily, weekly and monthly reports in minutes, saving 700+ hours (about 90 working days) of manual work a year.",
      "Monitored production with Datadog and Betterstack, fixing errors and securing credentials with AWS-managed secrets.",
    ],
    details: (
      <div className="space-y-4">
        <div>
          <h5 className="text-ink font-medium mb-2">AI/ML</h5>
          <ul className={listClass}>
            <li>Labelled data used to train and evaluate AI/ML models.</li>
            <li>Wrote and refined prompts for large language models (prompt engineering) to improve output quality.</li>
          </ul>
        </div>
        <div>
          <h5 className="text-ink font-medium mb-2">Data engineering</h5>
          <ul className={listClass}>
            <li>Designed and built the ETL pipelines myself, scheduled with GitHub Actions and Cronicle.</li>
            <li>Replaced manual end-of-period reporting that took 1.5+ hours each day, 2.5+ hours each week and 4+ hours each month; the reports now generate within minutes.</li>
          </ul>
        </div>
        <div>
          <h5 className="text-ink font-medium mb-2">Documentation and automation</h5>
          <ul className={listClass}>
            <li>Automated recurring operational tasks.</li>
            <li>Documented Python scripts and incident reports in Notion.</li>
          </ul>
        </div>
      </div>
    ),
    technologies: ["Python", "GitHub Actions", "Cronicle", "Datadog", "Betterstack", "AWS", "SQL", "ETL", "AI/ML", "LLM", "Notion"],
  },
  {
    id: 3,
    title: "Software Engineer",
    company: "Giant International Software Station Inc.",
    period: "Oct 2022 – Oct 2023",
    highlights: [
      "Designed and built web applications and REST APIs from Product Manager requirements.",
      "Served as interim team point of contact while the lead role was vacant, managing schedules and deadlines.",
    ],
    details: (
      <ul className={listClass}>
        <li>Tested features before and after they shipped, and fixed bugs found during development.</li>
        <li>Coordinated task distribution with teammates to keep work moving smoothly.</li>
      </ul>
    ),
    technologies: ["Web Development", "REST API", "Testing", "Team Leadership", "Project Management"],
  },
  {
    id: 4,
    title: "Software Engineer",
    company: "Lingayen Provincial Capitol",
    period: "Feb 2021 – Feb 2022",
    highlights: [
      "Automated unstructured document processing using Google Vision and RPA.",
      "Built the provincial library website as its first developer.",
    ],
    technologies: ["Google Vision", "RPA", "Web Development", "Process Automation"],
  },
];

const Tools = ({ items }: { items: string[] }) => (
  <p className="mt-5 max-w-[62ch] text-sm leading-relaxed text-muted">
    <span className="sr-only">Tools: </span>
    {items.join(", ")}
  </p>
);

const [current, ...earlier] = experiences;

const WorkExperience = () => {
  return (
    <section id="experience" className="py-20 md:py-28">
      <div className={container}>
        <SectionHeading title="Experience" />

        {/* Current role, in full */}
        <article className={`${split} mt-10 md:mt-14`}>
          <div>
            <h3 className="text-3xl font-semibold tracking-[-0.02em] text-ink">{current.company}</h3>
            <p className="mt-2 text-lg leading-snug text-ink/90">{current.title}</p>
            <p className="mt-3 font-mono text-xs text-muted">{current.period}</p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ok">
              <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
              Current role
            </p>
          </div>
          <div>
            <ul className={`${listClass} max-w-[65ch] text-lg leading-relaxed text-ink/90`}>
              {current.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <Tools items={current.technologies} />
          </div>
        </article>

        <h3 className="mt-16 text-xl font-semibold tracking-tight text-ink md:mt-24">Before Zendesk</h3>
        <ol className="mt-5 border-t border-line">
          {earlier.map((exp) => (
            <li key={exp.id} className={`${split} border-b border-line py-8`}>
              <div>
                <h4 className="text-xl font-semibold tracking-tight text-ink">{exp.company}</h4>
                <p className="mt-1 text-ink/90">{exp.title}</p>
                <p className="mt-2 font-mono text-xs text-muted">{exp.period}</p>
              </div>
              <div>
                <ul className={`${listClass} max-w-[65ch] leading-relaxed text-ink/90`}>
                  {exp.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <Tools items={exp.technologies} />
                {exp.details && (
                  <Disclosure label="More about this role" className="mt-2">
                    <div className="max-w-[65ch] pb-2 leading-relaxed text-ink/90">{exp.details}</div>
                  </Disclosure>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default WorkExperience;
