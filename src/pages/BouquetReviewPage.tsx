import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  ShoppingBag,
} from "lucide-react";
import {
  BOUQUET_SHAPES,
  calculateBouquetBreakdown,
  STUDIO_MOODS,
} from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { encodeBouquetShareUrl } from "../utils/bouquetShare";
import { BouquetCanvas3D } from "../components/studio/BouquetCanvas3D";

export const BouquetReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    studioConfig,
    florists,
    saveCurrentDesign,
    addCustomBouquetToCart,
    showToast,
  } = useBloom();
  const [copied, setCopied] = useState(false);

  const selectedFlorist = useMemo(
    () => florists.find((f) => f.id === studioConfig.floristId) ?? florists[0],
    [florists, studioConfig.floristId]
  );

  const breakdown = useMemo(
    () => calculateBouquetBreakdown(studioConfig, selectedFlorist),
    [studioConfig, selectedFlorist]
  );

  const shape =
    BOUQUET_SHAPES.find((s) => s.id === (studioConfig.shape ?? "classic-dome")) ??
    BOUQUET_SHAPES[0];

  const mood =
    STUDIO_MOODS.find((m) => m.id === (studioConfig.mood ?? "ivory")) ??
    STUDIO_MOODS[0];

  const handleCopyShareLink = async () => {
    const shareUrl = encodeBouquetShareUrl(studioConfig);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast("Shareable 360° bouquet link copied");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast("Clipboard unavailable on this browser");
    }
  };

  const handleCheckout = () => {
    addCustomBouquetToCart(studioConfig);
    navigate("/checkout");
  };

  return (
    <div className="review-layout">
      <div className="review-canvas-pane">
        <BouquetCanvas3D config={studioConfig} defaultAutoRotate />
      </div>

      <aside className="review-details-pane" aria-label="Bouquet review summary">
        <div>
          <Link to="/bouquet-studio" className="link-underline" style={{ marginBottom: "1rem" }}>
            <ArrowLeft size={14} /> Edit Bouquet in Studio
          </Link>
          <p className="kicker" style={{ display: "block", marginTop: "0.75rem" }}>
            Cinematic 360° Review · {selectedFlorist.shopName}
          </p>
          <h1
            className="font-serif"
            style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", fontWeight: 500, margin: "0.35rem 0 0", lineHeight: 1.05 }}
          >
            {studioConfig.name}
          </h1>
        </div>

        <div className="spec-list">
          <div className="spec-row">
            <span className="muted">Silhouette</span>
            <strong>{shape.name}</strong>
          </div>
          <div className="spec-row">
            <span className="muted">Lighting Mood</span>
            <strong>{mood.name}</strong>
          </div>
          <div className="spec-row">
            <span className="muted">Total Stems</span>
            <strong className="tabular-nums">{breakdown.totalStems}</strong>
          </div>

          {breakdown.flowerLines.map((line) => (
            <div key={line.flowerId} className="spec-row">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <span
                  className="swatch-dot"
                  style={{ width: 11, height: 11, backgroundColor: line.colorHex }}
                />
                {line.quantity}× {line.name} ({line.colorLabel})
              </span>
              <span className="tabular-nums">₹{line.subtotal}</span>
            </div>
          ))}

          <div className="spec-row">
            <span className="muted">Wrapping Paper</span>
            <span>
              {breakdown.wrapping.name} · ₹{breakdown.wrapping.price}
            </span>
          </div>
          <div className="spec-row">
            <span className="muted">Ribbon</span>
            <span>
              {breakdown.ribbon.name} · ₹{breakdown.ribbon.price}
            </span>
          </div>
          {breakdown.decorationLines.map((d) => (
            <div key={d.label} className="spec-row">
              <span className="muted">{d.label}</span>
              <span className="tabular-nums">₹{d.amount}</span>
            </div>
          ))}

          <div className="spec-row" style={{ borderBottom: 0, paddingTop: "1rem" }}>
            <strong style={{ fontSize: "1rem" }}>Estimated Total (Demo)</strong>
            <strong className="font-serif tabular-nums" style={{ fontSize: "2rem" }}>
              ₹{breakdown.total}
            </strong>
          </div>
        </div>

        {studioConfig.decorations.greetingCard && (
          <div
            className="note-preview-card"
            style={{
              backgroundColor: mood.bgHex,
              color: mood.id === "evening" ? "#F7F3EB" : "#292725",
            }}
          >
            <span style={{ fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.72 }}>
              {studioConfig.decorations.cardOccasion}
            </span>
            <p className="font-serif" style={{ fontSize: "1.2rem", margin: 0, lineHeight: 1.45 }}>
              “{studioConfig.decorations.personalizedMessage || "With warmest wishes."}”
            </p>
            <span style={{ fontSize: "12px", opacity: 0.8 }}>
              To {studioConfig.decorations.recipientName || "Someone Special"} · From{" "}
              {studioConfig.decorations.senderName || "You"}
            </span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            disabled={breakdown.totalStems === 0}
            onClick={() => addCustomBouquetToCart(studioConfig)}
          >
            <ShoppingBag size={16} /> Add to Bag
          </button>

          <button
            type="button"
            className="btn btn-sage btn-lg btn-block"
            disabled={breakdown.totalStems === 0}
            onClick={handleCheckout}
          >
            Proceed to Demo Checkout <ArrowRight size={16} />
          </button>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => saveCurrentDesign(studioConfig)}
            >
              <Bookmark size={15} /> Save Design
            </button>
            <button type="button" className="btn btn-outline" onClick={handleCopyShareLink}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Copied!" : "Copy Share Link"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
