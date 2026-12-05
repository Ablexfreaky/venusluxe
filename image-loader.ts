/** Static hosting: points to the resized copies made by scripts/build-infinityfree.mjs. */
const WIDTHS = [384, 640, 1080, 1600, 2400];

export default function imageLoader({ src, width }: { src: string; width: number }) {
  const match = src.match(/^\/images\/([^/]+)\.(?:jpe?g|png|webp)$/i);
  if (!match) return src;
  const size = WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/images/opt/${match[1]}-${size}.webp`;
}
