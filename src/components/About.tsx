import profileImage from "../assets/images/profile/profile.webp";
import SectionHeading from "./SectionHeading";
import { container, split } from "./ui";

const SKILLS = [
  { title: "Observability and incidents", skills: ["Datadog", "Grafana", "Prometheus", "Loki", "Alertmanager", "incident.io", "Betterstack"] },
  { title: "Infrastructure", skills: ["AWS", "Kubernetes", "Docker", "ArgoCD", "GitHub Actions"] },
  { title: "Automation and AI", skills: ["Claude Code", "LLM prompt engineering", "RPA", "Cronicle"] },
  { title: "Languages", skills: ["Python", "Bash", "TypeScript", "JavaScript", "PHP", "C#", "SQL"] },
  { title: "Frameworks and frontend", skills: ["React", "Laravel", "Tailwind CSS", "HTML and CSS", "Mocha"] },
  { title: "Tools and workflow", skills: ["Git", "GitHub", "Jira", "Confluence", "Linear", "Notion"] },
];

const subheading = "text-xl font-semibold tracking-tight text-ink";

// Who I am, what I work with, and where I studied
const About = () => {
  return (
    <section id="about" className="border-t border-line py-20 md:py-28">
      <div className={container}>
        <div className={split}>
          <img
            src={profileImage}
            alt="Ervin Fernandez"
            width={640}
            height={640}
            loading="lazy"
            className="aspect-square h-auto w-44 rounded-lg object-cover sm:w-56 lg:w-full lg:max-w-[18rem]"
          />
          <div>
            <SectionHeading title="About" />
            <div className="mt-6 max-w-[62ch] space-y-5 text-lg leading-relaxed text-ink/90">
              <p>
                I'm a site reliability engineer at Zendesk. Most weeks I'm on call
                for incidents from SEV-1 to SEV-4, reviewing deployment PRs and
                CI/CD pipelines, and tuning Datadog monitors so every alert is
                worth answering.
              </p>
              <p>
                Before Zendesk I was a Python developer at Kodexa, owning automated
                SQL reports and the ETL pipelines behind them, and helping train and
                evaluate AI/ML models. Earlier, I built web apps and REST APIs, and
                automated document processing for a provincial government.
              </p>
              <p>
                I care about observability, calm on-call rotations, and tooling
                that helps engineering teams ship with confidence.
              </p>
            </div>
          </div>
        </div>

        <div id="skills" className={`${split} mt-16 border-t border-line pt-8 md:mt-20`}>
          <h3 className={subheading}>Skills</h3>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {SKILLS.map(({ title, skills }) => (
              <div key={title}>
                <dt className="font-medium text-ink">{title}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div id="education" className={`${split} mt-12 border-t border-line pt-8`}>
          <h3 className={subheading}>Education</h3>
          <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            <div>
              <h4 className="font-medium text-ink">Bachelor of Science in Information Technology</h4>
              <p className="mt-1 text-muted">Saint Louis University, 2015 – 2022</p>
              <p className="mt-1 text-muted">Focus: Software Development &amp; Data Engineering</p>
            </div>
            <div>
              <h4 className="font-medium text-ink">EF SET English Certificate</h4>
              <p className="mt-1 text-muted">C2 Proficient, 2023</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
