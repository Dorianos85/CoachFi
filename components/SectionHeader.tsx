import { ReadAloudButton } from "@/components/read-aloud-button";
import { Soundtrack } from "@/components/Soundtrack";

export function SectionHeader({
  id,
  soundtrack,
  eyebrow,
  title,
  description,
  readText
}: {
  id?: string;
  soundtrack?: "game" | "study";
  eyebrow: string;
  title: string;
  description: string;
  readText: string;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0 max-w-3xl">
        <p className="mb-3 inline-flex rounded-lg border border-primary/15 bg-white/70 px-3 py-1 text-xs font-black uppercase tracking-normal text-primary shadow-sm">
          {eyebrow}
        </p>
        <h1 id={id} className="text-3xl font-black leading-[1.08] text-text md:text-4xl break-words hyphens-auto">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-base leading-6 text-muted break-words">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 md:shrink-0">
        <ReadAloudButton text={readText} />
        {soundtrack && <Soundtrack kind={soundtrack} />}
      </div>
    </div>
  );
}
