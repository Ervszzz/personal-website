interface SectionHeadingProps {
  title: string;
  intro?: string;
  className?: string;
}

const SectionHeading = ({ title, intro, className = "" }: SectionHeadingProps) => (
  <div className={`max-w-2xl ${className}`}>
    <h2 className="text-3xl md:text-[2.75rem] font-semibold tracking-[-0.025em] text-ink leading-[1.1]">
      {title}
    </h2>
    {intro && <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>}
  </div>
);

export default SectionHeading;
