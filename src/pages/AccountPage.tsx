import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, Sparkles, Trash2 } from "lucide-react";
import { useBloom } from "../context/BloomContext";

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { savedDesigns, deleteSavedDesign, setStudioConfig, orders, wishlistIds } = useBloom();

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Browser Session Profile · Demonstration Account</p>
          <h1 className="page-title">Your BloomTN atelier.</h1>
          <p className="lead">
            Saved custom bouquets, wishlisted favorites ({wishlistIds.length}), and simulated
            orders persist cleanly inside your browser&apos;s localStorage.
          </p>
        </div>
      </section>

      <section className="page-body">
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "4rem" }}>
          <div>
            <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.5rem" }}>
              Saved Bouquet Designs ({savedDesigns.length})
            </h2>

            {savedDesigns.length === 0 ? (
              <div className="empty-state">
                <Sparkles size={28} color="var(--color-rose)" />
                <p className="secondary" style={{ margin: 0 }}>
                  You haven&apos;t saved a custom bouquet yet.
                </p>
                <Link to="/bouquet-studio" className="btn btn-primary">
                  Open 5D Studio
                </Link>
              </div>
            ) : (
              <div className="saved-grid">
                {savedDesigns.map((d) => (
                  <div key={d.id} className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                      <h3 className="font-serif" style={{ fontSize: "1.6rem", margin: 0 }}>
                        {d.config.name}
                      </h3>
                      <strong className="tabular-nums">₹{d.totalEstimate}</strong>
                    </div>
                    <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0 }}>
                      Saved {d.savedAt} · {d.config.floristName}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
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
                        onClick={() => {
                          setStudioConfig(d.config);
                          navigate("/bouquet-review");
                        }}
                      >
                        <Eye size={14} /> Review 360°
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => deleteSavedDesign(d.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "3rem" }}>
            <h2 className="section-title" style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.5rem" }}>
              Demo Order History ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div className="empty-state">
                <p className="secondary" style={{ margin: 0 }}>
                  Completed simulated checkouts will appear here with itemized receipts.
                </p>
                <Link to="/bouquets" className="btn btn-outline">
                  Browse Bouquets
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {orders.map((order) => (
                  <div key={order.id} className="surface-card">
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <div>
                        <strong className="tabular-nums">{order.id}</strong>
                        <span className="muted" style={{ fontSize: "var(--fs-xs)", display: "block" }}>
                          {order.createdAt} · {order.floristName}
                        </span>
                      </div>
                      <strong className="font-serif tabular-nums" style={{ fontSize: "1.6rem" }}>
                        ₹{order.totalAmount}
                      </strong>
                    </div>
                    <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0 }}>
                      {order.items.map((i) => `${i.quantity}× ${i.title}`).join(" · ")}
                    </p>
                    <p className="muted" style={{ fontSize: "11px", margin: "0.45rem 0 0" }}>
                      {order.paymentNote} · Scheduled {order.deliveryDate} ({order.area})
                    </p>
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
