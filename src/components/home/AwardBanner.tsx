import Image, { getImageProps } from "next/image";
import type { AwardBanner as Banner } from "@/data/home";

/** Same breakpoint as the hero's desktop/mobile switch. */
const DESKTOP_MEDIA = "(min-width: 768px)";

/**
 * Marketing's award photo under the trophies (Home → Trust Bar in WP).
 *
 * Shown WHOLE at its own shape — these banners carry baked-in text, so no
 * cropping. With a mobile version it becomes a <picture>: phones download
 * only the tall image, wider screens only the wide one. Each <source> has its
 * own width/height so the browser reserves the right space (no layout jump).
 */
export default function AwardBanner({ banner }: { banner: Banner }) {
  const { desktop, mobile, alt } = banner;
  const sizes = "(max-width: 1280px) 100vw, 1200px";
  if (!mobile) {
    return (
      <Image
        src={desktop.url}
        width={desktop.width}
        height={desktop.height}
        alt={alt}
        sizes={sizes}
        className="block w-full h-auto"
      />
    );
  }

  const d = getImageProps({
    src: desktop.url,
    width: desktop.width,
    height: desktop.height,
    alt,
    sizes,
  }).props;

  const m = getImageProps({
    src: mobile.url,
    width: mobile.width,
    height: mobile.height,
    alt,
    sizes,
  }).props;

  return (
    <picture>
      <source
        media={DESKTOP_MEDIA}
        srcSet={d.srcSet ?? d.src}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      {/* Art-directed <picture>; srcSet comes from getImageProps (optimised). */}
      <img {...m} alt={alt} className="block w-full h-auto" loading="lazy" />
    </picture>
  );
}
