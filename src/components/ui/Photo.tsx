import Image from "next/image";
import { Bricks } from "@/components/ui/Bricks";

/**
 * Image slot. With `src` it shows the photo; without it, a branded
 * placeholder that holds the layout until real or generated images arrive.
 * The `ratio` is fixed so swapping the image never shifts the page.
 */
export function Photo({
  src,
  alt,
  label,
  ratio = "4/5",
  className = "",
  priority = false,
  sizes = "(min-width: 768px) 40vw, 100vw",
}: {
  src?: string;
  alt: string;
  /** Describes the photo wanted, shown only on the placeholder */
  label?: string;
  ratio?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-[#0a2445] ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(60% 50% at 70% 20%, rgb(219 70 66 / 0.45), transparent 70%), linear-gradient(160deg, #0d2d57, #071c37)" }}
          />
          <div className="relative flex flex-col items-center gap-4 px-6 text-center">
            <Bricks />
            {label && <p className="max-w-[16rem] text-xs font-semibold uppercase tracking-widest text-white/60">{label}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
