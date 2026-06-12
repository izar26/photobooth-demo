"use client";

import { money, PACKAGES, type BoothPackage } from "@/components/photobooth/config";
import { StepHero } from "@/components/photobooth/ui";

export function PackageStep({
  selectedPackage,
  onSelect,
}: {
  selectedPackage: BoothPackage;
  onSelect: (item: BoothPackage) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <StepHero eyebrow="Experience the best quality" title="Pilih Paket" />

      <section className="mx-auto mt-12 grid w-full max-w-5xl gap-8 md:grid-cols-3 px-4">
        {PACKAGES.map((item) => (
          <button
            className={`group relative flex flex-col justify-between min-h-[500px] rounded-[40px] ${item.accent} p-10 pb-12 text-left text-white shadow-[0_24px_50px_rgba(0,0,0,0.12)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(0,0,0,0.2)] ${
              selectedPackage.id === item.id ? "ring-4 ring-white" : ""
            }`}
            key={item.id}
            onClick={() => onSelect(item)}
            type="button"
          >
            {/* PKG Tag */}
            <span className="absolute right-0 top-0 rounded-bl-[28px] rounded-tr-[38px] bg-white/20 px-8 py-3.5 text-lg font-black italic tracking-widest text-white/80">
              PKG
            </span>

            {/* Features list */}
            <div className="flex flex-col gap-5 mt-14 mb-16 pl-2">
              {item.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-4 text-xs font-black uppercase tracking-[0.12em] text-white/95">
                  <span className="h-0.5 w-6 bg-white/80 shrink-0" />
                  <span className="leading-snug">{feature}</span>
                </div>
              ))}
            </div>

            {/* Title & Price Footer */}
            <div className="w-full mt-auto">
              <h2 className="text-3xl font-black italic leading-[1.15] text-white tracking-wide">
                {item.name.replace(" Photobooth", "")}
                <span className="block mt-1">Photobooth</span>
              </h2>
              <div className="mt-6 flex items-center gap-4">
                <span className="text-sm font-black uppercase tracking-[0.15em] text-white whitespace-nowrap">
                  {money(item.price).toUpperCase()}
                </span>
                <div className="flex-1 h-0.5 bg-white/70" />
              </div>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}
