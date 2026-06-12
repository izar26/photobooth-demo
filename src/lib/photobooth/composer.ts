"use client";

import type { CapturedPhoto, PhotoSlot } from "@/lib/photobooth/types";
import { CAPTURE_TARGET } from "@/components/photobooth/config";

const WHITE_THRESHOLD = 215;
const BLACK_THRESHOLD = 15;
const MAX_ANALYSIS_WIDTH = 840;
const OUTPUT_WIDTH = 1198;

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load image: ${src}`));
    image.src = src;
  });
}

function coverCrop(sourceWidth: number, sourceHeight: number, targetWidth: number, targetHeight: number) {
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;

  if (sourceRatio > targetRatio) {
    const width = sourceHeight * targetRatio;
    return { sx: (sourceWidth - width) / 2, sy: 0, sw: width, sh: sourceHeight };
  }

  const height = sourceWidth / targetRatio;
  return { sx: 0, sy: (sourceHeight - height) / 2, sw: sourceWidth, sh: height };
}

function fallbackSlots(width: number, height: number): PhotoSlot[] {
  const singleStrip = width < height * 0.45;
  const marginX = singleStrip ? width * 0.09 : width * 0.53;
  const slotWidth = singleStrip ? width * 0.82 : width * 0.38;
  const slotHeight = height * 0.2;
  const gap = height * 0.035;
  const firstY = height * 0.16;

  return [0, 1, 2].map((index) => ({
    x: marginX,
    y: firstY + index * (slotHeight + gap),
    width: slotWidth,
    height: slotHeight,
  }));
}

export async function detectPhotoSlots(templateUrl: string): Promise<PhotoSlot[]> {
  const template = await loadImage(templateUrl);
  const scale = Math.min(1, MAX_ANALYSIS_WIDTH / template.naturalWidth);
  const width = Math.round(template.naturalWidth * scale);
  const height = Math.round(template.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    return fallbackSlots(template.naturalWidth, template.naturalHeight);
  }

  canvas.width = width;
  canvas.height = height;
  context.drawImage(template, 0, 0, width, height);

  const { data } = context.getImageData(0, 0, width, height);
  const visited = new Uint8Array(width * height);
  const slots: Array<PhotoSlot & { area: number }> = [];
  const minArea = width * height * 0.003;
  const maxArea = width * height * 0.85;
  const queue = new Int32Array(width * height);

  const isSlotPixel = (index: number) => {
    const offset = index * 4;
    const isTransparent = data[offset + 3] <= 12;
    const isWhite =
      data[offset] >= WHITE_THRESHOLD &&
      data[offset + 1] >= WHITE_THRESHOLD &&
      data[offset + 2] >= WHITE_THRESHOLD &&
      data[offset + 3] >= 220;
    const isBlack =
      data[offset] <= BLACK_THRESHOLD &&
      data[offset + 1] <= BLACK_THRESHOLD &&
      data[offset + 2] <= BLACK_THRESHOLD &&
      data[offset + 3] >= 220;

    return isTransparent || isWhite || isBlack;
  };

  for (let index = 0; index < width * height; index += 1) {
    if (visited[index] || !isSlotPixel(index)) {
      continue;
    }

    let head = 0;
    let tail = 0;
    let area = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;

    queue[tail++] = index;
    visited[index] = 1;

    while (head < tail) {
      const current = queue[head++];
      const x = current % width;
      const y = Math.floor(current / width);
      area += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      const neighbors = [current - 1, current + 1, current - width, current + width];
      for (const next of neighbors) {
        if (next < 0 || next >= width * height || visited[next]) {
          continue;
        }

        const nextX = next % width;
        if (Math.abs(nextX - x) > 1) {
          continue;
        }

        if (isSlotPixel(next)) {
          visited[next] = 1;
          queue[tail++] = next;
        }
      }
    }

    const slotWidth = maxX - minX + 1;
    const slotHeight = maxY - minY + 1;
    const fillRatio = area / (slotWidth * slotHeight);
    const aspect = slotWidth / slotHeight;

    if (
      area >= minArea &&
      area <= maxArea &&
      slotWidth > width * 0.05 &&
      slotHeight > height * 0.03 &&
      fillRatio > 0.60 &&
      aspect > 0.15 &&
      aspect < 6.5
    ) {
      slots.push({
        x: minX / scale,
        y: minY / scale,
        width: slotWidth / scale,
        height: slotHeight / scale,
        area,
      });
    }
  }

  const uniqueSlots = slots
    .sort((a, b) => b.area - a.area)
    .filter((slot, index, all) => {
      return !all.slice(0, index).some((other) => {
        const xOverlap = Math.max(0, Math.min(slot.x + slot.width, other.x + other.width) - Math.max(slot.x, other.x));
        const yOverlap = Math.max(0, Math.min(slot.y + slot.height, other.y + other.height) - Math.max(slot.y, other.y));
        const overlapArea = xOverlap * yOverlap;
        return overlapArea > slot.width * slot.height * 0.55;
      });
    })
    .sort((a, b) => {
      if (Math.abs(a.y - b.y) < Math.min(a.height, b.height) * 0.15) {
        return a.x - b.x;
      }
      return a.y - b.y;
    })
    .slice(0, 16)
    .map((slot) => ({
      x: slot.x,
      y: slot.y,
      width: slot.width,
      height: slot.height,
    }));

  return uniqueSlots.length > 0 ? uniqueSlots : fallbackSlots(template.naturalWidth, template.naturalHeight);
}

export async function composeTemplate(
  templateUrl: string,
  photos: (CapturedPhoto | null | undefined)[]
): Promise<{ dataUrl: string; slots: PhotoSlot[]; width: number; height: number }> {
  const template = await loadImage(templateUrl);
  const slots = await detectPhotoSlots(templateUrl);
  const scale = OUTPUT_WIDTH / template.naturalWidth;
  const outputHeight = Math.round(template.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  canvas.width = OUTPUT_WIDTH;
  canvas.height = outputHeight;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(template, 0, 0, canvas.width, canvas.height);

  const loadedPhotos = await Promise.all(
    photos.map((photo) => (photo ? loadImage(photo.dataUrl) : Promise.resolve(null)))
  );
  const slotsPerPhoto = Math.max(1, Math.round(slots.length / CAPTURE_TARGET));

  slots.forEach((slot, index) => {
    const photoIndex = Math.floor(index / slotsPerPhoto);
    const photo = loadedPhotos[photoIndex];
    if (!photo) {
      return;
    }

    const x = Math.round(slot.x * scale);
    const y = Math.round(slot.y * scale);
    const width = Math.round(slot.width * scale);
    const height = Math.round(slot.height * scale);
    const crop = coverCrop(photo.naturalWidth, photo.naturalHeight, width, height);

    context.save();
    context.beginPath();
    context.roundRect(x, y, width, height, Math.max(8, Math.min(width, height) * 0.035));
    context.clip();
    context.drawImage(photo, crop.sx, crop.sy, crop.sw, crop.sh, x, y, width, height);
    context.restore();
  });

  return {
    dataUrl: canvas.toDataURL("image/png", 0.96),
    slots,
    width: canvas.width,
    height: canvas.height,
  };
}

export function downloadDataUrl(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
