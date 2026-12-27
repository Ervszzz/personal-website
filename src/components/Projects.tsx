import SectionHeading from "./SectionHeading";
import { btnPrimary, container, textLink } from "./ui";
import { blogLink } from "../lib/route";
import f1PulseImage from "../assets/images/projects/f1-pulse.webp";
import codeHunterImage from "../assets/images/projects/code-hunter.webp";
import homelabImage from "../assets/images/projects/homelab.svg";

interface Project {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tools: string[];
  demoLink: string;
  codeLink: string;
}

const HOMELAB_TOOLS = ["Docker", "Prometheus", "Loki", "Alertmanager", "Grafana", "Telegram Bot API"];

// Screenshots are 1200x750 WebP
const projects: Project[] = [
  {
    title: "F1 Pulse",
    description: "Formula 1 race results, driver standings and the season calendar on one dashboard.",
    image: f1PulseImage,
    imageAlt: "F1 Pulse showing the last race result, the podium, the race calendar and the driver standings",
    tools: ["React", "JavaScript", "Tailwind CSS", "AI"],
    demoLink: "https://f1pulseapp.vercel.app/",
    codeLink: "https://github.com/Ervszzz/formula1-hub",
  },
  {
    title: "Code Hunter",
    description:
      "A game built on your GitHub activity. Commits earn XP, pull requests level you up from Rank E to National Level, and a global leaderboard keeps score.",
    image: codeHunterImage,
    imageAlt: "Code Hunter home page with its sign-in button and leaderboard totals",
    tools: ["React", "TypeScript", "Tailwind CSS"],
    demoLink: "https://codehunter-gamma.vercel.app/",
    codeLink: "https://github.com/Ervszzz/codehunter",
  },
];

const external = { target: "_blank", rel: "noopener noreferrer" };

const Projects = () => {
  return (
    <section id="projects" className="border-t border-line py-20 md:py-28">
      <div className={container}>
        <SectionHeading title="Projects" intro="Things I've built outside of work." />

        {/* The homelab leads: it's the one in the hero */}
        <article className="mt-10 grid items-center gap-x-12 gap-y-7 md:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <img
            src={homelabImage}
            alt="Diagram of the homelab: the Starlink monitor, outage logger and other projects on a Mac Mini feed a shared monitoring stack of Prometheus, Loki, Alertmanager and Grafana, which drives dashboards and Telegram alerts"
            width={800}
            height={440}
            loading="lazy"
            className="h-auto w-full rounded-lg"
          />
          <div>
            <h3 className="text-3xl font-semibold tracking-[-0.02em] text-ink">Homelab</h3>
            <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink/90">
              A Mac Mini at home that runs my self-hosted projects in Docker,
              reachable only on my home network. They share one monitoring stack
              and send their alerts to one Telegram chat. It started with a
              Starlink monitor that tells real outages apart from firmware update
              reboots.
            </p>
            <p className="mt-3 text-sm text-muted">{HOMELAB_TOOLS.join(", ")}</p>
            <a href={blogLink("homelab-overview")} className={`${btnPrimary} mt-6`}>
              Read how it's set up
            </a>
          </div>
        </article>

        <div className="mt-16 grid gap-x-10 gap-y-14 md:mt-24 md:grid-cols-2">
          {projects.map((project) => (
            <article key={project.title}>
              <img
                src={project.image}
                alt={project.imageAlt}
                width={1200}
                height={750}
                loading="lazy"
                className="h-auto w-full rounded-lg border border-line"
              />
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-ink">{project.title}</h3>
              <p className="mt-2 max-w-[60ch] leading-relaxed text-ink/90">{project.description}</p>
              <p className="mt-2 text-sm text-muted">{project.tools.join(", ")}</p>
              <p className="mt-2 flex flex-wrap gap-x-6">
                <a href={project.demoLink} {...external} className={`${textLink} inline-flex min-h-11 items-center`}>
                  Open {project.title}
                </a>
                <a href={project.codeLink} {...external} className={`${textLink} inline-flex min-h-11 items-center`}>
                  View code<span className="sr-only"> for {project.title}</span>
                </a>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
