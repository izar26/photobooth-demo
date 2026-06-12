import type { BoothAssets } from "@/lib/photobooth/types";

export type FlowStep = "package" | "session" | "frame" | "capture" | "download";

export type BoothPackage = {
  id: string;
  name: string;
  price: number;
  accent: string;
  description: string;
  features: string[];
};

export const CAPTURE_TARGET = 4;

export const STEPS: Array<{ id: FlowStep; label: string }> = [
  { id: "package", label: "Paket" },
  { id: "session", label: "Sesi" },
  { id: "frame", label: "Frame" },
  { id: "capture", label: "Foto" },
  { id: "download", label: "Softfile" },
];

export const PACKAGES: BoothPackage[] = [
  {
    id: "couple",
    name: "Couple Package Photobooth",
    price: 55000,
    accent: "bg-[#9edfe4]",
    description: "Cocok untuk foto berdua dengan kekasih.",
    features: [
      "1 STRIP PREMIUM PAPER PRINT OUT",
      "1 POLAROID-STYLED PREMIUM PAPER PRINT OUT",
      "SOFT FILES",
      "FREE RETAKE",
      "ZIPLOCK PREMIUM PACKAGING",
      "2 PHOTOBOOTH KEYCHAIN",
    ],
  },
  {
    id: "mini_newspaper",
    name: "Mini Newspaper Photobooth",
    price: 35000,
    accent: "bg-[#f5d01f]",
    description: "Desain layout koran mini yang retro dan estetik.",
    features: [
      "2 LEMBAR BOOKPAPER PRINT",
      "SOFT FILES",
      "FREE RETAKE",
      "PREMIUM FOLDER PACKAGING",
    ],
  },
  {
    id: "regular_strip",
    name: "Regular Strip Photobooth",
    price: 35000,
    accent: "bg-[#d8f575]",
    description: "Format strip klasik premium.",
    features: [
      "2 STRIP PREMIUM PAPER PRINT OUT",
      "SOFT FILES",
      "FREE RETAKE",
      "ZIPLOCK PREMIUM PACKAGING",
    ],
  },
];

export const ADD_ONS = [
  { id: "keychain", name: "Gantungan Kunci", price: 15000 },
  { id: "print", name: "Cetak Tambahan", price: 20000 },
];

export function money(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace("Rp", "Rp ");
}

export function sampleFrames(assets: BoothAssets) {
  return assets.sessions
    .flatMap((session) => session.items)
    .filter((item) => item.kind === "image" && item.width && item.height && item.width > item.height)
    .slice(0, CAPTURE_TARGET)
    .map((item) => ({
      id: item.id,
      dataUrl: item.url,
      createdAt: Date.now(),
    }));
}

export function preferredWallpaper(assets: BoothAssets) {
  return assets.wallpapers.find((wallpaper) => !wallpaper.url.includes("Z5Gz"))?.url ?? assets.wallpapers[0]?.url;
}
