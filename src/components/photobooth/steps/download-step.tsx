"use client";

import { Wand2 } from "lucide-react";
import { useEffect, useState } from "react";

import { money, type BoothPackage } from "@/components/photobooth/config";
import { StepHero } from "@/components/photobooth/ui";
import type { CapturedPhoto, StaticAsset } from "@/lib/photobooth/types";

export function DownloadStep({
  resultUrl,
  selectedPackage,
  total,
  sampleGif,
  captured,
  onChooseFrameAgain,
}: {
  resultUrl: string | null;
  selectedPackage: BoothPackage;
  total: number;
  sampleGif?: StaticAsset | null;
  captured?: CapturedPhoto[];
  onChooseFrameAgain: () => void;
}) {
  const [gifIndex, setGifIndex] = useState(0);

  useEffect(() => {
    if (!captured || captured.length === 0) return;
    const interval = setInterval(() => {
      setGifIndex((prev) => (prev + 1) % captured.length);
    }, 400); // 400ms per frame
    return () => clearInterval(interval);
  }, [captured]);
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-stretch gap-10 py-8 lg:flex-row">
      {/* LEFT COLUMN: The Masterpiece */}
      <aside className="relative flex flex-1 flex-col items-center justify-center rounded-[40px] bg-[#9edfe4] p-8 pt-16 shadow-[0_20px_60px_rgba(70,120,120,.25)]">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full bg-white px-10 py-4 shadow-xl whitespace-nowrap">
          <p className="text-xl font-black uppercase tracking-[0.2em] text-[#9edfe4] whitespace-nowrap">✨ Hasil Karyamu ✨</p>
        </div>
        <div className="flex w-full max-w-md items-center justify-center rounded-[24px] bg-white p-5 shadow-2xl">
          {resultUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={resultUrl} alt="Composed result" className="h-auto w-full object-contain drop-shadow-sm" />
          ) : (
            <div className="py-32 text-center text-zinc-400">
              <Wand2 className="mx-auto size-20 opacity-50" />
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT COLUMN: Actions & Goodies */}
      <div className="flex w-full flex-col gap-6 lg:w-[500px]">
        <StepHero eyebrow="Langkah Terakhir" title="Ambil Softfile!" />

        {/* QR Section */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[32px] bg-gradient-to-b from-[#5be7b2] to-[#3ac292] p-8 shadow-xl">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 size-32 rounded-full bg-black/5 blur-xl" />
          
          <h3 className="relative z-10 mb-6 text-center text-3xl font-black text-white drop-shadow-md">
            SCAN QR CODE
            <span className="mt-2 block text-lg font-bold opacity-90">Untuk Download ke HP</span>
          </h3>
          
          <div className="relative z-10 rounded-[32px] bg-white p-6 shadow-2xl transition-transform hover:scale-105">
            <div className="rounded-2xl border-4 border-dashed border-zinc-200 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=https://example.com/download/photobox`} 
                alt="QR Code" 
                className="size-56 rounded-xl object-contain mix-blend-multiply" 
              />
            </div>
          </div>
        </div>

        {/* Info & GIF Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col justify-center rounded-[28px] bg-[#f5d01f] p-6 shadow-lg">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-white/90">Paket</p>
            <p className="mt-1 text-2xl font-black italic text-zinc-900">{selectedPackage.name}</p>
            <div className="mt-4 h-px w-full bg-white/30" />
            <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-white/90">Total</p>
            <p className="mt-1 text-3xl font-black text-zinc-900 whitespace-nowrap">{money(total)}</p>
          </div>
          
          <div className="flex flex-col rounded-[28px] bg-zinc-950 p-4 shadow-lg min-h-[200px]">
             <p className="mb-3 text-center text-xs font-black uppercase tracking-[0.2em] text-zinc-400">GIF Preview</p>
             <div className="relative flex-1 overflow-hidden rounded-2xl bg-zinc-900">
               {captured && captured.length > 0 ? (
                 // eslint-disable-next-line @next/next/no-img-element
                 <img src={captured[gifIndex].dataUrl} alt="GIF" className="absolute inset-0 size-full object-cover" />
               ) : sampleGif ? (
                 // eslint-disable-next-line @next/next/no-img-element
                 <img src={sampleGif.url} alt="Sample GIF" className="absolute inset-0 size-full object-cover" />
               ) : null}
             </div>
          </div>
        </div>

        {/* Finish Button */}
        <button
          className="mt-2 flex h-24 items-center justify-center rounded-[32px] bg-[#ffec3d] text-4xl font-black text-zinc-900 shadow-[0_12px_0_rgba(200,180,30,1)] transition-transform hover:translate-y-1 hover:shadow-[0_8px_0_rgba(200,180,30,1)] active:translate-y-3 active:shadow-none"
          onClick={onChooseFrameAgain}
          type="button"
        >
          SELESAI
        </button>
      </div>
    </section>
  );
}
