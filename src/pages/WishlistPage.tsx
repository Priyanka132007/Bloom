import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { READY_BOUQUETS } from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";

export const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    wishlistIds,
    toggleWishlist,
    addReadyBouquetToCart,
    savedDesigns,
    deleteSavedDesign,
    setStudioConfig,
  } = useBloom();

  const savedBouquets = READY_BOUQUETS.filter((b) => wishlistIds.includes(b.id));

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Saved Locally · Wishlist &amp; Custom Designs</p>
          <h1 className="page-title">Your saved blooms.</h1>
        </div>
      </section>

      <section className="page-body">
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "4rem" }}>
          <div>
            <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.75rem" }}>
              Wishlisted Bouquets ({savedBouquets.length})
            </h2>

            {savedBouquets.length === 0 ? (
              <div className="empty-state">
                <Heart size={28} color="var(--color-rose)" />
                <p className="secondary" style={{ margin: 0 }}>
                  Tap the heart icon on any ready-made bouquet to save it here.
                </p>
                <Link to="/bouquets" className="btn btn-primary">
                  Explore Bouquets
                </Link>
              </div>
            ) : (
              <div className="catalog-grid">
                {savedBouquets.map((b) => (
                  <article key={b.id} className="product-card">
                    <div className="img-frame product-card-media">
                      <SafeImage src={b.image} alt={b.name} />
                      <button
                        type="button"
                        className="product-card-wish active"
                        onClick={() => toggleWishlist(b.id)}
                        aria-label="Remove from wishlist"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                    <div className="product-card-head">
                      <h3 className="product-card-title">{b.name}</h3>
                      <span className="tabular-nums" style={{ fontWeight: 600 }}>
                        ₹{b.price}
                      </span>
                    </div>
                    <div className="product-card-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => addReadyBouquetToCart(b)}
                      >
                        <ShoppingBag size={14} /> Add to Bag
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "3rem" }}>
            <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.75rem" }}>
              Saved 5D Studio Designs ({savedDesigns.length})
            </h2>

            {savedDesigns.length === 0 ? (
              <div className="empty-state">
                <Sparkles size={28} color="var(--color-sage)" />
                <p className="secondary" style={{ margin: 0 }}>
                  Save any arrangement inside the 5D Studio to revisit or share later.
                </p>
                <Link to="/bouquet-studio" className="btn btn-sage">
                  Open 5D Studio
                </Link>
              </div>
            ) : (
              <div className="saved-grid">
                {savedDesigns.map((d) => (
                  <div key={d.id} className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                      <h3 className="font-serif" style={{ fontSize: "1.55rem", margin: 0 }}>
                        {d.config.name}
                      </h3>
                      <span className="tabular-nums" style={{ fontWeight: 600 }}>
                        ₹{d.totalEstimate}
                      </span>
                    </div>
                    <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0 }}>
                      Saved {d.savedAt} · {d.config.flowers.reduce((s, f) => s + f.quantity, 0)}{" "}
                      stems
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setStudioConfig(d.config);
                          navigate("/bouquet-studio");
                        }}
                      >
                        Load in Studio
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => deleteSavedDesign(d.id)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
