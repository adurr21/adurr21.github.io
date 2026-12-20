import Link from "next/link";
import type { Gallery } from "@/lib/galleries";

export default function GalleryCard({ gallery }: { gallery: Gallery }) {
  const n = gallery.photos.length;
  return (
    <Link className="card" href={`/galleries/#${gallery.slug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={gallery.cover} alt="" loading="lazy" />
      <span className="card-title">{gallery.title}</span>
      <span className="card-count">{n} photo{n === 1 ? "" : "s"}</span>
    </Link>
  );
}
