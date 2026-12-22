import type { Metadata } from "next";
import { Hanken_Grotesk, Ibarra_Real_Nova } from "next/font/google";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const display = Ibarra_Real_Nova({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Esther & Javier - ¡Nos casamos!",
  description:
    "Si estás viendo esto, es que estás invitado al día más especial de nuestras vidas. ¡Nos casamos!",
  keywords: ["Boda", "Javier", "Esther", "Casamiento"],
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/favicon/site.webmanifest",
};

// Runs before the first paint: a reload starts at the top, even with a #section in the URL
const START_AT_TOP = `history.scrollRestoration = "manual";
if (location.hash && performance.getEntriesByType("navigation")[0]?.type === "reload")
  history.replaceState(null, "", location.pathname + location.search);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${display.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: START_AT_TOP }} />
        {children}
        <div aria-hidden className="intro">
          <span />
          <span />
          <i className="shooting-star left-[72%] top-[12%] [animation-delay:0.7s]" />
          <i className="shooting-star left-[44%] top-[30%] [animation-delay:1.05s]" />
          <img src="/logos/main-logo.svg" alt="" />
        </div>
      </body>
    </html>
  );
}
