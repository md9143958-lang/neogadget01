import { PageHeader } from "@/components/PageHeader";

export function LegalPage({ title, sections, crumb }: { title: string; crumb: string; sections: { h: string; p: string }[] }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: crumb }]} subtitle="Last updated: January 2026" />
      <section className="container-x py-10">
        <article className="prose mx-auto max-w-3xl space-y-6 text-ink-soft">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="font-display text-xl font-black text-ink">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed">{s.p}</p>
            </div>
          ))}
        </article>
      </section>
    </>
  );
}
