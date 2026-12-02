import type { ReactNode } from "react";

/**
 * Standard page section: vertical spacing, an optional anchor id (with scroll
 * offset for the sticky header) and the page container.
 */
export function Section({
  id,
  className = "py-16 md:py-24",
  containerClassName = "",
  children,
}: {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${id ? "scroll-mt-28" : ""} ${className}`}>
      <div className={`container-page ${containerClassName}`}>{children}</div>
    </section>
  );
}
