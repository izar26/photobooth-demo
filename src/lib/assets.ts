import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import type { BoothAssets, PhotoSession, StaticAsset, TemplateAsset } from "@/lib/photobooth/types";

const PUBLIC_ASSET_ROOT = path.join(process.cwd(), "public", "assets");

async function listFiles(folder: string, extensions: string[]): Promise<string[]> {
  const entries = await readdir(folder, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(folder, entry.name);

      if (entry.isDirectory()) {
        return listFiles(fullPath, extensions);
      }

      const ext = path.extname(entry.name).toLowerCase();
      return extensions.includes(ext) ? [fullPath] : [];
    }),
  );

  return files.flat();
}

function publicUrl(fullPath: string) {
  return `/${path.relative(path.join(process.cwd(), "public"), fullPath).replaceAll(path.sep, "/")}`;
}

function assetName(filePath: string) {
  return path.basename(filePath, path.extname(filePath));
}

async function readImageSize(filePath: string) {
  const buffer = await readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".png" && buffer.toString("ascii", 1, 4) === "PNG") {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }

  if (ext === ".gif" && buffer.toString("ascii", 0, 3) === "GIF") {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
  }

  return {};
}

export async function getPhotoboothAssets(): Promise<BoothAssets> {
  const [templateFiles, wallpaperFiles, logoFiles, photoFiles] = await Promise.all([
    listFiles(path.join(PUBLIC_ASSET_ROOT, "template_photos"), [".png", ".jpg", ".jpeg", ".webp"]),
    listFiles(path.join(PUBLIC_ASSET_ROOT, "booth", "settings", "wallpaper"), [".png", ".jpg", ".jpeg", ".webp"]),
    listFiles(path.join(PUBLIC_ASSET_ROOT, "booth", "settings", "logo"), [".png", ".jpg", ".jpeg", ".webp"]),
    listFiles(path.join(PUBLIC_ASSET_ROOT, "photos"), [".png", ".jpg", ".jpeg", ".webp", ".gif"]),
  ]);

  const templates: TemplateAsset[] = templateFiles
    .map((filePath, index) => {
      const folder = path.basename(path.dirname(filePath));
      return {
        id: folder,
        name: `Template ${String(index + 1).padStart(2, "0")}`,
        fileName: path.basename(filePath),
        url: publicUrl(filePath),
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const wallpapers: StaticAsset[] = await Promise.all(
    wallpaperFiles.map(async (filePath) => ({
      id: assetName(filePath),
      name: assetName(filePath),
      url: publicUrl(filePath),
      ...(await readImageSize(filePath)),
    })),
  );

  const logo = logoFiles[0]
    ? {
        id: assetName(logoFiles[0]),
        name: "Booth logo",
        url: publicUrl(logoFiles[0]),
        ...(await readImageSize(logoFiles[0])),
      }
    : null;

  const sessionItems = await Promise.all(
    photoFiles.map(async (filePath) => ({
      filePath,
      size: await readImageSize(filePath),
    })),
  );

  const sessions = sessionItems.reduce<Record<string, PhotoSession>>((acc, { filePath, size }) => {
    const relative = path.relative(path.join(PUBLIC_ASSET_ROOT, "photos"), filePath);
    const [date, sessionId] = relative.split(path.sep);
    const key = `${date}/${sessionId}`;
    const ext = path.extname(filePath).toLowerCase();
    const item = {
      id: assetName(filePath),
      name: assetName(filePath),
      url: publicUrl(filePath),
      kind: ext === ".gif" ? "gif" : "image",
      ...size,
    } satisfies StaticAsset & { kind: "gif" | "image" };

    acc[key] ??= { id: key, date, sessionId, items: [] };
    acc[key].items.push(item);
    return acc;
  }, {});

  return {
    templates,
    wallpapers,
    logo,
    sessions: Object.values(sessions).sort((a, b) => b.date.localeCompare(a.date)),
  };
}
