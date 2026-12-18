import { Geist_Mono, Instrument_Sans, Fraunces, Poppins, Space_Mono } from "next/font/google";

/** Product display face: headings, top bar and every bold/semibold run of text */
export const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Product text face: body copy, navigation, tables and numbers */
export const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

/** Shortcuts, IDs and code */
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Marketing only: accent words inside headlines (soft, rounded italic serif: friendly but polished) */
export const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
});

/** Marketing only: eyebrow labels, badges and small caps-style metadata */
export const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});
