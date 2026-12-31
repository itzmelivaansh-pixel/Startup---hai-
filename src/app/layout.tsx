import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "@fontsource-variable/anek-tamil/wdth.css";
import "@fontsource-variable/anek-malayalam/wdth.css";
import "@fontsource-variable/anek-gurmukhi/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SIDE A", template: "%s | SIDE A" },
  description: "Rate albums, argue about them, and find people in India who hear music the way you do.",
};
export const viewport: Viewport = { themeColor: "#17171a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
