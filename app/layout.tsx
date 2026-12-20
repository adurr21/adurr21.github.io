import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Austin", template: "%s · Austin" },
  description: "Software Engineer",
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon/favicon.ico",
    apple: "/favicon/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link className="nav-home" href="/">Austin</Link>
          <Link href="/gallery/">Gallery</Link>
        </nav>
        <main>{children}</main>
        <footer className="footer">
          <p><a href="https://www.linkedin.com/in/austin-durr/">Made by Austin</a></p>
          <p className="copyright">&copy; {new Date().getFullYear()} Austin Durr. All rights reserved. Photos may not be used without permission.</p>
        </footer>
      </body>
    </html>
  );
}
