import { ImageResponse } from "next/og";

export const alt = "SIDE A. Your shelf says a lot about you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Drawn outside the page, so these repeat the tokens in globals.css: ink, paper and rani. */
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "rgb(0 0 0)", color: "rgb(241 239 234)" }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 48 }}>SIDE<div style={{ display: "flex", marginLeft: 16, padding: "0 16px", background: "rgb(234 87 136)", color: "rgb(0 0 0)" }}>A</div></div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.1, letterSpacing: "-0.03em" }}><span>Your shelf says</span><span>a lot about you</span></div>
    </div>,
    size,
  );
}
