"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending, AmbientLight, BackSide, BufferAttribute, Color, DirectionalLight, Group,
  IcosahedronGeometry, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer, WireframeGeometry,
} from "three";

const PALETTES = {
  light: { water: "#7f9fb6", shallow: "#9db7c9", land: "#a9b8a0", high: "#c9cfc4", snow: "#f4f6f7", wire: "#4a6f8a", glow: "#ffffff" },
  dark: { water: "#2f4a5e", shallow: "#3d5c72", land: "#5b6b57", high: "#7d8778", snow: "#d6dde2", wire: "#8fb3cc", glow: "#8fb3cc" },
};

// Low-poly spinning globe drawn behind the home page. The continents are made up from noise.
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      canvas.style.display = "none"; // no WebGL: the page works fine without the globe
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 100);

    const geo = new IcosahedronGeometry(1.6, 9);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    geo.setAttribute("color", new BufferAttribute(colors, 3));
    const faces: { h: number; lat: number }[] = [];
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      faces.push({ h: fbm(cx * 0.9, cy * 0.9, cz * 0.9), lat: Math.abs(cy) / 1.6 });
    }
    const planetMat = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
    const planet = new Mesh(geo, planetMat);

    const wireGeo = new WireframeGeometry(new IcosahedronGeometry(1.62, 3));
    const wireMat = new LineBasicMaterial({ transparent: true, opacity: 0.12 });
    const wire = new LineSegments(wireGeo, wireMat);

    const glowGeo = new IcosahedronGeometry(1.85, 4);
    const glowMat = new MeshBasicMaterial({ transparent: true, opacity: 0.08, side: BackSide, blending: AdditiveBlending });
    const glow = new Mesh(glowGeo, glowMat);

    const globe = new Group();
    globe.add(planet, wire, glow);
    globe.rotation.z = 0.41; // earth-like axial tilt
    scene.add(globe);

    scene.add(new AmbientLight(0xffffff, 1.4));
    const sun = new DirectionalLight(0xffffff, 2.2);
    sun.position.set(-4, 3, 5);
    scene.add(sun);

    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const applyPalette = () => {
      const p = dark.matches ? PALETTES.dark : PALETTES.light;
      const c = new Color();
      faces.forEach(({ h, lat }, f) => {
        if (lat > 0.88) c.set(p.snow);
        else if (h < -0.04) c.set(p.water);
        else if (h < 0.02) c.set(p.shallow);
        else if (h < 0.22) c.set(p.land);
        else c.set(p.high);
        for (let k = 0; k < 3; k++) c.toArray(colors, (f * 3 + k) * 3);
      });
      geo.attributes.color.needsUpdate = true;
      wireMat.color.set(p.wire);
      glowMat.color.set(p.glow);
    };
    applyPalette();
    dark.addEventListener("change", applyPalette);

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.8 ? 12 : 9.5; // keep a similar on-screen size on phones
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    resize();

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!still.matches) {
        planet.rotation.y += dt * 0.12;
        wire.rotation.y += dt * 0.12;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      dark.removeEventListener("change", applyPalette);
      [geo, wireGeo, glowGeo, planetMat, wireMat, glowMat].forEach((x) => x.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas id="globe" ref={ref} aria-hidden="true" />;
}

// Small deterministic 3D value noise (no dependencies).
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const n = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return (
    lerp(
      lerp(lerp(n(0, 0, 0), n(1, 0, 0), u), lerp(n(0, 1, 0), n(1, 1, 0), u), v),
      lerp(lerp(n(0, 0, 1), n(1, 0, 1), u), lerp(n(0, 1, 1), n(1, 1, 1), u), v),
      w,
    ) * 2 - 1
  );
}
function fbm(x: number, y: number, z: number) {
  let sum = 0, amp = 0.6, freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * noise(x * freq + 11, y * freq + 7, z * freq + 3);
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum;
}
