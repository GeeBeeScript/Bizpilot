import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Default link-preview image (Open Graph + X/Twitter) for every page; routes can override with their own file.
 *  Rendered once at build time: no request-time APIs are used. */
export const alt = "Managely: run your client work from one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (...p: string[]) => readFile(join(process.cwd(), ...p));

export default async function Image() {
  const [semibold, regular, mark] = await Promise.all([
    asset("assets/fonts/Poppins-SemiBold.ttf"),
    asset("assets/fonts/Poppins-Regular.ttf"),
    asset("public/brand/managely-mark.svg"),
  ]);
  const markSrc = `data:image/svg+xml;base64,${mark.toString("base64")}`;
  const chips = ["Clients", "Projects", "Documents", "Automations", "Managely\u00A0AI"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "64px 72px",
          fontFamily: "Poppins",
          color: "#12233C",
          background:
            "radial-gradient(60% 70% at 88% 10%, rgba(201,164,92,0.22), transparent 70%), radial-gradient(70% 80% at 0% 0%, rgba(37,99,168,0.20), transparent 70%), linear-gradient(180deg, #E4EFFB 0%, #F2F7FD 55%, #FFFFFF 100%)",
        }}
      >
        {/* Large mark on the right, softly haloed */}
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 135,
            width: 360,
            height: 360,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 180,
            background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={markSrc} width={290} height={290} alt="" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={markSrc} width={56} height={56} alt="" />
            <span style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.04em", color: "#123A63" }}>Managely</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 48, fontSize: 64, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.035em" }}>
            <span>Run your client work</span>
            <div style={{ display: "flex" }}>
              <span>from&nbsp;</span>
              <span style={{ color: "#2563A8" }}>one</span>
              <span>&nbsp;place.</span>
            </div>
          </div>

          <div style={{ display: "flex", marginTop: 22, fontSize: 26, fontWeight: 400, lineHeight: 1.4, color: "#4A5A70" }}>
            One workspace for your clients, with an AI assistant that answers from your own records.
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 40 }}>
            {chips.map((c) => (
              <span
                key={c}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  lineHeight: 1.2,
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  borderRadius: 999,
                  fontSize: 20,
                  background: c.startsWith("Managely") ? "#F6E9CC" : "rgba(255,255,255,0.85)",
                  border: "1px solid rgba(18,35,60,0.10)",
                  color: c.startsWith("Managely") ? "#7A5A18" : "#12233C",
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: semibold, weight: 600, style: "normal" },
        { name: "Poppins", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
