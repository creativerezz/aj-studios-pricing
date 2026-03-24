import { ImageResponse } from "next/og";

export const alt = "AJ Studios — Wedding Investment Calculator";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #0a0a0a 0%, #1a1a1a 50%, #0a0a0a 100%)",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        {/* Gold accent line */}
        <div
          style={{
            width: 80,
            height: 2,
            background: "#d4af37",
            marginBottom: 32,
          }}
        />

        {/* Brand name */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 600,
            color: "#ffffff",
            letterSpacing: "-2px",
            lineHeight: 1,
          }}
        >
          AJ Studios
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 24,
            color: "#a0a0a0",
            marginTop: 20,
            letterSpacing: "2px",
            textTransform: "uppercase" as const,
          }}
        >
          Wedding Investment Calculator
        </div>

        {/* Bottom accent line */}
        <div
          style={{
            width: 80,
            height: 2,
            background: "#d4af37",
            marginTop: 32,
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            fontSize: 18,
            color: "#666666",
            marginTop: 24,
          }}
        >
          30 Years · 850+ South Asian Weddings · Southern California
        </div>
      </div>
    ),
    { ...size }
  );
}
