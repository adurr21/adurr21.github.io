"use client";

import dynamic from "next/dynamic";

// Loads the 3D camera (and three.js) after the page is up, so photos show first.
const CameraModel = dynamic(() => import("./CameraModel"), { ssr: false });

export default function CameraSlot() {
  return <CameraModel />;
}
