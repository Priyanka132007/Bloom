import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Sparkles, X } from "lucide-react";
import { ALL_COLLECTIONS, OCCASIONS, READY_BOUQUETS } from "../data/catalog";
import { CollectionName, OccasionName, ReadyBouquet } from "../types/bloomtn";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";

type SortMode = "featured" | "new" | "price-asc" | "price-desc";
type PriceFilter = "all" | "under-850" | "850-1100" | "over-1100";
const COLOR_FILTERS = ["All", "Pink", "Red", "White", "Yellow", "Peach", "Mixed"] as const;

export const BouquetsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    addReadyBouquetToCart,
    loadReadyBouquetIntoStudio,
    wishlistIds,
    toggleWishlist,
  } = useBloom();

  const [occasion, setOccasion] = useState<OccasionName | "All">("All");
  const [collection, setCollection] = useState<CollectionName | "All">("All");
  const [color, setColor] = useState<(typeof COLOR_FILTERS)[number]>("All");
  const [priceRange, setPriceRange] = useState<PriceFilter>("all");
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [detailBouquet, setDetailBouquet] = useState<ReadyBouquet | null>(null);

  useEffect(() => {
    if (!detailBouquet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailBouquet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailBouquet]);

  const filtered = useMemo(() => {
    let list = READY_BOUQUETS.filter((b) => {
      if (occasion !== "All" && b.occasion !== occasion) return false;
      if (collection !== "All" && b.collection !== collection) return false;
      if (color !== "All" && b.primaryColor !== color) return false;
      if (priceRange === "under-850" && b.price >= 850) return false;
      if (priceRange === "850-1100" && (b.price < 850 || b.price > 1100)) return false;
      if (priceRange === "over-1100" && b.price <= 1100) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "featured") return a.featuredRank - b.featuredRank;
      if (sortBy === "new") return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      if (sortBy === "price-asc") return a.price - b.price;
      return b.price - a.price;
    });
    return list;
  }, [occasion, collection, color, priceRange, sortBy]);

  const handleCustomize = (bouquet: ReadyBouquet) => {
    loadReadyBouquetIntoStudio(bouquet);
    setDetailBouquet(null);
    navigate("/bouquet-studio");
  };

  const resetFilters = () => {
    setOccasion("All");
    setCollection("All");
    setColor("All");
    setPriceRange("all");
    setSortBy("featured");
  };

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Signature Catalog · Ready-Made Bouquets</p>
          <h1 className="page-title">Curated bouquets, ready to tailor.</h1>
          <p className="lead">
            Select a ready-made demonstration arrangement as-is or load its exact stems, wrapping
            paper, and satin bow straight into our interactive 5D Bouquet Studio.
          </p>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          {/* Filter Toolbar */}
          <div className="filter-bar">
            <div className="filter-controls-row">
              <div className="field">
                <label htmlFor="flt-occasion">Occasion</label>
                <select
                  id="flt-occasion"
                  className="select"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value as OccasionName | "All")}
                >
                  <option value="All">All Occasions</option>
                  {OCCASIONS.map((o) => (
                    <option key={o.name} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="flt-collection">Flower Type</label>
                <select
                  id="flt-collection"
                  className="select"
                  value={collection}
                  onChange={(e) => setCollection(e.target.value as CollectionName | "All")}
                >
                  <option value="All">All Flowers</option>
                  {ALL_COLLECTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="flt-color">Colour</label>
                <select
                  id="flt-color"
                  className="select"
                  value={color}
                  onChange={(e) => setColor(e.target.value as (typeof COLOR_FILTERS)[number])}
                >
                  {COLOR_FILTERS.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? "All Colours" : c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="flt-price">Price Range</label>
                <select
                  id="flt-price"
                  className="select"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as PriceFilter)}
                >
                  <option value="all">All Prices</option>
                  <option value="under-850">Under ₹850</option>
                  <option value="850-1100">₹850 – ₹1,100</option>
                  <option value="over-1100">Above ₹1,100</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="flt-sort">Sort By</label>
                <select
                  id="flt-sort"
                  className="select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                >
                  <option value="featured">Featured</option>
                  <option value="new">New Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <span className="muted" style={{ fontSize: "var(--fs-xs)" }}>
                Showing {filtered.length} of {READY_BOUQUETS.length} demonstration bouquets
              </span>
              <button type="button" className="link-underline" onClick={resetFilters}>
                Reset Filters
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h2 className="font-serif" style={{ fontSize: "1.8rem", margin: 0 }}>
                No bouquets match those filters.
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                Clear a filter or craft your exact arrangement in the 5D Studio.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Show All Bouquets
              </button>
            </div>
          ) : (
            <div className="catalog-grid">
              {filtered.map((bouquet) => {
                const wished = wishlistIds.includes(bouquet.id);
                return (
                  <article key={bouquet.id} className="product-card">
                    <div className="img-frame product-card-media">
                      <button
                        type="button"
                        onClick={() => setDetailBouquet(bouquet)}
                        style={{ width: "100%", height: "100%", display: "block" }}
                        aria-label={`Inspect ${bouquet.name}`}
                      >
                        <SafeImage src={bouquet.image} alt={bouquet.name} />
                      </button>

                      <button
                        type="button"
                        className={`product-card-wish ${wished ? "active" : ""}`}
                        onClick={() => toggleWishlist(bouquet.id)}
                        aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
                      >
                        <Heart size={16} fill={wished ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <div className="meta-line">
                      <span>{bouquet.occasion}</span>
                      <span>·</span>
                      <span>{bouquet.primaryColor}</span>
                      {bouquet.isNew && (
                        <>
                          <span>·</span>
                          <span style={{ color: "var(--text-accent)", fontWeight: 600 }}>
                            New Arrival
                          </span>
                        </>
                      )}
                    </div>

                    <div className="product-card-head">
                      <h2 className="product-card-title">
                        <button
                          type="button"
                          onClick={() => setDetailBouquet(bouquet)}
                          style={{ textAlign: "left" }}
                        >
                          {bouquet.name}
                        </button>
                      </h2>
                      <span
                        className="tabular-nums"
                        style={{ fontSize: "1rem", fontWeight: 600, whiteSpace: "nowrap" }}
                      >
                        ₹{bouquet.price}
                      </span>
                    </div>

                    <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0 }}>
                      {bouquet.subtitle}
                    </p>

                    <div className="product-card-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => addReadyBouquetToCart(bouquet)}
                      >
                        <ShoppingBag size={14} /> Add to Bag
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleCustomize(bouquet)}
                      >
                        <Sparkles size={14} /> Customize in 3D
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDetailBouquet(bouquet)}
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bouquet Details Modal */}
      {detailBouquet && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bouquet-modal-title"
          onClick={() => setDetailBouquet(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setDetailBouquet(null)}
              aria-label="Close bouquet details"
            >
              <X size={18} />
            </button>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              }}
            >
              <div className="img-frame" style={{ minHeight: 340 }}>
                <SafeImage src={detailBouquet.image} alt={detailBouquet.name} />
              </div>

              <div
                style={{
                  padding: "2rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.1rem",
                }}
              >
                <p className="kicker">
                  {detailBouquet.occasion} · {detailBouquet.collection}
                </p>
                <h2
                  id="bouquet-modal-title"
                  className="font-serif"
                  style={{ fontSize: "2.1rem", fontWeight: 500, margin: 0, lineHeight: 1.08 }}
                >
                  {detailBouquet.name}
                </h2>
                <p
                  className="font-serif tabular-nums"
                  style={{ fontSize: "1.8rem", fontWeight: 600, margin: 0 }}
                >
                  ₹{detailBouquet.price}{" "}
                  <span className="muted" style={{ fontFamily: "var(--font-sans)", fontSize: "var(--fs-xs)", fontWeight: 400 }}>
                    demo estimate
                  </span>
                </p>
                <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0, lineHeight: 1.65 }}>
                  {detailBouquet.description}
                </p>
                <div className="demo-notice">
                  <strong>Composition:</strong> {detailBouquet.stemsSummary}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginTop: "auto" }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      addReadyBouquetToCart(detailBouquet);
                      setDetailBouquet(null);
                    }}
                  >
                    <ShoppingBag size={15} /> Add to Bag
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-block"
                    onClick={() => handleCustomize(detailBouquet)}
                  >
                    <Sparkles size={15} /> Customize in 5D Studio
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
