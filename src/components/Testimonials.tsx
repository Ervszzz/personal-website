import Disclosure from "./Disclosure";
import SectionHeading from "./SectionHeading";
import { container, textLink } from "./ui";

interface Testimonial {
  name: string;
  title: string;
  relationship: string;
  excerpt: string; // Copied word for word from `text`
  text: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Paolo Yniguez",
    title: "IT Operations Engineer @ ING",
    relationship: "Senior Colleague @ Kodexa",
    excerpt: "What really stands out about Ervin is his versatility and willingness to expand his skill set beyond Python development.",
    text: "I've had the opportunity to work alongside Ervin at Kodexa, and I can confidently recommend him as an exceptional Python developer.\n\nErvin not only has a strong proficiency in Python but also brings a fantastic work ethic and attitude to every project. He is incredibly diligent, consistently writing clean, efficient, and maintainable code. His technical skills are matched by his commitment to excellence, always ensuring that the solutions he delivers are not only functional but also scalable and high-quality.\n\nWhat really stands out about Ervin is his versatility and willingness to expand his skill set beyond Python development. In addition to his development expertise, he has contributed significantly to engineering and DevOps work, supporting the integration of systems, automating workflows, and optimizing infrastructure.\n\nErvin approaches every challenge with enthusiasm and determination, whether it's debugging a critical issue, optimizing performance, or collaborating on a new feature. He consistently demonstrates a proactive and solution-oriented attitude that makes him a joy to work with.",
  },
  {
    name: "Civer Don Raquipiso",
    title: "Customer Success Manager @ Kodexa",
    relationship: "Teammate @ Kodexa",
    excerpt: "His ability to design and implement efficient solutions has significantly improved our workflow, ensuring seamless data processing and automation.",
    text: "I had the pleasure of working with Ervin on various data-driven initiatives, including data operations reports, GitHub Actions, ETL processes, and data extraction. As a software developer, Ervin brings a strong technical foundation, problem-solving mindset, and a collaborative spirit to every project.\n\nHis ability to design and implement efficient solutions has significantly improved our workflow, ensuring seamless data processing and automation. Ervin's expertise in software development, combined with his adaptability and attention to detail, makes him a valuable asset to any team.\n\nI highly recommend Ervin for any role that requires technical excellence, innovation, and a proactive approach to problem-solving. He is not only a skilled developer but also a great teammate who fosters a productive and positive work environment.",
  },
  {
    name: "Mark Perez",
    title: "Senior DevSecOps Engineer @ Capgemini",
    relationship: "Mentor @ Kodexa",
    excerpt: "Ervin is able to tackle complex problems and produce efficient and effective solutions.",
    text: "I highly recommend Ervin as a Python developer. He has a strong command of Python programming and consistently delivers high-quality work. Ervin is able to tackle complex problems and produce efficient and effective solutions.\n\nHe is a valuable asset to any team and always goes above and beyond to ensure projects are completed successfully. I have full confidence in Ervin's abilities and would not hesitate to work with him again in the future.",
  },
  {
    name: "Matthew Paul Sayco",
    title: "Software Application Developer @ Outsourced",
    relationship: "Team Lead @ Giant International Software",
    excerpt: "He is a fast learner and is enthusiastic to learn. He is proactive in solving all the challenges that come on his way.",
    text: "Ervin has exceeded the expectations of many as he has showcased his effectiveness and efficiency in the short amount of time that I have worked with him. He is a fast learner and is enthusiastic to learn. He is proactive in solving all the challenges that come on his way. A team player who is quick to collaborate to address the hurdles and ensure that he is aligned with the goal.\n\nI highly recommend Ervin to any development team as he is able to adapt quickly and he has shown how effective and efficient he can be.",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="border-y border-line bg-surface py-20 md:py-28">
      <div className={container}>
        <SectionHeading title="Recommendations" />
        <p className="mt-4 text-lg text-muted">
          From colleagues and mentors, on{" "}
          <a href="https://www.linkedin.com/in/ervin-fernandez/" target="_blank" rel="noopener noreferrer" className={textLink}>
            LinkedIn
          </a>
          .
        </p>

        <ul className="mt-10 grid gap-x-16 gap-y-12 md:mt-14 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.name}>
              <figure>
                <blockquote className="max-w-[44ch] text-xl leading-snug text-ink">
                  <p>“{t.excerpt}”</p>
                </blockquote>
                <figcaption className="mt-4">
                  <p className="font-medium text-ink">{t.name}</p>
                  <p className="text-sm text-muted">{t.title}</p>
                  <p className="text-sm text-muted">{t.relationship}</p>
                </figcaption>
              </figure>
              <Disclosure label={`Read ${t.name.split(" ")[0]}'s full recommendation`} className="mt-1">
                <blockquote className="max-w-[62ch] whitespace-pre-line pb-2 pt-1 leading-relaxed text-ink/90">{t.text}</blockquote>
              </Disclosure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Testimonials;
