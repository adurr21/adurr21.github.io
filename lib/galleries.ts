import fs from "node:fs";
import path from "node:path";
import meta from "@/galleries.json";

// Galleries are built from the folders in public/galleries/ at build time.
// Drop a folder of photos in there and it shows up on the site. galleries.json is optional.

export type Gallery = {
  slug: string;
  title: string;
  caption?: string;
  cover: string;
  photos: string[];
};

type Meta = Record<string, { title?: string; caption?: string; cover?: string }>;

const ROOT = path.join(process.cwd(), "public", "galleries");
const IMAGE = /\.(jpe?g|png|webp|gif|avif)$/i;

function titleFromSlug(slug: string) {
  const words = slug.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function getGalleries(): Gallery[] {
  if (!fs.existsSync(ROOT)) return [];
  const info = meta as Meta;
  const order = Object.keys(info);
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const files = fs.readdirSync(path.join(ROOT, d.name)).filter((f) => IMAGE.test(f)).sort();
      const m = info[d.name] ?? {};
      const url = (f: string) => `/galleries/${encodeURIComponent(d.name)}/${encodeURIComponent(f)}`;
      const coverFile = m.cover && files.includes(m.cover) ? m.cover : files[0];
      return {
        slug: d.name,
        title: m.title ?? titleFromSlug(d.name),
        caption: m.caption,
        cover: coverFile ? url(coverFile) : "",
        photos: files.map(url),
      };
    })
    .filter((g) => g.photos.length > 0)
    .sort((a, b) => {
      // Galleries listed in galleries.json come first, in the order they appear there.
      // Any other folders follow, sorted by name (newest first if names start with a date).
      const ia = order.indexOf(a.slug), ib = order.indexOf(b.slug);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
      return b.slug.localeCompare(a.slug);
    });
}
