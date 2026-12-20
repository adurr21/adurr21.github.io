/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export", // plain static files in out/, served by GitHub Pages
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
