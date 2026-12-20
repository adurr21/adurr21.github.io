"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// A grid of photos with a simple lightbox. Arrow keys and the side buttons move through the gallery.
export default function PhotoGrid({ photos }: { photos: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (index === null) return;
    const box = dialog.current;
    if (box && !box.open) box.showModal();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, step]);

  return (
    <>
      <div className="grid">
        {photos.map((src, i) => (
          <a
            key={src}
            className="photo"
            href={src}
            onClick={(e) => {
              e.preventDefault();
              setIndex(i);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" />
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button className="lb-close" aria-label="Close" onClick={() => dialog.current?.close()}>&times;</button>
        <button className="lb-prev" aria-label="Previous photo" onClick={() => step(-1)}>&#8249;</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {index !== null && <img src={photos[index]} alt="" />}
        <button className="lb-next" aria-label="Next photo" onClick={() => step(1)}>&#8250;</button>
      </dialog>
    </>
  );
}
