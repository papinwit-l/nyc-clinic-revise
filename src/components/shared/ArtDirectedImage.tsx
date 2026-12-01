import { getImageProps } from "next/image";

type Sized = { url: string; width: number; height: number };

/** Same breakpoint as the award banner (Tailwind `md`). */
const DESKTOP_MEDIA = "(min-width: 768px)";

/**
 * Marketing artwork shown WHOLE at its own shape — banners carry baked-in
 * text, so nothing may be cropped. With a phone version it's a <picture>:
 * phones download only the mobile image, wider screens only the desktop one.
 *
 * The box takes each image's own ratio per breakpoint (CSS variables), so the
 * page reserves the right height before the image loads — no layout jump.
 */
export default function ArtDirectedImage({
  desktop,
  mobile,
  alt,
  sizes,
  priority,
  className = "",
}: {
  desktop: Sized;
  mobile?: Sized;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const common = {
    alt,
    sizes,
    priority,
    fill: true as const,
    className: "object-cover",
  };
  const d = getImageProps({ ...common, src: desktop.url }).props;
  const m = mobile ? getImageProps({ ...common, src: mobile.url }).props : d;
  const mobileRatio = mobile ? mobile.width / mobile.height : desktop.width / desktop.height;

  return (
    <div
      className={`relative w-full aspect-[var(--ar-m)] md:aspect-[var(--ar-d)] ${className}`}
      style={
        {
          "--ar-m": String(mobileRatio),
          "--ar-d": String(desktop.width / desktop.height),
        } as React.CSSProperties
      }
    >
      <picture>
        {mobile ? (
          <source media={DESKTOP_MEDIA} srcSet={d.srcSet ?? d.src} sizes={sizes} />
        ) : null}
        {/* Art-directed <picture>; srcSet comes from getImageProps (optimised). */}
        <img {...m} alt={alt} />
      </picture>
    </div>
  );
}
