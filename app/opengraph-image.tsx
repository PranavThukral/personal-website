import { ImageResponse } from "next/og";

export const alt =
  "Pranav Thukral — CS + Business at Waterloo. Engineering, business, and things I've built.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#ffffff",
          color: "#1c2125",
          padding: "56px 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e0e3e7",
            paddingBottom: 28,
          }}
        >
          <span style={{ fontSize: 28 }}>Pranav Thukral</span>
          <span style={{ fontSize: 20, color: "#545a61" }}>
            pranavthukral.com
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            fontSize: 72,
            letterSpacing: -3,
            lineHeight: 1.15,
          }}
        >
          <span>CS + Business</span>
          <span style={{ color: "#545a61" }}>at Waterloo.</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #e0e3e7",
            paddingTop: 24,
            color: "#545a61",
            fontSize: 21,
          }}
        >
          <span>Engineering, business, and things I’ve built.</span>
          <span>↗</span>
        </div>
      </div>
    ),
    size,
  );
}
