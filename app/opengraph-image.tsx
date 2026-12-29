import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "PrepAI: practise your interview out loud, before the real one";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const bot = await readFile(join(process.cwd(), "public/bot-head.png"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 80,
          background: "#2a0f2c",
          color: "#f4eff5",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 680 }}>
          <div style={{ fontSize: 36, color: "#dfbbe6" }}>PrepAI</div>
          <div style={{ fontSize: 68, lineHeight: 1.15, marginTop: 24 }}>
            Practise your interview out loud, before the real one
          </div>
        </div>
        <img src={`data:image/png;base64,${bot}`} alt="" width={300} height={300} style={{ borderRadius: 150 }} />
      </div>
    ),
    size
  );
}
