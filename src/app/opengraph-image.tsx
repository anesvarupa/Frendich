import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "frendich. — One daily question, shared privately with your friends.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

async function loadFonts() {
  const fontsDir = path.join(process.cwd(), "src", "app", "_og-fonts");
  const [manropeBold, dmSansMedium] = await Promise.all([
    readFile(path.join(fontsDir, "Manrope-ExtraBold.ttf")),
    readFile(path.join(fontsDir, "DMSans-Medium.ttf")),
  ]);

  return [
    {
      name: "Manrope",
      data: manropeBold,
      style: "normal" as const,
      weight: 800 as const,
    },
    {
      name: "DM Sans",
      data: dmSansMedium,
      style: "normal" as const,
      weight: 500 as const,
    },
  ];
}

export default async function OpenGraphImage() {
  const fonts = await loadFonts();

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
          background:
            "linear-gradient(145deg, #EDF4EF 0%, #E3ECE5 55%, #D7E5DA 100%)",
          padding: 64,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 28,
            borderRadius: 36,
            border: "2px solid rgba(63, 102, 83, 0.14)",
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
          {/* Matching Manrope lowercase f. badge in Frendich's accent green */}
          <div
            style={{
              width: 104,
              height: 104,
              borderRadius: 28,
              background: "linear-gradient(160deg, #4B7862 0%, #3F6653 100%)",
              boxShadow: "0 14px 32px rgba(63, 102, 83, 0.24)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Manrope",
              fontWeight: 800,
              fontSize: 66,
              lineHeight: 1,
              letterSpacing: "-0.05em",
              paddingBottom: 4,
            }}
          >
            <span style={{ color: "#FAF9F5" }}>f</span>
            <span style={{ color: "#F5E6AB", marginLeft: 1 }}>.</span>
          </div>

          <div
            style={{
              fontFamily: "Manrope",
              fontWeight: 800,
              fontSize: 108,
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
            marginTop: 30,
            fontFamily: "DM Sans",
            fontWeight: 500,
            fontSize: 30,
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
      fonts,
    }
  );
}
