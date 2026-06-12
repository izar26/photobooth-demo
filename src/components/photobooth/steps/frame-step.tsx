"use client";

import { motion } from "framer-motion";
import { Check, Images } from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";

import { StepHero } from "@/components/photobooth/ui";
import type { BoothAssets, TemplateAsset } from "@/lib/photobooth/types";

import { detectPhotoSlots, loadImage } from "@/lib/photobooth/composer";
import type { PhotoSlot } from "@/lib/photobooth/types";
import { CAPTURE_TARGET } from "@/components/photobooth/config";

export function FrameStep({
  assets,
  selectedTemplate,
  slotsCount,
  onSelectTemplate,
  onNext,
}: {
  assets: BoothAssets;
  selectedTemplate: TemplateAsset;
  slotsCount: number;
  onSelectTemplate: (template: TemplateAsset) => void;
  onNext: () => void;
}) {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const categories = ["Semua", "Minimalist", "Aesthetic", "Fun", "Retro"];
  const [templateData, setTemplateData] = useState<Record<string, { slots: PhotoSlot[]; width: number; height: number }>>({});

  useEffect(() => {
    let mounted = true;
    const loadTemplates = async () => {
      for (const template of assets.templates) {
        if (!templateData[template.id]) {
          try {
            const img = await loadImage(template.url);
            const slots = await detectPhotoSlots(template.url);
            if (mounted) {
              setTemplateData((prev) => ({
                ...prev,
                [template.id]: { slots, width: img.naturalWidth, height: img.naturalHeight },
              }));
            }
          } catch {
            console.error("Failed to detect slots for", template.id);
          }
        }
      }
    };
    
    loadTemplates();
    return () => {
      mounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets.templates]);
  
  const filteredTemplates = activeCategory === "Semua"
    ? assets.templates
    : assets.templates.filter((_, i) => (i % (categories.length - 1)) === (categories.indexOf(activeCategory) - 1));

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col pb-36">
      <StepHero eyebrow={`${assets.templates.length} templates available`} title="Pilih Frame" />

      <div className="mt-7 rounded-[34px] bg-[#9edfe4] p-5 shadow-[0_20px_48px_rgba(70,120,110,.24)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-zinc-950">
              <Images className="size-6" />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.42em] text-white">Browse Frame</p>
              <h2 className="text-2xl font-black text-zinc-950">Scroll halaman untuk lihat semua frame</h2>
            </div>
          </div>
          <span className="rounded-full bg-white px-5 py-3 text-sm font-black shadow-[0_5px_0_rgba(39,39,42,.16)]">
            {assets.templates.length} opsi
          </span>
        </div>

        <div className="relative mt-5">
          <div className="mb-6 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-black transition-all ${
                  activeCategory === cat 
                  ? "bg-zinc-900 text-white shadow-md" 
                  : "bg-white text-zinc-600 shadow-sm hover:bg-zinc-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredTemplates.map((template, index) => {
              const selected = template.id === selectedTemplate.id;
              const data = templateData[template.id];
              const slots = data?.slots || [];
              const slotsPerPhoto = Math.max(1, Math.round(slots.length / CAPTURE_TARGET));

              return (
                <button
                  className={`group relative aspect-[2/3] overflow-hidden rounded-[24px] bg-white p-3 shadow-[0_12px_0_rgba(39,39,42,.16)] transition hover:-translate-y-1 ${
                    selected ? "ring-4 ring-[#ff2e49]" : "ring-2 ring-white/80"
                  }`}
                  key={template.id}
                  onClick={() => onSelectTemplate(template)}
                  type="button"
                >
                  <div className="relative h-full overflow-hidden rounded-[17px] bg-zinc-100">
                    <Image src={template.url} alt={template.name} fill sizes="260px" className="object-cover transition group-hover:scale-[1.03]" />
                    {data && slots.map((slot, slotIndex) => {
                      const photoIndex = Math.floor(slotIndex / slotsPerPhoto);
                      const x_pct = (slot.x / data.width) * 100;
                      const y_pct = (slot.y / data.height) * 100;
                      const width_pct = (slot.width / data.width) * 100;
                      const height_pct = (slot.height / data.height) * 100;
                      return (
                        <div
                          key={slotIndex}
                          style={{
                            left: `${x_pct}%`,
                            top: `${y_pct}%`,
                            width: `${width_pct}%`,
                            height: `${height_pct}%`,
                          }}
                          className="absolute flex items-center justify-center pointer-events-none"
                        >
                          <span className="bg-black/30 rounded-full size-8 flex items-center justify-center text-sm font-black text-white/90 border-2 border-white/40 shadow-sm backdrop-blur-sm">
                            {photoIndex + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <span className="absolute bottom-5 left-5 rounded-full bg-zinc-950 px-3 py-1.5 text-xs font-black text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {selected ? (
                    <span className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-[#5be7b2] text-zinc-950">
                      <Check className="size-6" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

            <motion.aside
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="fixed bottom-6 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 items-center justify-between gap-4 rounded-[32px] bg-white/90 p-3 pr-4 shadow-[0_20px_40px_rgba(0,0,0,.15)] backdrop-blur-xl ring-1 ring-zinc-200/50"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-[84px] w-[56px] overflow-hidden rounded-[20px] bg-zinc-100 shadow-inner">
                  <Image src={selectedTemplate.url} alt={selectedTemplate.name} fill sizes="60px" className="object-cover" priority />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400">Frame Dipilih</p>
                  <h2 className="text-xl font-black text-zinc-900 leading-tight">{selectedTemplate.name}</h2>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="rounded-lg bg-[#9edfe4]/30 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#358a91]">
                      {slotsCount} Slot
                    </span>
                  </div>
                </div>
              </div>
              <button
                className="h-14 rounded-[22px] bg-[#f5d01f] px-8 text-xl font-black text-zinc-950 shadow-[0_6px_0_rgba(180,150,0,.8)] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
                onClick={onNext}
                type="button"
              >
                Mulai Foto
              </button>
            </motion.aside>
        </div>
      </div>
    </section>
  );
}
