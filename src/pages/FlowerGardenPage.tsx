import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { GARDEN_COLLECTIONS } from "../data/catalog";
import { SafeImage } from "../components/common/SafeImage";

export const FlowerGardenPage: React.FC = () => {
  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">The Flower Garden · 12 Botanical Collections</p>
          <h1 className="page-title">Explore individual blooms.</h1>
          <p className="lead">
            Study each stem&apos;s silhouette, seasonal availability, care rituals, and colour
            palette. Add any stem directly to your bouquet in the 5D Studio while preserving
            everything you previously picked.
          </p>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="garden-grid">
            {GARDEN_COLLECTIONS.map((flower) => (
              <article key={flower.slug} className="garden-panel">
                <Link
                  to={`/flowers/${flower.slug}`}
                  className="img-frame garden-panel-img"
                  aria-label={`View ${flower.name}`}
                >
                  <SafeImage src={flower.image} alt={`${flower.name} botanical arrangement`} />
                </Link>

                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                  }}
                >
                  <h2
                    className="font-serif"
                    style={{ fontSize: "1.65rem", fontWeight: 500, margin: 0, lineHeight: 1.15 }}
                  >
                    <Link to={`/flowers/${flower.slug}`}>{flower.name}</Link>
                  </h2>
                  <span
                    className="muted tabular-nums"
                    style={{ fontSize: "var(--fs-xs)", fontWeight: 600 }}
                  >
                    {flower.index} · ₹{flower.stemPrice}/{flower.unitLabel}
                  </span>
                </div>

                <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0 }}>
                  {flower.shortDesc}
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    paddingTop: "0.25rem",
                  }}
                >
                  <div className="swatch-row" aria-label="Available demonstration colours">
                    {flower.colors.map((c) => (
                      <span
                        key={c.id}
                        className="swatch-dot"
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      />
                    ))}
                  </div>

                  <Link to={`/flowers/${flower.slug}`} className="link-underline">
                    View <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div
            className="demo-notice"
            style={{ marginTop: "3.25rem", maxWidth: "72ch" }}
          >
            <strong>Demonstration Catalog Notice:</strong> Stem prices and seasonality notes shown
            above are illustrative client-side reference values for Coimbatore preview florists.
            Ranunculus and Hydrangeas currently preview using Peony 3D geometry inside the studio.
          </div>
        </div>
      </section>
    </div>
  );
};
