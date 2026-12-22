import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useBloom } from "../../context/BloomContext";
import { REF_BOUQUET_IMAGE } from "../../data/catalog";

export const ShoppingBagDrawer: React.FC = () => {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    cartSubtotal,
    updateCartQty,
    removeCartItem,
  } = useBloom();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  const estimatedDelivery = cartSubtotal === 0 ? 0 : cartSubtotal >= 1200 ? 0 : 79;
  const total = cartSubtotal + estimatedDelivery;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 className="font-serif" style={{ fontSize: "1.65rem", margin: 0, fontWeight: 500 }}>
              Your Shopping Bag
            </h2>
            <span className="muted" style={{ fontSize: "0.78rem" }}>
              Demonstration bag · Saved in localStorage
            </span>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-state" style={{ marginTop: "2rem" }}>
              <ShoppingBag size={28} strokeWidth={1.3} className="muted" />
              <p className="font-serif" style={{ fontSize: "1.35rem", margin: 0 }}>
                Your bag is quiet for now
              </p>
              <p className="secondary" style={{ fontSize: "0.85rem", margin: 0 }}>
                Explore curated bouquets or compose a custom arrangement in our 5D Studio.
              </p>
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", justifyContent: "center" }}>
                <Link
                  to="/bouquets"
                  className="btn btn-outline btn-sm"
                  onClick={() => setCartOpen(false)}
                >
                  Explore Bouquets
                </Link>
                <Link
                  to="/bouquet-studio"
                  className="btn btn-primary btn-sm"
                  onClick={() => setCartOpen(false)}
                >
                  Open Studio
                </Link>
              </div>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.cartItemId} className="bag-item">
                <div className="bag-item-thumb">
                  <img
                    src={item.image || REF_BOUQUET_IMAGE}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bag-item-info">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                    <h3 className="bag-item-title">{item.title}</h3>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.cartItemId)}
                      aria-label={`Remove ${item.title}`}
                      className="muted"
                      style={{ padding: 2 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="bag-item-sub">{item.subtitle}</p>
                  <p className="muted" style={{ fontSize: "0.72rem", margin: 0 }}>
                    {item.kind === "custom" ? "Custom 5D Bouquet" : "Ready-Made"} · {item.floristName}
                  </p>
                  <div className="bag-item-bottom">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.cartItemId, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.cartItemId, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <strong className="tabular-nums" style={{ fontSize: "0.92rem" }}>
                      ₹{item.unitPrice * item.quantity}
                    </strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="tabular-nums">₹{cartSubtotal}</span>
            </div>
            <div className="summary-row">
              <span>Estimated Delivery (Demo)</span>
              <span className="tabular-nums">
                {estimatedDelivery === 0 ? "Free" : `₹${estimatedDelivery}`}
              </span>
            </div>
            <div className="summary-row total">
              <span>Estimated Total</span>
              <span className="tabular-nums">₹{total}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                setCartOpen(false);
                navigate("/checkout");
              }}
            >
              Proceed to Demo Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
