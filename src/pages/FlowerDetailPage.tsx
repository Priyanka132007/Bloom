import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Minus, Plus, Sparkles } from "lucide-react";
import { GARDEN_COLLECTIONS } from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";

export const FlowerDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addStemToBouquet, studioConfig } = useBloom();

  const flower = useMemo(
    () => GARDEN_COLLECTIONS.find((item) => item.slug === slug) ?? null,
    [slug]
  );

  const [selectedColorId, setSelectedColorId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(3);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  useEffect(() => {
    if (!flower) return;
    setSelectedColorId(flower.colors[0]?.id ?? "");
    setQuantity(flower.unitLabel === "bunch" ? 1 : 3);
    setJustAdded(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [flower]);

  if (!flower) {
    return (
      <section className="notfound-wrap container">
        <p className="kicker">Botanical Entry Not Found</p>
        <h1 className="page-title">We couldn&apos;t locate that stem.</h1>
        <Link to="/flowers" className="btn btn-primary">
          Return to Flower Garden
        </Link>
      </section>
    );
  }

  const activeColor = flower.colors.find((c) => c.id === selectedColorId) ?? flower.colors[0];
  const related = GARDEN_COLLECTIONS.filter((f) => f.slug !== flower.slug).slice(0, 3);
  const currentTotalStems = studioConfig.flowers.reduce((sum, f) => sum + f.quantity, 0);

  const handleAddToBouquet = () => {
    addStemToBouquet(flower.mappedFlowerId, activeColor.id, quantity);
    setJustAdded(true);
  };

  return (
    <div className="page-wrapper">
      <section className="page-hero" style={{ borderBottom: 0, paddingBottom: "1.25rem" }}>
        <div className="container">
          <Link to="/flowers" className="link-underline">
            <ArrowLeft size={14} /> Back to Flower Garden
          </Link>
        </div>
      </section>

      <section className="page-body" style={{ paddingTop: "1rem" }}>
        <div className="container">
          <div className="pdp-grid">
            <div className="img-frame pdp-image">
              <SafeImage src={flower.image} alt={`${flower.name} botanical study`} />
            </div>

            <div className="pdp-panel">
              <div>
                <p className="kicker">
                  Collection {flower.index} · {flower.seasonality}
                </p>
                <h1 className="page-title" style={{ marginTop: "0.45rem" }}>
                  {flower.name}
                </h1>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "0.65rem",
                  borderBottom: "1px solid var(--border-hairline)",
                  paddingBottom: "1.25rem",
                }}
              >
                <span
                  className="font-serif tabular-nums"
                  style={{ fontSize: "2.25rem", fontWeight: 600 }}
                >
                  ₹{flower.stemPrice}
                </span>
                <span className="muted" style={{ fontSize: "var(--fs-sm)" }}>
                  per {flower.unitLabel} · Demo reference rate
                </span>
              </div>

              <p className="lead" style={{ fontSize: "var(--fs-body)" }}>
                {flower.story}
              </p>

              {/* Color Selection */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <span
                  style={{
                    fontSize: "var(--fs-xs)",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--text-secondary)",
                  }}
                >
                  Palette Shade: {activeColor.label}
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                  {flower.colors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      className={`color-choice-btn ${activeColor.id === color.id ? "active" : ""}`}
                      onClick={() => setSelectedColorId(color.id)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      {color.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <span
                  style={{
                    fontSize: "var(--fs-xs)",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--text-secondary)",
                  }}
                >
                  Quantity ({flower.unitLabel}s)
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className="qty-stepper" style={{ padding: "0.3rem" }}>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ minWidth: 28, fontSize: "var(--fs-sm)" }}>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(24, q + 1))}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="muted tabular-nums" style={{ fontSize: "var(--fs-sm)" }}>
                    Estimated addition: ₹{flower.stemPrice * quantity}
                  </span>
                </div>
              </div>

              {/* Primary CTAs */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToBouquet}
                >
                  <Sparkles size={16} />
                  Add to My Bouquet
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-lg"
                  onClick={() => navigate("/bouquet-studio")}
                >
                  Open 5D Studio ({currentTotalStems} stems)
                </button>
              </div>

              {justAdded && (
                <div className="demo-notice" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                  <span>
                    Added {quantity} {flower.name} ({activeColor.label}) to your bouquet while
                    preserving previous selections.
                  </span>
                  <Link to="/bouquet-studio" className="link-underline">
                    View in 3D <ArrowRight size={14} />
                  </Link>
                </div>
              )}

              {/* Origin & Care */}
              <div
                style={{
                  borderTop: "1px solid var(--border-hairline)",
                  paddingTop: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0 }}>
                  {flower.originNote}
                </p>
                <div>
                  <h2
                    className="font-serif"
                    style={{ fontSize: "1.45rem", fontWeight: 500, margin: "0 0 0.5rem" }}
                  >
                    Care Rituals
                  </h2>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1.1rem",
                      color: "var(--text-secondary)",
                      fontSize: "var(--fs-sm)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.35rem",
                    }}
                  >
                    {flower.careTips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Related Flowers */}
          <div style={{ marginTop: "5rem", borderTop: "1px solid var(--border-hairline)", paddingTop: "3rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: "1rem",
                marginBottom: "2rem",
              }}
            >
              <h2 className="section-title" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>
                Pair effortlessly with
              </h2>
              <Link to="/flowers" className="link-underline">
                All 12 blooms <ArrowRight size={14} />
              </Link>
            </div>
            <div className="garden-grid">
              {related.map((item) => (
                <article key={item.slug} className="garden-panel">
                  <Link to={`/flowers/${item.slug}`} className="img-frame garden-panel-img">
                    <SafeImage src={item.image} alt={item.name} />
                  </Link>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                    }}
                  >
                    <h3 className="font-serif" style={{ fontSize: "1.4rem", margin: 0 }}>
                      <Link to={`/flowers/${item.slug}`}>{item.name}</Link>
                    </h3>
                    <span className="muted tabular-nums" style={{ fontSize: "var(--fs-xs)" }}>
                      ₹{item.stemPrice}/{item.unitLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
