import React, { useMemo, useState } from "react";
import {
  Check,
  Eye,
  Heart,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShoppingBag,
  Shuffle,
  Wand2,
} from "lucide-react";
import {
  BouquetConfiguration,
  BouquetShapeId,
  FlowerId,
  RegisteredFlorist,
  RibbonId,
  StudioMoodId,
  WrappingId,
} from "../../types/bloomtn";
import {
  BOUQUET_SHAPES,
  calculateBouquetBreakdown,
  DECORATION_PRICES,
  FLOWERS_CATALOG,
  INITIAL_BOUQUET_CONFIG,
  OCCASIONS,
  RIBBON_OPTIONS,
  STUDIO_MOODS,
  WRAPPING_OPTIONS,
} from "../../data/catalog";
import { encodeBouquetShareUrl } from "../../utils/bouquetShare";
import { BouquetCanvas3D } from "./BouquetCanvas3D";

interface BouquetStudioProps {
  config: BouquetConfiguration;
  onChangeConfig: React.Dispatch<React.SetStateAction<BouquetConfiguration>>;
  approvedFlorists: RegisteredFlorist[];
  onAddToCart: (config: BouquetConfiguration, unitPrice: number, summary: string) => void;
  onOpenCardLayerStudio: () => void;
  onToggleSaveCustom: (config: BouquetConfiguration) => void;
  isCustomSaved: boolean;
  onOpenReveal?: () => void;
}

type StudioStepTab = "flowers" | "arrangement" | "wrapping" | "card";

export const BouquetStudio: React.FC<BouquetStudioProps> = ({
  config,
  onChangeConfig,
  approvedFlorists,
  onAddToCart,
  onOpenCardLayerStudio,
  onToggleSaveCustom,
  isCustomSaved,
  onOpenReveal,
}) => {
  const [activeTab, setActiveTab] = useState<StudioStepTab>("flowers");
  const [conciergeMood, setConciergeMood] = useState("");
  const [conciergeLoading, setConciergeLoading] = useState(false);
  const [conciergeError, setConciergeError] = useState<string | null>(null);
  const [conciergeNote, setConciergeNote] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const selectedFlorist = useMemo(
    () =>
      approvedFlorists.find((f) => f.id === config.floristId) ??
      approvedFlorists[0] ??
      null,
    [approvedFlorists, config.floristId]
  );

  const breakdown = useMemo(
    () => calculateBouquetBreakdown(config, selectedFlorist),
    [config, selectedFlorist]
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

  const updateFlowerQuantity = (flowerId: FlowerId, delta: number) => {
    onChangeConfig((prev) => {
      const existing = prev.flowers.find((f) => f.flowerId === flowerId);
      const def = FLOWERS_CATALOG.find((d) => d.id === flowerId)!;
      if (!existing) {
        if (delta <= 0) return prev;
        return {
          ...prev,
          flowers: [
            ...prev.flowers,
            { flowerId, colorId: def.defaultColorId, quantity: delta },
          ],
        };
      }
      const nextQty = Math.max(0, Math.min(24, existing.quantity + delta));
      return {
        ...prev,
        flowers: prev.flowers.map((f) =>
          f.flowerId === flowerId ? { ...f, quantity: nextQty } : f
        ),
      };
    });
  };

  const updateFlowerColor = (flowerId: FlowerId, colorId: string) => {
    onChangeConfig((prev) => {
      const existing = prev.flowers.find((f) => f.flowerId === flowerId);
      if (!existing) {
        return {
          ...prev,
          flowers: [...prev.flowers, { flowerId, colorId, quantity: 1 }],
        };
      }
      return {
        ...prev,
        flowers: prev.flowers.map((f) =>
          f.flowerId === flowerId ? { ...f, colorId } : f
        ),
      };
    });
  };

  const handleShapeChange = (shape: BouquetShapeId) => {
    onChangeConfig((prev) => ({ ...prev, shape }));
  };

  const handleMoodChange = (mood: StudioMoodId) => {
    onChangeConfig((prev) => ({ ...prev, mood }));
  };

  const handleShuffleArrangement = () => {
    onChangeConfig((prev) => ({
      ...prev,
      arrangementSeed: ((prev.arrangementSeed ?? 1) % 999) + 1,
    }));
  };

  const handleWrappingChange = (wrappingId: WrappingId) => {
    onChangeConfig((prev) => ({ ...prev, wrappingId }));
  };

  const handleRibbonChange = (ribbonId: RibbonId) => {
    onChangeConfig((prev) => ({ ...prev, ribbonId }));
  };

  const handleFloristChange = (floristId: string) => {
    const florist = approvedFlorists.find((f) => f.id === floristId);
    onChangeConfig((prev) => ({
      ...prev,
      floristId,
      floristName: florist?.shopName ?? prev.floristName,
    }));
  };

  const handleResetReference = () => {
    onChangeConfig({
      ...INITIAL_BOUQUET_CONFIG,
      floristId: selectedFlorist?.id ?? INITIAL_BOUQUET_CONFIG.floristId,
      floristName: selectedFlorist?.shopName ?? INITIAL_BOUQUET_CONFIG.floristName,
    });
    setConciergeNote(null);
    setConciergeError(null);
  };

  const handleCopyShareLink = async () => {
    const shareUrl = encodeBouquetShareUrl(config);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement("input");
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      window.history.replaceState(null, "", shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      window.history.replaceState(null, "", shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    }
  };

  const handleRequestConcierge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergeMood.trim()) return;
    setConciergeLoading(true);
    setConciergeError(null);
    setConciergeNote(null);

    try {
      const res = await fetch("/api/bouquet/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion: config.decorations.cardOccasion,
          mood: conciergeMood.trim(),
          budgetInr: 1000,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch floral recipe.");
      }

      if (Array.isArray(data.stems) && data.stems.length > 0) {
        const mappedFlowers = data.stems
          .filter((s: { flowerId?: string; quantity?: number }) =>
            FLOWERS_CATALOG.some((f) => f.id === s.flowerId)
          )
          .map((s: { flowerId: FlowerId; quantity: number }) => {
            const def = FLOWERS_CATALOG.find((f) => f.id === s.flowerId)!;
            return {
              flowerId: def.id,
              colorId: def.defaultColorId,
              quantity: Math.max(1, Math.min(15, Number(s.quantity) || 2)),
            };
          });

        if (mappedFlowers.length > 0) {
          onChangeConfig((prev) => ({
            ...prev,
            name: data.title || prev.name,
            flowers: mappedFlowers,
            wrappingId: WRAPPING_OPTIONS.some((w) => w.id === data.wrappingId)
              ? data.wrappingId
              : prev.wrappingId,
            ribbonId: RIBBON_OPTIONS.some((r) => r.id === data.ribbonId)
              ? data.ribbonId
              : prev.ribbonId,
            decorations: {
              ...prev.decorations,
              personalizedMessage:
                data.cardMessage || prev.decorations.personalizedMessage,
            },
          }));
          setConciergeNote(data.floralNote || "Recipe applied to 3D Studio.");
        }
      }
    } catch (err: unknown) {
      setConciergeError(
        err instanceof Error ? err.message : "Could not generate recommendation."
      );
    } finally {
      setConciergeLoading(false);
    }
  };

  const handleAdd = () => {
    if (breakdown.totalStems === 0) return;
    const stemSummary = breakdown.flowerLines
      .map((l) => `${l.quantity} ${l.name}`)
      .join(" · ");
    onAddToCart(
      config,
      breakdown.total,
      `${stemSummary} · ${activeShape.name} · ${breakdown.wrapping.name} · ${breakdown.ribbon.name}`
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const isEveningMood = config.mood === "evening";

  return (
    <section
      id="bouquet-studio"
      className="bg-[#F7F3EB] border-y border-[#E5DDD2]"
      aria-label="Luxury 3D Bouquet Studio"
    >
      {/* Studio Sub-Header */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 border-b border-[#E5DDD2] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#697B68] font-medium">
            Atelier 3D Customization Studio
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#261B1E] mt-1">
            Compose Your Signature Bouquet
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="studio-florist-select"
              className="text-xs text-[#5E4D52] whitespace-nowrap"
            >
              Inventory Rates:
            </label>
            <select
              id="studio-florist-select"
              value={config.floristId}
              onChange={(e) => handleFloristChange(e.target.value)}
              className="bg-white border border-[#DCD2C6] rounded-lg px-3 py-2 text-xs font-medium text-[#261B1E] focus:outline-none focus:ring-2 focus:ring-[#713D4C]"
            >
              {approvedFlorists.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.shopName} ({f.area})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleShuffleArrangement}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DCD2C6] bg-white text-[#713D4C] hover:bg-[#F5E8E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle Stems
          </button>

          <button
            type="button"
            onClick={handleResetReference}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DCD2C6] bg-white text-[#261B1E] hover:bg-[#F5E8E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Signature Preset
          </button>
        </div>
      </div>

      {/* 3-Column Studio Workspace */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[700px]">
        {/* CENTER 3D VIEWPORT */}
        <div className="order-1 lg:order-2 lg:col-span-5 xl:col-span-6 h-[430px] sm:h-[520px] lg:h-[760px] border-b lg:border-b-0 lg:border-x border-[#E5DDD2] bg-[#F7F3EB]">
          <BouquetCanvas3D config={config} />
        </div>

        {/* LEFT PANEL: Guided 4-Step Bouquet Builder */}
        <div className="order-2 lg:order-1 lg:col-span-4 xl:col-span-3 bg-white flex flex-col border-b lg:border-b-0 border-[#E5DDD2]">
          {/* 4-Step Guided Tabs */}
          <div className="grid grid-cols-4 border-b border-[#E5DDD2] bg-[#FAF7F2] p-1.5 gap-1">
            {(
              [
                { id: "flowers", label: "1. Blooms" },
                { id: "arrangement", label: "2. Shape" },
                { id: "wrapping", label: "3. Wrap" },
                { id: "card", label: "4. Card" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-1.5 text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#713D4C] text-white"
                    : "text-[#5E4D52] hover:text-[#261B1E]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto lg:max-h-[700px] space-y-4">
            {activeTab === "flowers" && (
              <>
                <div className="pb-3 border-b border-[#EFE8DE]">
                  <form onSubmit={handleRequestConcierge} className="space-y-2">
                    <label
                      htmlFor="concierge-mood"
                      className="block text-xs font-medium text-[#261B1E]"
                    >
                      Need inspiration? Describe a mood for your bouquet
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="concierge-mood"
                        type="text"
                        value={conciergeMood}
                        onChange={(e) => setConciergeMood(e.target.value)}
                        placeholder="e.g., romantic pink lilies & blush roses"
                        className="flex-1 min-w-0 bg-[#F7F3EB] border border-[#E5DDD2] rounded-lg px-3 py-2 text-xs text-[#261B1E] focus:outline-none focus:ring-2 focus:ring-[#713D4C]"
                      />
                      <button
                        type="submit"
                        disabled={conciergeLoading}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#697B68] text-white rounded-lg hover:bg-[#576856] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        {conciergeLoading ? "Crafting..." : "Suggest"}
                      </button>
                    </div>
                  </form>
                  {conciergeNote && (
                    <p className="mt-2 text-xs text-[#697B68]">{conciergeNote}</p>
                  )}
                  {conciergeError && (
                    <p className="mt-2 text-xs text-[#713D4C]">{conciergeError}</p>
                  )}
                </div>

                {/* Selected Stems Basket Strip */}
                {breakdown.flowerLines.length > 0 && (
                  <div className="bg-[#FAF7F2] border border-[#E5DDD2] rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#5E4D52]">
                      <span>Selected Stems ({breakdown.totalStems})</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("arrangement")}
                        className="text-[#713D4C] hover:underline cursor-pointer"
                      >
                        Next: Shape &amp; Mood
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {breakdown.flowerLines.map((line) => (
                        <div
                          key={line.flowerId}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#E5DDD2] text-[11px] text-[#261B1E]"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-sm border border-black/10 shrink-0"
                            style={{ backgroundColor: line.colorHex }}
                          />
                          <span className="font-medium">
                            {line.name} ×{line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateFlowerQuantity(line.flowerId, -1)}
                            aria-label={`Remove one ${line.name}`}
                            className="text-[#5E4D52] hover:text-[#713D4C] pl-0.5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {FLOWERS_CATALOG.map((flower) => {
                    const current = config.flowers.find(
                      (f) => f.flowerId === flower.id
                    );
                    const qty = current?.quantity ?? 0;
                    const activeColorId = current?.colorId ?? flower.defaultColorId;
                    const unitPrice =
                      selectedFlorist?.flowerPrices[flower.id] ?? flower.defaultPrice;

                    return (
                      <div
                        key={flower.id}
                        className={`p-3.5 rounded-xl border transition-colors ${
                          qty > 0
                            ? "border-[#713D4C]/40 bg-[#FDF9F9]"
                            : "border-[#EAE2D7] bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#261B1E]">
                              {flower.name}
                            </h3>
                            <p className="text-xs text-[#5E4D52] mt-0.5 tabular-nums">
                              ₹{unitPrice} / {flower.unitLabel}
                            </p>
                          </div>

                          {/* Quantity Stepper */}
                          <div className="flex items-center gap-1.5 bg-white border border-[#DCD2C6] rounded-lg px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateFlowerQuantity(flower.id, -1)}
                              aria-label={`Decrease ${flower.name}`}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-[#5E4D52] hover:bg-[#F5E8E8] hover:text-[#261B1E] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#261B1E]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateFlowerQuantity(flower.id, 1)}
                              aria-label={`Increase ${flower.name}`}
                              className="w-7 h-7 flex items-center justify-center rounded-md text-[#5E4D52] hover:bg-[#F5E8E8] hover:text-[#261B1E] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Color Swatches */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          {flower.colors.map((color) => {
                            const selected = activeColorId === color.id;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                onClick={() => updateFlowerColor(flower.id, color.id)}
                                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] border transition-colors cursor-pointer ${
                                  selected
                                    ? "border-[#713D4C] bg-[#F5E8E8] text-[#261B1E] font-medium"
                                    : "border-[#E5DDD2] bg-white text-[#5E4D52] hover:border-[#713D4C]/40"
                                }`}
                              >
                                <span
                                  className="w-3 h-3 rounded-sm border border-black/15 shrink-0"
                                  style={{ backgroundColor: color.hex }}
                                />
                                {color.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === "arrangement" && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-semibold text-[#261B1E]">
                      Bouquet Silhouette
                    </h3>
                    <span className="text-[11px] text-[#5E4D52] tabular-nums">
                      Layout #{config.arrangementSeed ?? 1}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {BOUQUET_SHAPES.map((shape) => {
                      const active = (config.shape ?? "classic-dome") === shape.id;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => handleShapeChange(shape.id)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? "border-[#713D4C] bg-[#F5E8E8]/60"
                              : "border-[#EAE2D7] bg-white hover:border-[#713D4C]/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#261B1E]">
                              {shape.name}
                            </span>
                            {active && (
                              <span className="text-[11px] font-medium text-[#713D4C]">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#5E4D52] mt-1 leading-relaxed">
                            {shape.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleShuffleArrangement}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl border border-[#713D4C] text-[#713D4C] bg-white hover:bg-[#F5E8E8] transition-colors cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Shuffle Stem Placement
                  </button>
                </div>

                <div className="pt-4 border-t border-[#EFE8DE]">
                  <h3 className="text-sm font-semibold text-[#261B1E] mb-3">
                    Studio Mood &amp; Lighting
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {STUDIO_MOODS.map((mood) => {
                      const active = (config.mood ?? "ivory") === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => handleMoodChange(mood.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? "border-[#713D4C] bg-[#F5E8E8]/60"
                              : "border-[#EAE2D7] bg-white hover:border-[#713D4C]/40"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                              style={{ backgroundColor: mood.swatchHex }}
                            />
                            <span className="text-sm font-medium text-[#261B1E]">
                              {mood.name}
                            </span>
                          </div>
                          {active && (
                            <Check className="w-4 h-4 text-[#713D4C]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EFE8DE] space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#261B1E]">
                    Extra Fillers &amp; Foliage
                  </h3>

                  <label className="flex items-start justify-between gap-3 p-3 rounded-xl border border-[#EAE2D7] cursor-pointer hover:bg-[#FAF7F2]">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={config.decorations.decorativeFillers}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              decorativeFillers: e.target.checked,
                            },
                          }))
                        }
                        className="mt-1 accent-[#713D4C]"
                      />
                      <div>
                        <span className="text-sm font-medium text-[#261B1E] block">
                          Extra Gypsophila Fillers
                        </span>
                        <span className="text-xs text-[#5E4D52]">
                          Airy white baby&apos;s breath cloud framing
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#713D4C]">
                      +₹{DECORATION_PRICES.decorativeFillers}
                    </span>
                  </label>

                  <label className="flex items-start justify-between gap-3 p-3 rounded-xl border border-[#EAE2D7] cursor-pointer hover:bg-[#FAF7F2]">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={config.decorations.extraFoliage}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              extraFoliage: e.target.checked,
                            },
                          }))
                        }
                        className="mt-1 accent-[#713D4C]"
                      />
                      <div>
                        <span className="text-sm font-medium text-[#261B1E] block">
                          Extra Eucalyptus Foliage
                        </span>
                        <span className="text-xs text-[#5E4D52]">
                          Silver-dollar eucalyptus silhouette extension
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#713D4C]">
                      +₹{DECORATION_PRICES.extraFoliage}
                    </span>
                  </label>
                </div>
              </div>
            )}

            {activeTab === "wrapping" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-[#261B1E] mb-3">
                    Select Wrapping Paper
                  </h3>
                  <div className="space-y-2.5">
                    {WRAPPING_OPTIONS.map((wrap) => {
                      const active = config.wrappingId === wrap.id;
                      return (
                        <button
                          key={wrap.id}
                          type="button"
                          onClick={() => handleWrappingChange(wrap.id)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? "border-[#713D4C] bg-[#F5E8E8]/60"
                              : "border-[#EAE2D7] bg-white hover:border-[#713D4C]/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                                style={{
                                  background: `linear-gradient(135deg, ${wrap.outerHex} 50%, ${wrap.innerHex} 50%)`,
                                }}
                              />
                              <span className="text-sm font-medium text-[#261B1E]">
                                {wrap.name}
                              </span>
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-[#713D4C]">
                              +₹{wrap.price}
                            </span>
                          </div>
                          <p className="text-xs text-[#5E4D52] mt-1.5 leading-relaxed">
                            {wrap.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EFE8DE]">
                  <h3 className="text-sm font-semibold text-[#261B1E] mb-3">
                    Select Satin Ribbon Bow
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {RIBBON_OPTIONS.map((ribbon) => {
                      const active = config.ribbonId === ribbon.id;
                      return (
                        <button
                          key={ribbon.id}
                          type="button"
                          onClick={() => handleRibbonChange(ribbon.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? "border-[#713D4C] bg-[#F5E8E8]/60"
                              : "border-[#EAE2D7] bg-white hover:border-[#713D4C]/40"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                              style={{ backgroundColor: ribbon.hex }}
                            />
                            <span className="text-sm font-medium text-[#261B1E]">
                              {ribbon.name}
                            </span>
                          </div>
                          <span className="text-xs font-semibold tabular-nums text-[#713D4C]">
                            +₹{ribbon.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "card" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#261B1E]">
                    Personal Card &amp; Share Link
                  </h3>
                </div>

                <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-[#EAE2D7] cursor-pointer hover:bg-[#FAF7F2]">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={config.decorations.greetingCard}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          decorations: {
                            ...prev.decorations,
                            greetingCard: e.target.checked,
                          },
                        }))
                      }
                      className="mt-1 accent-[#713D4C]"
                    />
                    <div>
                      <span className="text-sm font-medium text-[#261B1E] block">
                        Include Printed Botanical Card
                      </span>
                      <span className="text-xs text-[#5E4D52]">
                        Wax-sealed 320gsm ivory cotton card in bouquet
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#713D4C]">
                    +₹{DECORATION_PRICES.greetingCard}
                  </span>
                </label>

                <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E5DDD2] space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="card-recipient"
                        className="block text-xs font-medium text-[#5E4D52] mb-1"
                      >
                        To
                      </label>
                      <input
                        id="card-recipient"
                        type="text"
                        maxLength={40}
                        value={config.decorations.recipientName ?? ""}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              recipientName: e.target.value,
                            },
                          }))
                        }
                        placeholder="Recipient name"
                        className="w-full bg-white border border-[#DCD2C6] rounded-lg px-2.5 py-2 text-xs text-[#261B1E] focus:outline-none focus:ring-2 focus:ring-[#713D4C]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="card-sender"
                        className="block text-xs font-medium text-[#5E4D52] mb-1"
                      >
                        From
                      </label>
                      <input
                        id="card-sender"
                        type="text"
                        maxLength={40}
                        value={config.decorations.senderName ?? ""}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              senderName: e.target.value,
                            },
                          }))
                        }
                        placeholder="Your name"
                        className="w-full bg-white border border-[#DCD2C6] rounded-lg px-2.5 py-2 text-xs text-[#261B1E] focus:outline-none focus:ring-2 focus:ring-[#713D4C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="card-occasion"
                      className="block text-xs font-medium text-[#5E4D52] mb-1"
                    >
                      Occasion
                    </label>
                    <select
                      id="card-occasion"
                      value={config.decorations.cardOccasion}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          decorations: {
                            ...prev.decorations,
                            cardOccasion: e.target.value,
                          },
                        }))
                      }
                      className="w-full bg-white border border-[#DCD2C6] rounded-lg px-3 py-2 text-xs text-[#261B1E]"
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ.name} value={occ.name}>
                          {occ.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="card-message"
                      className="block text-xs font-medium text-[#5E4D52] mb-1"
                    >
                      Personal Note
                    </label>
                    <textarea
                      id="card-message"
                      rows={3}
                      maxLength={180}
                      value={config.decorations.personalizedMessage}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          decorations: {
                            ...prev.decorations,
                            personalizedMessage: e.target.value,
                          },
                        }))
                      }
                      placeholder="Write a heartfelt note for your recipient..."
                      className="w-full bg-white border border-[#DCD2C6] rounded-lg px-3 py-2 text-xs text-[#261B1E] focus:outline-none focus:ring-2 focus:ring-[#713D4C]"
                    />
                  </div>

                  {/* Live Miniature Keepsake Card Preview */}
                  <div
                    className={`rounded-xl border p-4 space-y-2 transition-colors ${
                      isEveningMood
                        ? "border-[#5B454D] text-[#F7F3EB]"
                        : "border-[#E0D6C9] text-[#261B1E]"
                    }`}
                    style={{ backgroundColor: activeMood.bgHex }}
                  >
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] opacity-75">
                      <span>{config.decorations.cardOccasion}</span>
                      <span>BloomTN Note</span>
                    </div>
                    <p className="font-editorial text-base">
                      Dear {config.decorations.recipientName?.trim() || "Friend"},
                    </p>
                    <p className="text-xs leading-relaxed opacity-90 italic">
                      &ldquo;
                      {config.decorations.personalizedMessage.trim() ||
                        "Thinking of you with fresh blooms."}
                      &rdquo;
                    </p>
                    <p className="text-xs font-medium pt-1 text-right">
                      — {config.decorations.senderName?.trim() || "With warmth"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenCardLayerStudio}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DCD2C6] text-[#261B1E] bg-white hover:bg-[#F5E8E8] transition-colors cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#713D4C]" />
                    Design Editable Layered Card SVG
                  </button>
                </div>

                {/* Digital Bouquet Share Actions */}
                <div className="p-3.5 rounded-xl border border-[#EAE2D7] bg-white space-y-2.5">
                  <p className="text-xs font-semibold text-[#261B1E]">
                    Share as Digital Bouquet Link
                  </p>
                  <p className="text-[11px] text-[#5E4D52] leading-relaxed">
                    Send this exact 3D arrangement and personal card via WhatsApp or link before or alongside delivery.
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-[#697B68] text-white hover:bg-[#576856] transition-colors cursor-pointer"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Share Link Copied
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          Copy Shareable Bouquet Link
                        </>
                      )}
                    </button>

                    {onOpenReveal && (
                      <button
                        type="button"
                        onClick={onOpenReveal}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#713D4C] text-[#713D4C] bg-white hover:bg-[#F5E8E8] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview Recipient Reveal
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Selected Flowers, Quantities & Live Price Summary */}
        <div className="order-3 lg:col-span-3 bg-white border-t lg:border-t-0 border-[#E5DDD2] flex flex-col justify-between">
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#697B68] font-medium">Live Estimate</p>
                <input
                  type="text"
                  aria-label="Custom bouquet name"
                  value={config.name}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="font-editorial text-2xl text-[#261B1E] bg-transparent border-b border-transparent hover:border-[#DCD2C6] focus:border-[#713D4C] focus:outline-none w-full"
                />
              </div>
              <button
                type="button"
                onClick={() => onToggleSaveCustom(config)}
                aria-label="Save custom bouquet to favorites"
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  isCustomSaved
                    ? "border-[#713D4C] bg-[#F5E8E8] text-[#713D4C]"
                    : "border-[#E5DDD2] text-[#5E4D52] hover:text-[#713D4C]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isCustomSaved ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="space-y-1 text-xs text-[#5E4D52]">
              <p>
                Fulfillment pricing:{" "}
                <span className="font-medium text-[#261B1E]">{config.floristName}</span>
              </p>
              <p>
                {activeShape.name} · {activeMood.name}
              </p>
            </div>

            {/* Itemized Flower List */}
            <div className="border-t border-[#EFE8DE] pt-4 space-y-2.5">
              {breakdown.flowerLines.length === 0 ? (
                <p className="text-sm text-[#5E4D52] py-4">
                  Select at least one flower stem on the left to begin building your arrangement.
                </p>
              ) : (
                breakdown.flowerLines.map((line) => (
                  <div
                    key={line.flowerId}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm border border-black/15 shrink-0"
                        style={{ backgroundColor: line.colorHex }}
                      />
                      <span className="truncate text-[#261B1E]">
                        {line.quantity} {line.name}
                      </span>
                    </div>
                    <span className="tabular-nums font-medium text-[#261B1E] shrink-0">
                      ₹{line.subtotal}
                    </span>
                  </div>
                ))
              )}

              <div className="border-t border-dashed border-[#E5DDD2] pt-2.5 space-y-2 text-sm">
                <div className="flex items-center justify-between text-[#5E4D52]">
                  <span>{breakdown.wrapping.name}</span>
                  <span className="tabular-nums">₹{breakdown.wrapping.price}</span>
                </div>
                <div className="flex items-center justify-between text-[#5E4D52]">
                  <span>{breakdown.ribbon.name} Ribbon</span>
                  <span className="tabular-nums">₹{breakdown.ribbon.price}</span>
                </div>
                {breakdown.decorationLines.map((dec) => (
                  <div
                    key={dec.label}
                    className="flex items-center justify-between text-[#5E4D52]"
                  >
                    <span className="truncate pr-2">{dec.label}</span>
                    <span className="tabular-nums shrink-0">₹{dec.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Footer Summary on Desktop & Mobile (compact <= 15% viewport height) */}
          <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5DDD2] p-4 sm:p-6 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-[#5E4D52] block">
                  Estimated Total ({breakdown.totalStems} stems)
                </span>
              </div>
              <span className="font-editorial text-3xl font-semibold tabular-nums text-[#261B1E]">
                ₹{breakdown.total}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={breakdown.totalStems === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl bg-[#713D4C] text-white hover:bg-[#5B2F3C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {addedFeedback ? "Added to Your Bag" : "Add Custom Bouquet to Bag"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
