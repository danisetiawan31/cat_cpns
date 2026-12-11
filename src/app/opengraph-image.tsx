import { ImageResponse } from "next/og";

import { SUBJECT } from "@/lib/site";

// Gambar yang muncul saat link web ini dibagikan (WhatsApp, Telegram, dan sejenisnya).
export const alt = "Latihan CAT: tryout dan latihan soal SKB";
export const size = { width: 1200, height: 630 };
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
          justifyContent: "center",
          gap: 32,
          padding: 96,
          background: "linear-gradient(135deg, #2563eb, #4f46e5)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              width: 96,
              height: 96,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 24,
              background: "white",
            }}
          >
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="3.5">
              <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 52 }}>Latihan CAT</div>
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.15 }}>Tryout dan latihan soal</div>
        <div style={{ display: "flex", fontSize: 36 }}>{SUBJECT}</div>
        <div style={{ display: "flex", fontSize: 32, opacity: 0.85 }}>Gratis · Tanpa akun</div>
      </div>
    ),
    size,
  );
}
