"use client";

import { motion } from "framer-motion";
import { RefreshCcw } from "lucide-react";
import Image from "next/image";
import { useState, useEffect, type RefObject, type Dispatch, type SetStateAction } from "react";

import { CAPTURE_TARGET } from "@/components/photobooth/config";
import type { CapturedPhoto, PhotoSlot, TemplateAsset } from "@/lib/photobooth/types";

export function CaptureStep({
  videoRef,
  cameraState,
  cameraError,
  captured,
  countdown,
  countdownDuration,
  setCountdownDuration,
  isCapturing,
  isComposing,
  selectedTemplate,
  previewUrl,
  startCamera,
  loadSamples,
  resetCaptured,
  runCaptureSequence,
  finishSession,
  onGoToFrameStep,
  slots,
  onSwapPhotos,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraState: string;
  cameraError: string | null;
  captured: CapturedPhoto[];
  countdown: number | null;
  countdownDuration: number;
  setCountdownDuration: Dispatch<SetStateAction<number>>;
  isCapturing: boolean;
  isComposing: boolean;
  selectedTemplate: TemplateAsset;
  previewUrl: string | null;
  startCamera: () => void;
  loadSamples: () => void;
  resetCaptured: () => void;
  runCaptureSequence: (targetIndices?: number[]) => void;
  finishSession: () => void;
  onGoToFrameStep: () => void;
  slots: PhotoSlot[];
  onSwapPhotos: (fromIndex: number, toIndex: number) => void;
}) {
  const [selectedRetakeIndices, setSelectedRetakeIndices] = useState<number[]>([]);

  const toggleRetake = (index: number) => {
    setSelectedRetakeIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };
  const [templateSize, setTemplateSize] = useState({ width: 1, height: 1 });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const img = new window.Image();
      img.src = selectedTemplate.url;
      img.onload = () => {
        setTemplateSize({ width: img.naturalWidth || 1200, height: img.naturalHeight || 1800 });
      };
    }
  }, [selectedTemplate]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    const draggedIndexStr = e.dataTransfer.getData("text/plain");
    if (draggedIndexStr !== "") {
      const draggedIndex = parseInt(draggedIndexStr, 10);
      if (draggedIndex !== slotIndex) {
        onSwapPhotos(draggedIndex, slotIndex);
      }
    }
  };

  return (
    <section className="grid flex-1 items-center gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-[16px] bg-zinc-950/35 px-6 py-3 text-sm font-black uppercase tracking-[0.35em] text-white">
              Sesi <strong className="text-2xl italic">1</strong>
            </span>
            <button
              className="grid size-12 place-items-center rounded-full bg-zinc-950/30 text-white"
              onClick={loadSamples}
              type="button"
              title="Load sample photos"
            >
              <RefreshCcw className="size-6" />
            </button>
          </div>
          <div className="flex gap-2">
            {[3, 5, 10].map((dur) => (
              <button
                key={dur}
                className={`rounded-lg px-4 py-2 font-semibold text-white transition-colors ${countdownDuration === dur ? "bg-[#ff2e49] shadow-inner" : "bg-zinc-950/35 hover:bg-zinc-950/50"}`}
                onClick={() => setCountdownDuration(dur)}
                type="button"
              >
                {dur}s
              </button>
            ))}
          </div>
          <span className="rounded-2xl bg-zinc-950/35 px-8 py-3 text-4xl font-black italic text-white shadow-md">499:25</span>
        </div>

        <div className="rounded-[28px] bg-[#9edfe4] p-3 shadow-[0_18px_42px_rgba(80,130,130,.24)]">
          <div className="relative aspect-video overflow-hidden rounded-xl border-[12px] border-zinc-950 bg-zinc-900">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`absolute inset-0 size-full object-cover ${cameraState === "ready" ? "scale-x-[-1]" : "opacity-0"}`}
            />
            {cameraState !== "ready" ? (
              <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(120deg,rgba(255,255,255,.12),transparent),#111] text-center text-white">
                <div>
                  <button
                    className="mx-auto grid size-36 place-items-center rounded-full bg-white text-3xl font-black italic text-zinc-950"
                    onClick={startCamera}
                    type="button"
                  >
                    Mulai!
                  </button>
                  {cameraError ? <p className="mt-4 text-sm text-amber-200">{cameraError}</p> : null}
                </div>
              </div>
            ) : null}
            {countdown !== null ? (
              <motion.div
                initial={{ y: -20, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                className="absolute top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full bg-zinc-950/85 px-6 py-2.5 text-2xl font-black text-white shadow-xl backdrop-blur-md border border-white/10"
              >
                <span className={`size-3.5 rounded-full ${countdown === 0 ? 'bg-[#5be7b2]' : 'bg-[#ff2e49] animate-pulse'}`} />
                <span className="tabular-nums">{countdown === 0 ? "CHEESE! 📸" : `0${countdown}`}</span>
              </motion.div>
            ) : null}
            {countdown === 0 ? (
              <motion.div 
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 z-40 bg-white pointer-events-none"
              />
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-3">
              {Array.from({ length: CAPTURE_TARGET }).map((_, index) => (
                <div
                  className={`relative h-20 w-32 overflow-hidden rounded-lg border-4 transition-all ${
                    selectedRetakeIndices.includes(index)
                      ? "border-[#5be7b2] scale-105 shadow-lg z-10"
                      : captured[index]
                      ? "border-zinc-500 hover:border-zinc-400 cursor-grab active:cursor-grabbing"
                      : index === captured.length
                      ? "border-[#ff2e49] cursor-pointer"
                      : "border-zinc-700 cursor-not-allowed"
                  } bg-black`}
                  key={index}
                  onClick={() => captured[index] && toggleRetake(index)}
                  draggable={!!captured[index]}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index)}
                >
                  {captured[index] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={captured[index].dataUrl} alt={`Captured ${index + 1}`} className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-sm font-black text-white">{index + 1}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                className="h-16 rounded-[24px] bg-white px-10 text-3xl font-black shadow-[0_10px_0_rgba(39,39,42,.85)]"
                disabled={isCapturing}
                onClick={() => {
                  if (selectedRetakeIndices.length > 0) {
                    runCaptureSequence([...selectedRetakeIndices].sort((a, b) => a - b));
                    setSelectedRetakeIndices([]);
                  } else {
                    resetCaptured();
                  }
                }}
                type="button"
              >
                {selectedRetakeIndices.length > 0 ? `Retake ${selectedRetakeIndices.length}` : "Retake All"}
              </button>
              <button
                className="h-16 rounded-[24px] bg-[#5be7b2] px-10 text-3xl font-black shadow-[0_10px_0_rgba(39,39,42,.85)] disabled:opacity-60"
                disabled={isCapturing}
                onClick={() => runCaptureSequence()}
                type="button"
              >
                {isCapturing ? "..." : "Mulai"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <aside className="rounded-[28px] bg-[#f5d01f] p-6 shadow-[0_18px_42px_rgba(130,100,0,.22)]">
        <div className="rounded-[22px] bg-[#ffdf32] p-5">
          <div className="relative mx-auto aspect-[2/3] w-full max-w-[275px] bg-white p-3 shadow-inner rounded-xl">
            <div className="relative w-full h-full overflow-hidden">
              <Image src={previewUrl || selectedTemplate.url} alt="Selected frame preview" fill sizes="280px" className="object-contain" />
              <div className="absolute inset-0 pointer-events-none">
                {slots.map((slot, index) => {
                  const x_pct = (slot.x / templateSize.width) * 100;
                  const y_pct = (slot.y / templateSize.height) * 100;
                  const width_pct = (slot.width / templateSize.width) * 100;
                  const height_pct = (slot.height / templateSize.height) * 100;
                  
                  const slotsPerPhoto = Math.max(1, Math.round(slots.length / CAPTURE_TARGET));
                  const photoIndex = Math.floor(index / slotsPerPhoto);
                  const hasPhoto = !!captured[photoIndex];

                  return (
                    <div
                      key={index}
                      style={{
                        left: `${x_pct}%`,
                        top: `${y_pct}%`,
                        width: `${width_pct}%`,
                        height: `${height_pct}%`,
                      }}
                      className={`absolute border border-dashed border-white/20 hover:bg-black/20 hover:border-white/80 transition-colors pointer-events-auto flex items-center justify-center text-white ${
                        hasPhoto ? "bg-transparent cursor-grab active:cursor-grabbing" : "bg-black/10"
                      }`}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, photoIndex)}
                      draggable={hasPhoto}
                      onDragStart={(e) => handleDragStart(e, photoIndex)}
                      title={`Isi foto ke-${photoIndex + 1}: Seret foto ke sini`}
                    >
                      {!hasPhoto && (
                        <span className="bg-black/40 rounded-full size-12 flex items-center justify-center text-2xl font-black text-white/80 border-2 border-white/40 select-none shadow-xl backdrop-blur-sm">
                          {photoIndex + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Change Frame Button */}
          <button
            className="mt-5 h-16 w-full rounded-[24px] bg-white text-3xl font-black shadow-[0_8px_0_rgba(39,39,42,.85)] transition-all hover:translate-y-0.5 active:translate-y-1.5 active:shadow-none"
            onClick={onGoToFrameStep}
            disabled={isCapturing}
            type="button"
          >
            Ganti Frame
          </button>

          <button
            className="mt-5 h-16 w-full rounded-[24px] bg-[#8a94a7] text-3xl font-black shadow-[0_9px_0_rgba(39,39,42,.85)] disabled:opacity-60"
            disabled={isComposing || captured.length === 0}
            onClick={finishSession}
            type="button"
          >
            Selesaikan Sesi
          </button>
        </div>
      </aside>
    </section>
  );
}
