import Link from "@/i18n/Link";

/** "Home / Diet plans". The last item is the current page. */
export function Breadcrumb({ items, onDark = false }: { items: { label: string; href?: string }[]; onDark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${onDark ? "text-white/75" : "text-muted"}`}>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="size-1 rounded-[1px] bg-accent" />}
            {it.href ? (
              <Link href={it.href} className={`transition-colors ${onDark ? "hover:text-white" : "hover:text-foreground"}`}>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className={onDark ? "text-white" : "text-foreground"}>
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
