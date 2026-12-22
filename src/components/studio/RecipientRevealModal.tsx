import React, { useMemo } from "react";
import { ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { BouquetConfiguration, RegisteredFlorist } from "../../types/bloomtn";
import {
  BOUQUET_SHAPES,
  calculateBouquetBreakdown,
  STUDIO_MOODS,
} from "../../data/catalog";
import { BouquetCanvas3D } from "./BouquetCanvas3D";

interface RecipientRevealModalProps {
  isOpen: boolean;
  config: BouquetConfiguration;
  approvedFlorists: RegisteredFlorist[];
  onClose: () => void;
  onEditInStudio: () => void;
  onOrderBouquet: (config: BouquetConfiguration, unitPrice: number, summary: string) => void;
}

export const RecipientRevealModal: React.FC<RecipientRevealModalProps> = ({
  isOpen,
  config,
  approvedFlorists,
  onClose,
  onEditInStudio,
  onOrderBouquet,
}) => {
  const florist = useMemo(
    () =>
      approvedFlorists.find((f) => f.id === config.floristId) ??
      approvedFlorists[0] ??
      null,
    [approvedFlorists, config.floristId]
  );

  const breakdown = useMemo(
    () => calculateBouquetBreakdown(config, florist),
    [config, florist]
  );

  const activeShape = useMemo(
    () =>
      BOUQUET_SHAPES.find((s) => s.id === config.shape) ?? BOUQUET_SHAPES[0],
    [config.shape]
  );

  const activeMood = useMemo(
    () => STUDIO_MOODS.find((m) => m.id === config.mood) ?? STUDIO_MOODS[0],
    [config.mood]
  );

  if (!isOpen) return null;

  const isEvening = config.mood === "evening";

  const handleOrder = () => {
    const stemSummary = breakdown.flowerLines
      .map((l) => `${l.quantity} ${l.name}`)
      .join(" · ");
    onOrderBouquet(
      config,
      breakdown.total,
      `${stemSummary} · ${activeShape.name} · ${breakdown.wrapping.name} · ${breakdown.ribbon.name}`
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Digital Bouquet Keepsake Reveal"
    >
      <div className="relative w-full max-w-5xl bg-[#F7F3EB] rounded-2xl overflow-hidden shadow-2xl border border-[#DCD2C6] grid grid-cols-1 lg:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bouquet reveal"
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-lg bg-white/95 border border-[#DCD2C6] text-[#261B1E] hover:bg-[#F5E8E8] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Interactive 3D Reveal Stage */}
        <div className="lg:col-span-7 h-[360px] sm:h-[440px] lg:h-[580px] border-b lg:border-b-0 lg:border-r border-[#DCD2C6]">
          <BouquetCanvas3D config={config} />
        </div>

        {/* Keepsake Card & Fulfillment Actions */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#697B68] font-medium">
                Digital Bouquet Keepsake · {activeMood.name}
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#261B1E] mt-1">
                {config.name}
              </h2>
              <p className="text-xs text-[#5E4D52] mt-1">
                {activeShape.name} · {breakdown.totalStems} fresh stems · {breakdown.wrapping.name}
              </p>
            </div>

            {/* Personal To / From Card */}
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                isEvening
                  ? "border-[#5B454D] text-[#F7F3EB]"
                  : "border-[#E0D6C9] text-[#261B1E]"
              }`}
              style={{ backgroundColor: activeMood.bgHex }}
            >
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] opacity-75">
                <span>{config.decorations.cardOccasion}</span>
                <span>BloomTN Atelier</span>
              </div>
              <p className="font-editorial text-xl">
                Dear {config.decorations.recipientName?.trim() || "Friend"},
              </p>
              <p className="text-sm leading-relaxed opacity-90 italic">
                &ldquo;
                {config.decorations.personalizedMessage.trim() ||
                  "To moments that bloom effortlessly in every season."}
                &rdquo;
              </p>
              <p className="text-xs font-medium pt-1 text-right">
                With warmth, {config.decorations.senderName?.trim() || "Someone Special"}
              </p>
            </div>

            {/* Stem Summary */}
            <div className="space-y-1.5 border-t border-[#EFE8DE] pt-4">
              <p className="text-xs font-medium text-[#5E4D52]">
                Flowers in this arrangement
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {breakdown.flowerLines.map((line) => (
                  <span
                    key={line.flowerId}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#E5DDD2] text-xs text-[#261B1E]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm border border-black/15"
                      style={{ backgroundColor: line.colorHex }}
                    />
                    {line.quantity} {line.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#EFE8DE] pt-4">
            <button
              type="button"
              onClick={handleOrder}
              disabled={breakdown.totalStems === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl bg-[#713D4C] text-white hover:bg-[#5B2F3C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Order Fresh Delivery in Coimbatore (₹{breakdown.total})
            </button>
            <button
              type="button"
              onClick={onEditInStudio}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium rounded-xl border border-[#DCD2C6] text-[#261B1E] bg-white hover:bg-[#F5E8E8] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#713D4C]" />
              Customize This Bouquet in 3D Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
