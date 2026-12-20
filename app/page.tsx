import Link from "next/link";
import Globe from "@/components/Globe";
import GalleryCard from "@/components/GalleryCard";
import { getGalleries } from "@/lib/galleries";

export default function Home() {
  const galleries = getGalleries().slice(0, 6);
  return (
    <>
      <Globe />
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="portrait" src="/portrait.jpeg" alt="Photo of Austin" width={200} height={200} />
        <h1>Hi, I&apos;m Austin.</h1>
        <p className="lede">
          I'm a Software Engineer that enjoys exploring the world
          and capturing it through photography
        </p>
        <p className="lede">Feel free to explore a curated gallery of my travels</p>
        <Link className="btn" href="/galleries/">See the galleries</Link>
      </section>

      <section className="section">
        <h2>Recent Adventures</h2>
        <div className="cards">
          {galleries.length === 0 && <p className="muted">Gallery coming soon.</p>}
          {galleries.map((g) => (
            <GalleryCard key={g.slug} gallery={g} />
          ))}
        </div>
      </section>
    </>
  );
}
