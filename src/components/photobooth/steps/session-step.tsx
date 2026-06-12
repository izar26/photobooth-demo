"use client";

import { Plus } from "lucide-react";

import type { BoothPackage } from "@/components/photobooth/config";
import { Counter, Receipt } from "@/components/photobooth/ui";

export function SessionStep({
  selectedPackage,
  sessionCount,
  keychains,
  extraPrints,
  total,
  setSessionCount,
  setKeychains,
  setExtraPrints,
  onNext,
}: {
  selectedPackage: BoothPackage;
  sessionCount: number;
  keychains: number;
  extraPrints: number;
  total: number;
  setSessionCount: React.Dispatch<React.SetStateAction<number>>;
  setKeychains: React.Dispatch<React.SetStateAction<number>>;
  setExtraPrints: React.Dispatch<React.SetStateAction<number>>;
  onNext: () => void;
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-9 py-8 lg:grid-cols-[minmax(0,1fr)_470px]">
      <div className="space-y-8">
        <div className="rounded-[30px] bg-[#9edfe4] p-9 shadow-[0_18px_38px_rgba(70,110,100,.22)]">
          <p className="text-sm font-black uppercase tracking-[0.45em] text-white">Extra Add-ons</p>
          <div className="mt-8 grid gap-4">
            <div className="flex items-center justify-between rounded-2xl bg-white px-6 py-5 text-2xl shadow-inner">
              <span>Gantungan Kunci</span>
              <Counter
                onDecrement={() => setKeychains((value) => Math.max(0, value - 1))}
                onIncrement={() => setKeychains((value) => value + 1)}
                value={keychains}
              />
            </div>
          </div>
        </div>

        <div className="rounded-[30px] bg-[#f5d01f] p-9 shadow-[0_18px_38px_rgba(140,110,0,.22)]">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-black uppercase tracking-[0.45em] text-white">Photo Sessions</p>
            <button
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-xs font-black shadow-[0_7px_0_rgba(39,39,42,.18)]"
              onClick={() => setSessionCount((value) => value + 1)}
              type="button"
            >
              <Plus className="size-4" />
              Tambah Sesi
            </button>
          </div>
          <div className="mt-8 rounded-3xl bg-white px-7 py-6">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-[0.35em]">Sesi {sessionCount}</span>
              <button className="text-2xl font-light text-red-500" onClick={() => setSessionCount(1)} type="button">
                x
              </button>
            </div>
            <div className="flex items-center justify-between text-lg">
              <span>Cetak Tambahan</span>
              <Counter
                onDecrement={() => setExtraPrints((value) => Math.max(0, value - 1))}
                onIncrement={() => setExtraPrints((value) => value + 1)}
                value={extraPrints}
              />
            </div>
          </div>
        </div>

        <button
          className="h-20 min-w-72 rounded-[26px] bg-white text-4xl font-black shadow-[0_12px_0_rgba(39,39,42,.85)] transition hover:-translate-y-1"
          onClick={onNext}
          type="button"
        >
          Lanjut
        </button>
      </div>
      <Receipt
        extraPrints={extraPrints}
        keychains={keychains}
        selectedPackage={selectedPackage}
        sessionCount={sessionCount}
        total={total}
      />
    </section>
  );
}
