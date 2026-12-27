import { useState, type ChangeEvent, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import SectionHeading from "./SectionHeading";
import { btnPrimary, btnSecondary, container, textLink } from "./ui";

const EMAIL = "ervsfernandez21@gmail.com";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

const LINKS = [
  { href: "https://www.linkedin.com/in/ervin-fernandez/", label: "LinkedIn" },
  { href: "https://github.com/Ervszzz", label: "GitHub" },
];

const labelClass = "mb-2 block text-sm font-medium text-ink";
const inputClass =
  "w-full rounded-md border border-muted/60 bg-bg px-4 py-3 text-ink placeholder:text-muted hover:border-ink/60 focus:border-accent transition-colors";

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; reason: string };

const Contact = () => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [copyLabel, setCopyLabel] = useState("Copy email");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Couldn't copy");
    }
    setTimeout(() => setCopyLabel("Copy email"), 2500);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.state === "sent") setStatus({ state: "idle" });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Honeypot: bots fill hidden fields, humans don't
    if ((e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value) return;
    setStatus({ state: "sending" });

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject,
          message: `Sender's Name: ${formData.name}\nSender's Email: ${formData.email}\nSender's Subject: ${formData.subject}\n${formData.message}`,
        },
        EMAILJS_PUBLIC_KEY
      );
      setFormData(EMPTY_FORM);
      setStatus({ state: "sent" });
    } catch (error) {
      setStatus({ state: "error", reason: (error as { text?: string })?.text || "the email service didn't respond" });
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28">
      <div className={`${container} grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
        <div>
          <SectionHeading
            title="Get in touch"
            intro="Hiring for an SRE or platform role, or want to talk reliability? Send a message and I'll reply by email."
          />
          <p className="mt-8">
            <a href={`mailto:${EMAIL}`} className={`${textLink} inline-flex min-h-11 items-center text-lg sm:text-xl [overflow-wrap:anywhere]`}>
              {EMAIL}
            </a>
          </p>
          <button type="button" onClick={copyEmail} className={`${btnSecondary} mt-4 min-w-[9rem]`}>
            <span aria-live="polite">{copyLabel}</span>
          </button>
          <ul className="mt-6 flex gap-6">
            {LINKS.map(({ href, label }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${textLink} inline-flex min-h-11 items-center`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="relative overflow-hidden rounded-lg border border-line bg-surface p-5 sm:p-8">
          {/* Honeypot field: hidden from real users, bots fill it */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="pointer-events-none absolute -left-full opacity-0"
            aria-hidden="true"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>Name</label>
              <input type="text" id="name" name="name" autoComplete="name" required value={formData.name} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input type="email" id="email" name="email" autoComplete="email" required value={formData.email} onChange={handleChange} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="subject" className={labelClass}>Subject</label>
              <input type="text" id="subject" name="subject" required value={formData.subject} onChange={handleChange} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className={labelClass}>Message</label>
              <textarea id="message" name="message" rows={6} required value={formData.message} onChange={handleChange} className={`${inputClass} resize-y`} />
            </div>
          </div>

          <button type="submit" disabled={status.state === "sending"} className={`${btnPrimary} mt-6 w-full disabled:opacity-60 sm:w-auto`}>
            {status.state === "sending" ? "Sending…" : "Send message"}
          </button>

          {/* Stays until the next attempt, so nobody misses it */}
          <div aria-live="polite">
            {status.state === "sent" && <p className="mt-4 font-medium text-ok">Message sent. I'll reply by email.</p>}
            {status.state === "error" && (
              <p className="mt-4 font-medium text-down">
                Message not sent: {status.reason}. Try again, or email me directly.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
