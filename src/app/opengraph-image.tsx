import { ImageResponse } from "next/og";

export const alt =
  "frendich. — One daily question, shared privately with your friends.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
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
          backgroundColor: "#E3ECE5",
          padding: 64,
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle inset frame matching Frendich's calm editorial palette */}
        <div
          style={{
            position: "absolute",
            inset: 28,
            borderRadius: 36,
            border: "2px solid rgba(33, 63, 51, 0.12)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              backgroundColor: "#213F33",
              color: "#FFFDF2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 60,
              fontWeight: 800,
              letterSpacing: "-0.04em",
            }}
          >
            F
          </div>

          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: "#1D3028",
              letterSpacing: "-0.055em",
              lineHeight: 1,
              display: "flex",
            }}
          >
            frendich.
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 30,
            fontWeight: 500,
            color: "#3F6653",
            letterSpacing: "-0.01em",
            display: "flex",
          }}
        >
          One daily question, shared privately with your friends.
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
