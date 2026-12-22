import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useBloom } from "../context/BloomContext";

export const OrderConfirmationPage: React.FC = () => {
  const { lastOrder } = useBloom();

  if (!lastOrder) {
    return (
      <section className="notfound-wrap container">
        <p className="kicker">No Recent Demo Order</p>
        <h1 className="page-title">Begin your next bouquet.</h1>
        <Link to="/bouquets" className="btn btn-primary">
          Explore Bouquets
        </Link>
      </section>
    );
  }

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <CheckCircle2 size={36} color="var(--color-sage)" />
          <p className="kicker">Simulated Receipt · {lastOrder.id}</p>
          <h1 className="page-title">Your demo order is recorded.</h1>
          <p className="lead">{lastOrder.paymentNote}</p>
        </div>
      </section>

      <section className="page-body">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="spec-list">
              <div className="spec-row">
                <span className="muted">Order ID</span>
                <strong className="tabular-nums">{lastOrder.id}</strong>
              </div>
              <div className="spec-row">
                <span className="muted">Placed On</span>
                <span>{lastOrder.createdAt}</span>
              </div>
              <div className="spec-row">
                <span className="muted">Recipient</span>
                <strong>{lastOrder.customerName}</strong>
              </div>
              <div className="spec-row">
                <span className="muted">Address</span>
                <span>
                  {lastOrder.addressLine}, {lastOrder.area}, {lastOrder.city} {lastOrder.pincode}
                </span>
              </div>
              <div className="spec-row">
                <span className="muted">Delivery Slot</span>
                <span>
                  {lastOrder.deliveryDate} · {lastOrder.deliverySlot}
                </span>
              </div>
              <div className="spec-row">
                <span className="muted">Florist</span>
                <strong>{lastOrder.floristName}</strong>
              </div>
            </div>

            <div>
              <h2 className="font-serif" style={{ fontSize: "1.5rem", margin: "0 0 0.75rem" }}>
                Arrangements
              </h2>
              <div className="spec-list">
                {lastOrder.items.map((item) => (
                  <div key={item.cartItemId} className="spec-row">
                    <span>
                      {item.quantity}× {item.title}
                    </span>
                    <span className="tabular-nums">₹{item.unitPrice * item.quantity}</span>
                  </div>
                ))}
                <div className="spec-row" style={{ borderBottom: 0 }}>
                  <strong>Demo Total</strong>
                  <strong className="font-serif tabular-nums" style={{ fontSize: "1.9rem" }}>
                    ₹{lastOrder.totalAmount}
                  </strong>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <Link to="/account" className="btn btn-primary">
                View Order History
              </Link>
              <Link to="/" className="btn btn-outline">
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
