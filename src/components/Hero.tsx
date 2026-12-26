import CareerUptime from "./CareerUptime";
import HomelabHero from "./HomelabHero";
import ResumeDownload from "./ResumeDownload";
import { btnSecondary, container } from "./ui";

const Hero = () => {
  return (
    <section id="home" className="overflow-x-clip pt-10 pb-16 lg:pt-6 md:pb-24">
      <div className={container}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <div className="lg:pt-16">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted">
              <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
              Open to new opportunities
            </p>

            <h1 className="mt-6 text-[3.25rem] leading-[0.95] sm:text-7xl lg:text-[5rem] xl:text-[5.5rem] font-semibold tracking-[-0.035em] text-ink">
              Ervin Fernandez
            </h1>

            <p className="mt-6 max-w-2xl text-xl sm:text-2xl leading-snug text-muted [text-wrap:pretty]">
              Site reliability engineer at Zendesk. I work incidents, review
              deployments, and build tools that make{" "}
              <span className="whitespace-nowrap">on-call</span> calmer.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <ResumeDownload />
              <a href="#contact" className={btnSecondary}>
                Get in touch
              </a>
            </div>
          </div>

          <div className="xl:-mr-16 2xl:-mr-28">
            <HomelabHero />
          </div>
        </div>

        <div className="mt-14 md:mt-20">
          <CareerUptime />
        </div>
      </div>
    </section>
  );
};

export default Hero;
