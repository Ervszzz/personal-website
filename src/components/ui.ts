// Shared class names so buttons, tags and page width stay consistent

export const container = "mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8";

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 py-2.5 font-medium text-accent-ink hover:bg-accent/85 transition-colors";

export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line bg-surface px-5 py-2.5 font-medium text-ink hover:border-accent hover:text-accent transition-colors";

export const textLink =
  "font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent transition-colors";

// Section layout: a narrow column for the title or role, a wide one for the content
export const split = "grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]";

export const listClass = "list-disc pl-5 space-y-2 marker:text-accent";
