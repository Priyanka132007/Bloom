import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Check,
  Copy,
  Eye,
  Minus,
  Plus,
  ShoppingBag,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  BOUQUET_SHAPES,
  calculateBouquetBreakdown,
  DECORATION_PRICES,
  FLOWERS_CATALOG,
  INITIAL_BOUQUET_CONFIG,
  RIBBON_OPTIONS,
  STUDIO_MOODS,
  WRAPPING_OPTIONS,
} from "../data/catalog";
import { FlowerId } from "../types/bloomtn";
import { useBloom } from "../context/BloomContext";
import { encodeBouquetShareUrl } from "../utils/bouquetShare";
import { BouquetCanvas3D } from "../components/studio/BouquetCanvas3D";

type StudioTab = "blooms" | "shape" | "wrap" | "card";

export const BouquetStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    studioConfig,
    setStudioConfig,
    florists,
    addCustomBouquetToCart,
    saveCurrentDesign,
    showToast,
  } = useBloom();

  const [activeTab, setActiveTab] = useState<StudioTab>("blooms");
  const [showcaseMode, setShowcaseMode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const selectedFlorist = useMemo(
    () => florists.find((f) => f.id === studioConfig.floristId) ?? florists[0],
    [florists, studioConfig.floristId]
  );

  const breakdown = useMemo(
    () => calculateBouquetBreakdown(studioConfig, selectedFlorist),
    [studioConfig, selectedFlorist]
  );

  const activeMood = useMemo(
    () => STUDIO_MOODS.find((m) => m.id === studioConfig.mood) ?? STUDIO_MOODS[0],
    [studioConfig.mood]
  );

  const getSelectedItem = (flowerId: FlowerId) =>
    studioConfig.flowers.find((f) => f.flowerId === flowerId);

  const updateFlowerQty = (flowerId: FlowerId, delta: number) => {
    const def = FLOWERS_CATALOG.find((f) => f.id === flowerId);
    setStudioConfig((prev) => {
      const existing = prev.flowers.find((f) => f.flowerId === flowerId);
      if (existing) {
        const nextQty = Math.max(0, Math.min(24, existing.quantity + delta));
        return {
          ...prev,
          flowers:
            nextQty === 0
              ? prev.flowers.filter((f) => f.flowerId !== flowerId)
              : prev.flowers.map((f) =>
                  f.flowerId === flowerId ? { ...f, quantity: nextQty } : f
                ),
        };
      }
      if (delta <= 0) return prev;
      return {
        ...prev,
        flowers: [
          ...prev.flowers,
          {
            flowerId,
            colorId: def?.defaultColorId ?? "soft-blush",
            quantity: Math.min(24, delta),
          },
        ],
      };
    });
  };

  const updateFlowerColor = (flowerId: FlowerId, colorId: string) => {
    setStudioConfig((prev) => {
      const existing = prev.flowers.find((f) => f.flowerId === flowerId);
      if (existing) {
        return {
          ...prev,
          flowers: prev.flowers.map((f) =>
            f.flowerId === flowerId ? { ...f, colorId } : f
          ),
        };
      }
      return {
        ...prev,
        flowers: [...prev.flowers, { flowerId, colorId, quantity: 1 }],
      };
    });
  };

  const handleShuffle = () => {
    setStudioConfig((prev) => ({
      ...prev,
      arrangementSeed: ((prev.arrangementSeed ?? 1) % 99) + 1,
    }));
    showToast("Refreshed organic stem layout");
  };

  const handleLoadSignature = () => {
    setStudioConfig({
      ...INITIAL_BOUQUET_CONFIG,
      id: `custom-sig-${Date.now()}`,
      floristId: selectedFlorist.id,
      floristName: selectedFlorist.shopName,
    });
    showToast("Loaded Coimbatore Blush Signature preset");
  };

  const handleCopyShareLink = async () => {
    const url = encodeBouquetShareUrl(studioConfig);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast("Shareable 360° bouquet link copied");
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast("Copy unavailable — open Bouquet Review to share");
    }
  };

  return (
    <div className="studio-page">
      {/* Studio Top Bar */}
      <div className="studio-topbar">
        <div className="studio-topbar-inner">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
            <span className="kicker">Immersive 5D Bouquet Studio</span>
            <h1
              className="font-serif"
              style={{ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", fontWeight: 500, margin: 0, lineHeight: 1.05 }}
            >
              Craft your arrangement in 360°.
            </h1>
          </div>

          <div className="studio-topbar-actions">
            <select
              aria-label="Reference florist pricing"
              className="select"
              style={{ width: "auto", minHeight: 38, paddingBlock: "0.35rem", fontSize: "var(--fs-xs)" }}
              value={studioConfig.floristId}
              onChange={(e) => {
                const chosen = florists.find((f) => f.id === e.target.value) ?? florists[0];
                setStudioConfig((prev) => ({
                  ...prev,
                  floristId: chosen.id,
                  floristName: chosen.shopName,
                }));
              }}
            >
              {florists.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.shopName} ({f.area})
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-outline btn-sm" onClick={handleShuffle}>
              <Shuffle size={14} /> Shuffle Stems
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLoadSignature}>
              <Sparkles size={14} /> Preset
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => saveCurrentDesign(studioConfig)}
            >
              <Bookmark size={14} /> Save
            </button>
            <Link to="/bouquet-review" className="btn btn-sage btn-sm">
              <Eye size={14} /> Review 360°
            </Link>
          </div>
        </div>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <div className={`studio-workspace ${showcaseMode ? "showcase-mode" : ""}`}>
        {/* Left Controls Pane */}
        {!showcaseMode && (
          <aside className="studio-controls-pane" aria-label="Bouquet customization controls">
            <div className="studio-tabs" role="tablist">
              {(
                [
                  { id: "blooms", label: "1. Blooms" },
                  { id: "shape", label: "2. Shape" },
                  { id: "wrap", label: "3. Wrap" },
                  { id: "card", label: "4. Card" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`studio-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="studio-controls-scroll">
              {activeTab === "blooms" && (
                <>
                  {/* Selected Stems Summary Chips */}
                  <div className="stem-chips-box">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "11px",
                        fontWeight: 600,
                      }}
                    >
                      <span>Selected Stems ({breakdown.totalStems})</span>
                      {studioConfig.flowers.length > 0 && (
                        <button
                          type="button"
                          className="muted"
                          style={{ fontSize: "11px", textDecoration: "underline" }}
                          onClick={() => setStudioConfig((prev) => ({ ...prev, flowers: [] }))}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="stem-chips-wrap">
                      {breakdown.flowerLines.length === 0 ? (
                        <span className="muted" style={{ fontSize: "11px" }}>
                          Add any flower below to compose your bouquet.
                        </span>
                      ) : (
                        breakdown.flowerLines.map((line) => (
                          <span key={line.flowerId} className="stem-chip">
                            <span
                              className="swatch-dot"
                              style={{ width: 9, height: 9, backgroundColor: line.colorHex }}
                            />
                            {line.quantity} {line.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* All 13 Studio Flowers */}
                  {FLOWERS_CATALOG.map((def) => {
                    const selected = getSelectedItem(def.id);
                    const qty = selected?.quantity ?? 0;
                    const unitPrice = selectedFlorist.flowerPrices[def.id] ?? def.defaultPrice;
                    const activeColorId = selected?.colorId ?? def.defaultColorId;

                    return (
                      <div
                        key={def.id}
                        className={`studio-flower-card ${qty > 0 ? "selected" : ""}`}
                      >
                        <div className="studio-flower-top">
                          <div>
                            <h3>{def.name}</h3>
                            <span className="muted" style={{ fontSize: "11px" }}>
                              ₹{unitPrice} / {def.unitLabel}
                            </span>
                          </div>

                          <div className="qty-stepper">
                            <button
                              type="button"
                              onClick={() => updateFlowerQty(def.id, -1)}
                              aria-label={`Remove one ${def.name}`}
                            >
                              <Minus size={12} />
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() => updateFlowerQty(def.id, 1)}
                              aria-label={`Add one ${def.name}`}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="swatch-row">
                          {def.colors.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => updateFlowerColor(def.id, c.id)}
                              title={`${def.name} — ${c.label}`}
                              aria-label={`Select ${c.label} ${def.name}`}
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 4,
                                backgroundColor: c.hex,
                                border:
                                  activeColorId === c.id
                                    ? "2px solid var(--color-rose)"
                                    : "1px solid rgba(0,0,0,0.2)",
                                transform: activeColorId === c.id ? "scale(1.1)" : "none",
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}

              {activeTab === "shape" && (
                <>
                  <p className="kicker" style={{ fontSize: "10px" }}>
                    Arrangement Silhouette
                  </p>
                  {BOUQUET_SHAPES.map((shape) => (
                    <button
                      key={shape.id}
                      type="button"
                      className={`studio-option-btn ${(studioConfig.shape ?? "classic-dome") === shape.id ? "active" : ""}`}
                      onClick={() =>
                        setStudioConfig((prev) => ({ ...prev, shape: shape.id }))
                      }
                    >
                      <span className="studio-option-row">
                        <strong style={{ fontSize: "var(--fs-sm)" }}>{shape.name}</strong>
                        {(studioConfig.shape ?? "classic-dome") === shape.id && (
                          <Check size={14} color="var(--color-rose)" />
                        )}
                      </span>
                      <span className="muted" style={{ fontSize: "11px" }}>
                        {shape.description}
                      </span>
                    </button>
                  ))}

                  <button type="button" className="btn btn-outline btn-sm btn-block" onClick={handleShuffle}>
                    <Shuffle size={14} /> Shuffle Natural Stem Placement
                  </button>

                  <p className="kicker" style={{ fontSize: "10px", marginTop: "0.75rem" }}>
                    Studio Lighting Mood
                  </p>
                  <div style={{ display: "grid", gap: "0.5rem" }}>
                    {STUDIO_MOODS.map((mood) => (
                      <button
                        key={mood.id}
                        type="button"
                        className={`studio-option-btn ${(studioConfig.mood ?? "ivory") === mood.id ? "active" : ""}`}
                        onClick={() =>
                          setStudioConfig((prev) => ({ ...prev, mood: mood.id }))
                        }
                      >
                        <span className="studio-option-row">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
                            <span
                              className="swatch-dot"
                              style={{ width: 18, height: 18, backgroundColor: mood.swatchHex }}
                            />
                            <strong style={{ fontSize: "var(--fs-sm)" }}>{mood.name}</strong>
                          </span>
                          {(studioConfig.mood ?? "ivory") === mood.id && (
                            <Check size={14} color="var(--color-rose)" />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>

                  <p className="kicker" style={{ fontSize: "10px", marginTop: "0.75rem" }}>
                    Additional Accents
                  </p>
                  <label className="studio-check-row">
                    <div>
                      <strong style={{ fontSize: "var(--fs-xs)", display: "block" }}>
                        Extra Baby&apos;s Breath Fillers
                      </strong>
                      <span className="muted" style={{ fontSize: "11px" }}>
                        Adds airy gypsophila cloud accents around focal blooms
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <span className="tabular-nums" style={{ fontSize: "11px", fontWeight: 600 }}>
                        +₹{DECORATION_PRICES.decorativeFillers}
                      </span>
                      <input
                        type="checkbox"
                        checked={studioConfig.decorations.decorativeFillers}
                        onChange={(e) =>
                          setStudioConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              decorativeFillers: e.target.checked,
                            },
                          }))
                        }
                      />
                    </div>
                  </label>

                  <label className="studio-check-row">
                    <div>
                      <strong style={{ fontSize: "var(--fs-xs)", display: "block" }}>
                        Extra Eucalyptus Foliage
                      </strong>
                      <span className="muted" style={{ fontSize: "11px" }}>
                        Extends architectural silver-sage collar framing
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <span className="tabular-nums" style={{ fontSize: "11px", fontWeight: 600 }}>
                        +₹{DECORATION_PRICES.extraFoliage}
                      </span>
                      <input
                        type="checkbox"
                        checked={studioConfig.decorations.extraFoliage}
                        onChange={(e) =>
                          setStudioConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              extraFoliage: e.target.checked,
                            },
                          }))
                        }
                      />
                    </div>
                  </label>
                </>
              )}

              {activeTab === "wrap" && (
                <>
                  <p className="kicker" style={{ fontSize: "10px" }}>
                    Bouquet Wrapping Paper
                  </p>
                  {WRAPPING_OPTIONS.map((wrap) => (
                    <button
                      key={wrap.id}
                      type="button"
                      className={`studio-option-btn ${studioConfig.wrappingId === wrap.id ? "active" : ""}`}
                      onClick={() =>
                        setStudioConfig((prev) => ({ ...prev, wrappingId: wrap.id }))
                      }
                    >
                      <span className="studio-option-row">
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
                          <span
                            className="swatch-dot"
                            style={{ width: 18, height: 18, backgroundColor: wrap.outerHex }}
                          />
                          <strong style={{ fontSize: "var(--fs-sm)" }}>{wrap.name}</strong>
                        </span>
                        <span className="tabular-nums" style={{ fontSize: "11px", fontWeight: 600 }}>
                          ₹{wrap.price}
                        </span>
                      </span>
                      <span className="muted" style={{ fontSize: "11px" }}>
                        {wrap.description}
                      </span>
                    </button>
                  ))}

                  <p className="kicker" style={{ fontSize: "10px", marginTop: "0.75rem" }}>
                    Satin Ribbon Bow
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    {RIBBON_OPTIONS.map((ribbon) => (
                      <button
                        key={ribbon.id}
                        type="button"
                        className={`studio-option-btn ${studioConfig.ribbonId === ribbon.id ? "active" : ""}`}
                        onClick={() =>
                          setStudioConfig((prev) => ({ ...prev, ribbonId: ribbon.id }))
                        }
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                          <span
                            className="swatch-dot"
                            style={{ width: 14, height: 14, backgroundColor: ribbon.hex }}
                          />
                          <strong style={{ fontSize: "12px" }}>{ribbon.name}</strong>
                        </span>
                        <span className="muted tabular-nums" style={{ fontSize: "10px" }}>
                          ₹{ribbon.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {activeTab === "card" && (
                <>
                  <label className="studio-check-row">
                    <div>
                      <strong style={{ fontSize: "var(--fs-xs)", display: "block" }}>
                        Include Keepsake Greeting Card
                      </strong>
                      <span className="muted" style={{ fontSize: "11px" }}>
                        Displays directly alongside your 3D bouquet
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <span className="tabular-nums" style={{ fontSize: "11px", fontWeight: 600 }}>
                        +₹{DECORATION_PRICES.greetingCard}
                      </span>
                      <input
                        type="checkbox"
                        checked={studioConfig.decorations.greetingCard}
                        onChange={(e) =>
                          setStudioConfig((prev) => ({
                            ...prev,
                            decorations: {
                              ...prev.decorations,
                              greetingCard: e.target.checked,
                            },
                          }))
                        }
                      />
                    </div>
                  </label>

                  <div className="field">
                    <label htmlFor="card-occasion">Occasion</label>
                    <input
                      id="card-occasion"
                      className="input"
                      value={studioConfig.decorations.cardOccasion}
                      onChange={(e) =>
                        setStudioConfig((prev) => ({
                          ...prev,
                          decorations: { ...prev.decorations, cardOccasion: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="card-to">To</label>
                      <input
                        id="card-to"
                        className="input"
                        placeholder="Recipient"
                        value={studioConfig.decorations.recipientName ?? ""}
                        onChange={(e) =>
                          setStudioConfig((prev) => ({
                            ...prev,
                            decorations: { ...prev.decorations, recipientName: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="card-from">From</label>
                      <input
                        id="card-from"
                        className="input"
                        placeholder="Your name"
                        value={studioConfig.decorations.senderName ?? ""}
                        onChange={(e) =>
                          setStudioConfig((prev) => ({
                            ...prev,
                            decorations: { ...prev.decorations, senderName: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="card-msg">Personal Message</label>
                    <textarea
                      id="card-msg"
                      className="textarea"
                      maxLength={180}
                      value={studioConfig.decorations.personalizedMessage}
                      onChange={(e) =>
                        setStudioConfig((prev) => ({
                          ...prev,
                          decorations: {
                            ...prev.decorations,
                            personalizedMessage: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>

                  {/* Live Mood-Matched Card Preview */}
                  <div
                    className="note-preview-card"
                    style={{
                      backgroundColor: activeMood.bgHex,
                      color: activeMood.id === "evening" ? "#F7F3EB" : "#292725",
                    }}
                  >
                    <span style={{ fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.7 }}>
                      {studioConfig.decorations.cardOccasion || "BloomTN Note"}
                    </span>
                    <p className="font-serif" style={{ fontSize: "1.1rem", margin: 0, lineHeight: 1.45 }}>
                      “{studioConfig.decorations.personalizedMessage || "Your heartfelt note will appear here."}”
                    </p>
                    <span style={{ fontSize: "11px", opacity: 0.78 }}>
                      To {studioConfig.decorations.recipientName || "Someone Special"} · From{" "}
                      {studioConfig.decorations.senderName || "You"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm btn-block"
                    onClick={handleCopyShareLink}
                  >
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    {copiedLink ? "Share Link Copied" : "Copy Shareable 360° Link"}
                  </button>

                  <div className="demo-notice" style={{ fontSize: "11px" }}>
                    <strong>AR Preview Info:</strong> Interactive 3D orbit runs universally in
                    modern browsers. Room-scale AR placement activates automatically on compatible
                    AR-enabled mobile devices once exported USDZ/GLB models are hosted.
                  </div>
                </>
              )}
            </div>
          </aside>
        )}

        {/* Center 3D Viewport */}
        <section className="studio-viewport-pane" aria-label="Interactive 3D Bouquet Preview">
          <BouquetCanvas3D
            config={studioConfig}
            showcaseMode={showcaseMode}
            onToggleShowcase={() => setShowcaseMode((prev) => !prev)}
          />
        </section>

        {/* Right Live Summary Pane */}
        {!showcaseMode && (
          <aside className="studio-summary-pane" aria-label="Bouquet summary and pricing">
            <div className="studio-summary-scroll">
              <div className="field">
                <label htmlFor="bq-name">Arrangement Title</label>
                <input
                  id="bq-name"
                  className="input"
                  value={studioConfig.name}
                  maxLength={60}
                  onChange={(e) =>
                    setStudioConfig((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="spec-list">
                {breakdown.flowerLines.map((line) => (
                  <div key={line.flowerId} className="spec-row" style={{ fontSize: "var(--fs-xs)" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                      <span
                        className="swatch-dot"
                        style={{ width: 10, height: 10, backgroundColor: line.colorHex }}
                      />
                      {line.quantity}× {line.name} ({line.colorLabel})
                    </span>
                    <span className="tabular-nums">₹{line.subtotal}</span>
                  </div>
                ))}

                <div className="spec-row" style={{ fontSize: "var(--fs-xs)" }}>
                  <span>{breakdown.wrapping.name} Wrap</span>
                  <span className="tabular-nums">₹{breakdown.wrapping.price}</span>
                </div>

                <div className="spec-row" style={{ fontSize: "var(--fs-xs)" }}>
                  <span>{breakdown.ribbon.name} Bow</span>
                  <span className="tabular-nums">₹{breakdown.ribbon.price}</span>
                </div>

                {breakdown.decorationLines.map((d) => (
                  <div key={d.label} className="spec-row" style={{ fontSize: "var(--fs-xs)" }}>
                    <span>{d.label}</span>
                    <span className="tabular-nums">₹{d.amount}</span>
                  </div>
                ))}
              </div>

              <p className="muted" style={{ fontSize: "11px", margin: 0, lineHeight: 1.5 }}>
                Reference pricing from <strong>{selectedFlorist.shopName}</strong> (demo rate
                sheet). All changes save automatically to your browser.
              </p>
            </div>

            <div className="studio-summary-footer">
              <div className="studio-total-line">
                <div>
                  <span className="muted" style={{ fontSize: "11px", display: "block" }}>
                    Estimated Total ({breakdown.totalStems} stems)
                  </span>
                </div>
                <span className="studio-total-price">₹{breakdown.total}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={breakdown.totalStems === 0}
                onClick={() => addCustomBouquetToCart(studioConfig)}
              >
                <ShoppingBag size={15} /> Add to Bag
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block"
                disabled={breakdown.totalStems === 0}
                onClick={() => navigate("/bouquet-review")}
              >
                <Eye size={15} /> Review Bouquet in 360°
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
