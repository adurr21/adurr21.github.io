"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PointLight, Scene, WebGLRenderer,
} from "three";

const PALETTES = {
  light: { body: "#3a4046", trim: "#c9cfd4", accent: "#4a6f8a", glass: "#1d2a36", grip: "#2b2f33" },
  dark: { body: "#4a5157", trim: "#d6dde2", accent: "#8fb3cc", glass: "#0f1820", grip: "#33393e" },
};

// A small low-poly camera that turns slowly and "takes a photo" every few seconds.
// Kept light: small canvas, 30 fps cap, and it stops drawing when scrolled out of view.
export default function CameraModel() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      canvas.style.display = "none";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const view = new PerspectiveCamera(30, 1, 0.1, 50);
    view.position.set(0, 0.5, 6.2);
    view.lookAt(0, 0, 0);

    const mat = (color: string, roughness = 0.7, metalness = 0.1) =>
      new MeshStandardMaterial({ color, roughness, metalness, flatShading: true });
    const body = mat("#000", 0.8);
    const trim = mat("#000", 0.4, 0.6);
    const accent = mat("#000", 0.6);
    const glass = mat("#000", 0.15, 0.3);
    const grip = mat("#000", 0.95);
    const flashMat = new MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0, flatShading: true });
    const materials = [body, trim, accent, glass, grip, flashMat];

    const geometries: (BoxGeometry | CylinderGeometry)[] = [];
    const box = (w: number, h: number, d: number) => { const g = new BoxGeometry(w, h, d); geometries.push(g); return g; };
    const cyl = (rt: number, rb: number, h: number, seg = 10) => { const g = new CylinderGeometry(rt, rb, h, seg); geometries.push(g); return g; };
    const part = (geo: BoxGeometry | CylinderGeometry, m: MeshStandardMaterial, x: number, y: number, z: number, rotX = 0) => {
      const mesh = new Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.rotation.x = rotX;
      cam.add(mesh);
      return mesh;
    };

    const cam = new Group();
    part(box(2.6, 1.5, 0.9), body, 0, 0, 0);                         // body
    part(box(2.62, 0.28, 0.92), accent, 0, -0.35, 0);                // leather band
    part(box(0.5, 1.3, 0.25), grip, -1.05, -0.05, 0.5);              // grip
    part(box(0.9, 0.35, 0.7), body, 0.55, 0.9, 0);                   // viewfinder hump
    part(box(0.45, 0.2, 0.05), flashMat, 0.55, 0.92, 0.36);          // flash window
    part(cyl(0.16, 0.16, 0.12), trim, -0.75, 0.81, 0);               // shutter button
    part(cyl(0.22, 0.22, 0.1, 12), trim, -0.25, 0.8, 0);             // dial
    part(cyl(0.68, 0.68, 0.35, 14), trim, 0, -0.05, 0.6, Math.PI / 2);   // lens ring
    part(cyl(0.58, 0.62, 0.55, 14), body, 0, -0.05, 0.98, Math.PI / 2);  // lens barrel
    part(cyl(0.42, 0.42, 0.06, 14), glass, 0, -0.05, 1.27, Math.PI / 2); // lens glass
    part(box(0.12, 0.2, 0.12), trim, 1.36, 0.45, 0);                 // strap lugs
    part(box(0.12, 0.2, 0.12), trim, -1.36, 0.45, 0);
    cam.rotation.set(0.15, -0.5, 0);
    scene.add(cam);

    scene.add(new AmbientLight(0xffffff, 1.2));
    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 4, 5);
    scene.add(key);
    const flash = new PointLight(0xffffff, 0, 8);
    flash.position.set(0.55, 0.92, 1.2);
    scene.add(flash);

    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const applyPalette = () => {
      const p = dark.matches ? PALETTES.dark : PALETTES.light;
      body.color.set(p.body); trim.color.set(p.trim); accent.color.set(p.accent);
      glass.color.set(p.glass); grip.color.set(p.grip);
    };
    applyPalette();
    dark.addEventListener("change", applyPalette);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      renderer.setSize(w, h, false);
      view.aspect = w / h;
      view.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // Only draw while the canvas is on screen.
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, last = 0, t = 0;
    const FRAME = 1000 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < FRAME) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!still.matches) {
        t += dt;
        cam.rotation.y = -0.5 + Math.sin(t * 0.6) * 0.6;
        cam.position.y = Math.sin(t * 1.2) * 0.08;
        // quick flash every 6 seconds
        const phase = t % 6;
        const f = phase < 0.15 ? 1 - phase / 0.15 : 0;
        flashMat.emissiveIntensity = f * 2;
        flash.intensity = f * 25;
      }
      renderer.render(scene, view);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      dark.removeEventListener("change", applyPalette);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas className="camera-model" ref={ref} aria-hidden="true" />;
}
