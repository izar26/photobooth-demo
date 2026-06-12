"use client";

import { ArrowLeft, Check, Minus, Plus } from "lucide-react";
import Image from "next/image";

import { ADD_ONS, money, STEPS, type BoothPackage, type FlowStep } from "@/components/photobooth/config";
import type { BoothAssets, TemplateAsset } from "@/lib/photobooth/types";

export function KioskShell({
  assets,
  step,
  canBack,
  onBack,
  wallpaper,
  children,
}: {
  assets: BoothAssets;
  step: FlowStep;
  canBack: boolean;
  onBack: () => void;
  wallpaper?: string;
  children: React.ReactNode;
}) {
  const activeIndex = STEPS.findIndex((item) => item.id === step);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7d521] text-zinc-950">
      {wallpaper ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${wallpaper})` }}
        />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(115deg,#ffd51f_0%,#f4dc33_42%,#bfe9c6_100%)]" />
      )}
      <div className="absolute inset-0 bg-[#ffd91f]/20" />
      <div className="absolute inset-0 opacity-[0.08] mix-blend-multiply [background-image:radial-gradient(circle_at_1px_1px,#111_1px,transparent_0)] [background-size:18px_18px]" />
      <div className="relative z-10 flex min-h-screen flex-col p-4 md:p-7">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button
            className="inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 text-lg font-bold shadow-[0_10px_0_rgba(39,39,42,.2)] transition hover:-translate-y-0.5 disabled:opacity-45"
            disabled={!canBack}
            onClick={onBack}
            type="button"
          >
            <ArrowLeft className="size-5" />
            Kembali
          </button>
          <div className="flex items-center gap-2 rounded-full bg-white/55 px-3 py-2 shadow-inner backdrop-blur">
            {STEPS.map((item, index) => (
              <div
                className={`h-3 rounded-full transition-all ${
                  index <= activeIndex ? "w-12 bg-zinc-950" : "w-5 bg-white"
                }`}
                key={item.id}
                title={item.label}
              />
            ))}
          </div>
          <div className="flex items-center gap-3 rounded-full bg-white/75 px-4 py-2 shadow-md">
            {assets.logo ? <Image src={assets.logo.url} alt="reFrame logo" width={110} height={42} className="h-8 w-auto" /> : null}
            <span className="text-sm font-black uppercase tracking-[0.25em] text-zinc-700">booth demo</span>
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}

export function StepHero({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <section className="mx-auto mt-10 w-full max-w-6xl rounded-[32px] border-2 border-[#edcc19] bg-[#9edfe4] px-8 py-7 text-center shadow-[0_18px_55px_rgba(90,100,60,.22)]">
      <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_0_rgba(0,0,0,.08)] md:text-7xl">
        {title}
      </h1>
      <div className="mx-auto mt-5 w-fit rounded-full bg-[#b9d9a9] px-8 py-2 text-xs font-black uppercase tracking-[0.55em] text-white">
        {eyebrow}
      </div>
    </section>
  );
}

export function Counter({
  value,
  onDecrement,
  onIncrement,
}: {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button className="grid size-9 place-items-center rounded-full bg-zinc-100 text-zinc-700" onClick={onDecrement} type="button">
        <Minus className="size-5" />
      </button>
      <span className="min-w-7 text-center text-xl font-semibold">{value}</span>
      <button
        className="grid size-10 place-items-center rounded-full border-2 border-zinc-950 bg-zinc-100 text-zinc-950"
        onClick={onIncrement}
        type="button"
      >
        <Plus className="size-6" />
      </button>
    </div>
  );
}

export function Receipt({
  selectedPackage,
  keychains,
  extraPrints,
  sessionCount,
  total,
}: {
  selectedPackage: BoothPackage;
  keychains: number;
  extraPrints: number;
  sessionCount: number;
  total: number;
}) {
  const lines = [
    { label: `Sesi foto x ${sessionCount}`, value: selectedPackage.price * sessionCount },
    ...(keychains > 0 ? [{ label: `Gantungan Kunci x ${keychains}`, value: ADD_ONS[0].price * keychains }] : []),
    ...(extraPrints > 0 ? [{ label: `Cetak Tambahan x ${extraPrints}`, value: ADD_ONS[1].price * extraPrints }] : []),
  ];

  return (
    <aside className="rounded-[34px] bg-[#f4ed5b] p-9 shadow-[0_24px_50px_rgba(110,105,0,.22)]">
      <div className="rounded-[28px] bg-white px-9 py-10 shadow-[0_18px_30px_rgba(0,0,0,.12)]">
        <h2 className="text-center text-3xl font-black italic">LINKBEE BOOTH 1</h2>
        <p className="mt-1 text-center text-[11px] font-semibold uppercase tracking-[0.5em] text-zinc-500">Official Receipt</p>
        <div className="my-8 border-t border-dashed border-zinc-500" />
        <div className="grid gap-3 text-sm text-zinc-600">
          <div className="flex justify-between"><span>TANGGAL</span><span>12/6/2026</span></div>
          <div className="flex justify-between"><span>LOKASI</span><span>LINKBEE BOOTH 1</span></div>
        </div>
        <div className="my-6 border-t border-dashed border-zinc-500" />
        <div className="grid gap-4 text-base">
          {lines.map((line) => (
            <div className="flex items-center justify-between gap-5" key={line.label}>
              <span className="italic">{line.label}</span>
              <strong>{money(line.value)}</strong>
            </div>
          ))}
        </div>
        <div className="mt-10 flex items-center justify-between gap-4">
          <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 whitespace-nowrap">Total Tagihan</span>
          <strong className="text-3xl font-black text-zinc-900 whitespace-nowrap">{money(total)}</strong>
        </div>
        <div className="mx-auto mt-10 w-36 border-t border-dashed border-zinc-300" />
        <p className="mt-6 text-center text-sm italic text-zinc-500">
          Terimakasih telah memakai layanan <strong className="text-zinc-950">photobooth</strong> kami!
        </p>
      </div>
    </aside>
  );
}

export function TemplateTile({
  template,
  selected,
  onSelect,
}: {
  template: TemplateAsset;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`relative aspect-[2/3] overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_13px_0_rgba(40,40,40,.12)] transition hover:-translate-y-1 ${
        selected ? "ring-4 ring-[#ff2e49]" : "ring-2 ring-white/70"
      }`}
      onClick={onSelect}
      type="button"
    >
      <div className="relative h-full overflow-hidden rounded-[16px] bg-zinc-100">
        <Image src={template.url} alt={template.name} fill sizes="180px" className="object-cover" />
      </div>
      <span className="absolute bottom-4 left-4 rounded-full bg-zinc-950 px-3 py-1 text-xs font-black text-white">
        {template.name}
      </span>
      {selected ? (
        <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#5be7b2] text-zinc-950">
          <Check className="size-5" />
        </span>
      ) : null}
    </button>
  );
}
