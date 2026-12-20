import type { Metadata } from "next";
import CameraSlot from "@/components/CameraSlot";
import PhotoGrid from "@/components/PhotoGrid";
import { getGalleries } from "@/lib/galleries";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleriesPage() {
  const galleries = getGalleries();
  return (
    <>
      <section className="section galleries-header">
        <div>
          <h1>Gallery</h1>
          <p>Enjoy browsing through a photo gallery of places I&apos;ve been.</p>
          <br />
          <p className="muted">Tap a photo to make it larger.</p>
        </div>
        <CameraSlot />
      </section>
      {galleries.length === 0 && (
        <section className="section"><p className="muted">Gallery coming soon.</p></section>
      )}
      {galleries.map((g) => (
        <section key={g.slug} className="section gallery" id={g.slug}>
          <h2>{g.title}</h2>
          {g.caption && <p className="muted">{g.caption}</p>}
          <PhotoGrid photos={g.photos} />
        </section>
      ))}
    </>
  );
}
