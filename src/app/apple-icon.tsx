import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Home-screen and iMessage icon: the app icon as a 180px PNG (iOS doesn't use SVG icons) */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), "public/brand/managely-app-icon.svg"));
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`data:image/svg+xml;base64,${svg.toString("base64")}`} width={180} height={180} alt="" />
    ),
    size,
  );
}
