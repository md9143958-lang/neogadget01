import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export function PageHeader({ title, subtitle, crumbs = [] }: { title: string; subtitle?: string; crumbs?: { label: string; to?: string }[] }) {
  return (
    <section className="border-b border-border bg-gradient-to-br from-muted/60 via-background to-background">
      <div className="container-x py-10 md:py-14">
        <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-primary"><Home className="h-3 w-3" /> Home</Link>
          {crumbs.map((c, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              <ChevronRight className="h-3 w-3" />
              {c.to ? <Link to={c.to} className="hover:text-primary">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="font-display text-3xl font-black md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">{subtitle}</p>}
      </div>
    </section>
  );
}
