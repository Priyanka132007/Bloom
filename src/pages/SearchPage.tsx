import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { GARDEN_COLLECTIONS, READY_BOUQUETS } from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";

export const SearchPage: React.FC = () => {
  const { florists } = useBloom();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const flowers = useMemo(
    () =>
      GARDEN_COLLECTIONS.filter(
        (f) => !q || f.name.toLowerCase().includes(q) || f.shortDesc.toLowerCase().includes(q)
      ),
    [q]
  );

  const bouquets = useMemo(
    () =>
      READY_BOUQUETS.filter(
        (b) =>
          !q ||
          b.name.toLowerCase().includes(q) ||
          b.occasion.toLowerCase().includes(q) ||
          b.primaryColor.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q)
      ),
    [q]
  );

  const matchingFlorists = useMemo(
    () =>
      florists.filter(
        (f) =>
          !q ||
          f.shopName.toLowerCase().includes(q) ||
          f.area.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q)
      ),
    [florists, q]
  );

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Unified Discovery</p>
          <h1 className="page-title">Search BloomTN.</h1>
          <div style={{ position: "relative", maxWidth: 560, marginTop: "0.75rem" }}>
            <input
              type="search"
              className="input"
              placeholder="Search roses, peonies, anniversary, RS Puram..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: "2.65rem", minHeight: 52 }}
              autoFocus
            />
            <Search
              size={18}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "0.95rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
          <div>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", margin: "0 0 1.25rem" }}>
              Flowers ({flowers.length})
            </h2>
            <div className="garden-grid">
              {flowers.slice(0, 6).map((f) => (
                <article key={f.slug} className="garden-panel">
                  <Link to={`/flowers/${f.slug}`} className="img-frame garden-panel-img">
                    <SafeImage src={f.image} alt={f.name} />
                  </Link>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <h3 className="font-serif" style={{ fontSize: "1.4rem", margin: 0 }}>
                      <Link to={`/flowers/${f.slug}`}>{f.name}</Link>
                    </h3>
                    <Link to={`/flowers/${f.slug}`} className="link-underline">
                      View <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "2.5rem" }}>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", margin: "0 0 1.25rem" }}>
              Bouquets ({bouquets.length})
            </h2>
            <div className="catalog-grid">
              {bouquets.slice(0, 6).map((b) => (
                <article key={b.id} className="product-card">
                  <div className="img-frame product-card-media">
                    <SafeImage src={b.image} alt={b.name} />
                  </div>
                  <div className="product-card-head">
                    <h3 className="product-card-title">{b.name}</h3>
                    <span className="tabular-nums">₹{b.price}</span>
                  </div>
                  <Link to="/bouquets" className="link-underline">
                    Browse Catalog <ArrowRight size={13} />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "2.5rem" }}>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", margin: "0 0 1.25rem" }}>
              Coimbatore Florists ({matchingFlorists.length})
            </h2>
            <div className="florist-grid">
              {matchingFlorists.map((f) => (
                <div key={f.id} className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <h3 className="font-serif" style={{ fontSize: "1.45rem", margin: 0 }}>
                    <Link to={`/florists/${f.slug}`}>{f.shopName}</Link>
                  </h3>
                  <span className="muted" style={{ fontSize: "var(--fs-xs)" }}>
                    {f.area}, {f.city}
                  </span>
                  <Link to={`/florists/${f.slug}`} className="link-underline">
                    View Shop <ArrowRight size={13} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
