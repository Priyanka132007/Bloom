import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Mail, MapPin, Phone, ShoppingBag, Sparkles } from "lucide-react";
import { READY_BOUQUETS } from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";

export const FloristDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { florists, setStudioConfig, addReadyBouquetToCart, showToast } = useBloom();

  const florist = florists.find((f) => f.slug === slug);

  if (!florist) {
    return (
      <section className="notfound-wrap container">
        <p className="kicker">Florist Not Found</p>
        <h1 className="page-title">We couldn&apos;t find that shop.</h1>
        <Link to="/florists" className="btn btn-primary">
          Back to Florist Directory
        </Link>
      </section>
    );
  }

  const availableBouquets = READY_BOUQUETS.filter((b) => florist.bouquetIds.includes(b.id));

  const badgeText =
    florist.verificationStatus === "approved_partner"
      ? "Approved BloomTN Vendor"
      : florist.verificationStatus === "pending_vendor"
      ? "Pending Vendor"
      : florist.verificationStatus === "unverified_lead"
      ? "Unverified Business Lead"
      : "Demonstration Listing";

  const directionsParams = new URLSearchParams({ api: "1" });
  if (typeof florist.latitude === "number" && typeof florist.longitude === "number") {
    directionsParams.set("destination", `${florist.latitude},${florist.longitude}`);
  } else {
    directionsParams.set(
      "destination",
      `${florist.area}, ${florist.district ?? florist.city}, Tamil Nadu`
    );
  }
  if (florist.placeId) {
    directionsParams.set("destination_place_id", florist.placeId);
  }
  const directionsUrl = `https://www.google.com/maps/dir/?${directionsParams.toString()}`;

  const handleCustomizeHere = () => {
    setStudioConfig((prev) => ({
      ...prev,
      floristId: florist.id,
      floristName: florist.shopName,
    }));
    showToast(`Applied ${florist.shopName} stem pricing in Studio`);
    navigate("/bouquet-studio");
  };

  return (
    <div className="page-wrapper">
      <section className="page-hero" style={{ borderBottom: 0, paddingBottom: "1rem" }}>
        <div className="container">
          <Link to="/florists" className="link-underline">
            <ArrowLeft size={14} /> Back to Florists
          </Link>
        </div>
      </section>

      <section className="page-body" style={{ paddingTop: "1rem" }}>
        <div className="container">
          <div className="pdp-grid">
            <div style={{ display: "grid", gap: "1rem" }}>
              <div className="img-frame" style={{ aspectRatio: "4 / 3", borderRadius: "var(--radius-lg)" }}>
                <SafeImage src={florist.image} alt={florist.shopName} />
              </div>
              <div className="img-frame" style={{ aspectRatio: "16 / 9", borderRadius: "var(--radius-md)" }}>
                <SafeImage src={florist.secondaryImage} alt={`${florist.shopName} atelier view`} />
              </div>
            </div>

            <div className="pdp-panel">
              <div>
                <p className="kicker">
                  {badgeText} · {florist.area}, {florist.district ?? florist.city}
                </p>
                <h1 className="page-title" style={{ marginTop: "0.45rem" }}>
                  {florist.shopName}
                </h1>
              </div>

              <p className="lead" style={{ fontSize: "var(--fs-body)" }}>
                {florist.description}
              </p>

              <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start" }}>
                  <MapPin size={17} color="var(--color-rose)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: "var(--fs-sm)" }}>{florist.address}</span>
                </div>
                <div style={{ display: "flex", gap: "0.7rem", alignItems: "center" }}>
                  <Clock size={17} color="var(--color-sage)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--fs-sm)" }}>{florist.hours}</span>
                </div>
                <div style={{ display: "flex", gap: "0.7rem", alignItems: "center" }}>
                  <Phone size={17} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--fs-sm)" }}>{florist.phone}</span>
                </div>
                <div style={{ display: "flex", gap: "0.7rem", alignItems: "center" }}>
                  <Mail size={17} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--fs-sm)" }}>{florist.email}</span>
                </div>
              </div>

              <div>
                <h2 className="font-serif" style={{ fontSize: "1.45rem", fontWeight: 500, margin: "0 0 0.5rem" }}>
                  Specialties &amp; Delivery Zones
                </h2>
                <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: "0 0 0.35rem" }}>
                  <strong>Specialties:</strong> {florist.specialties.join(" · ")}
                </p>
                <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0 }}>
                  <strong>Neighbourhoods:</strong> {florist.deliveryAreas.join(", ")}
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <button type="button" className="btn btn-primary btn-lg" onClick={handleCustomizeHere}>
                  <Sparkles size={16} /> Customize with This Florist
                </button>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-lg"
                >
                  Get Directions
                </a>
              </div>
            </div>
          </div>

          {availableBouquets.length > 0 && (
            <div style={{ marginTop: "4.5rem", borderTop: "1px solid var(--border-hairline)", paddingTop: "3rem" }}>
              <h2 className="section-title" style={{ marginBottom: "2rem" }}>
                Sample Bouquets
              </h2>
              <div className="catalog-grid">
                {availableBouquets.map((b) => (
                  <article key={b.id} className="product-card">
                    <div className="img-frame product-card-media">
                      <SafeImage src={b.image} alt={b.name} />
                    </div>
                    <div className="product-card-head">
                      <h3 className="product-card-title">{b.name}</h3>
                      <span className="tabular-nums" style={{ fontWeight: 600 }}>
                        ₹{b.price}
                      </span>
                    </div>
                    <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0 }}>
                      {b.subtitle}
                    </p>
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
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
