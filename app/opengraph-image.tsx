import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "Pranav Thukral — Computer science at Waterloo and business at Laurier. A goose lounges with an electric guitar.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const goose = await readFile(join(process.cwd(), "public", "goose.png"));
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          height: "100%",
          background: "white",
          color: "#22231f",
          padding: "0 60px 0 74px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 26, color: "#1844b5" }}>
            pranavthukral.com
          </span>
          <div
            style={{
              display: "flex",
              marginTop: 54,
              fontSize: 84,
              letterSpacing: -5,
            }}
          >
            <span style={{ color: "#1844b5", marginRight: 20 }}>Pranav</span>
            Thukral
          </div>
          <svg width="246" height="18" viewBox="0 0 232 17">
            <path
              fill="#1844b5"
              d="M3 14Q84 -2 228 5Q230 6 226 7Q119 4 24 15Q0 18 3 14Z"
            />
          </svg>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 42,
              fontSize: 34,
              color: "#474a4e",
            }}
          >
            <span>Computer science at Waterloo.</span>
            <span>Business at Laurier.</span>
          </div>
        </div>
        {/* ImageResponse renders the embedded artwork at build time. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          width={462}
          height={308}
          src={`data:image/png;base64,${goose.toString("base64")}`}
        />
      </div>
    ),
    size,
  );
}
