import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { COIMBATORE_AREAS } from "../data/catalog";
import { DemoOrderRecord } from "../types/bloomtn";
import { useBloom } from "../context/BloomContext";

const STEP_LABELS = [
  "1. Customer",
  "2. Address",
  "3. Schedule",
  "4. Florist",
  "5. Review",
  "6. Confirm",
];

const DELIVERY_SLOTS = [
  "Morning · 9:00 AM – 12:00 PM",
  "Afternoon · 12:00 PM – 4:00 PM",
  "Evening · 4:00 PM – 8:00 PM",
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, cartSubtotal, florists, placeDemoOrder } = useBloom();

  const [step, setStep] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city] = useState("Coimbatore");
  const [area, setArea] = useState("RS Puram");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("641002");
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split("T")[0];
  });
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [floristId, setFloristId] = useState(florists[0]?.id ?? "");

  const deliveryFee = cartItems.length > 0 ? 60 : 0;
  const totalAmount = cartSubtotal + deliveryFee;
  const chosenFlorist = florists.find((f) => f.id === floristId) ?? florists[0];

  if (cartItems.length === 0) {
    return (
      <div className="page-wrapper">
        <section className="page-hero">
          <div className="container">
            <p className="kicker">Demonstration Checkout</p>
            <h1 className="page-title">Your shopping bag is empty.</h1>
          </div>
        </section>
        <section className="page-body">
          <div className="container">
            <div className="empty-state">
              <p className="secondary" style={{ margin: 0 }}>
                Add a curated bouquet or craft one inside the 5D Studio before checking out.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <Link to="/bouquets" className="btn btn-primary">
                  Explore Bouquets
                </Link>
                <Link to="/bouquet-studio" className="btn btn-outline">
                  Open 5D Studio
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const handlePlaceDemoOrder = () => {
    const order: DemoOrderRecord = {
      id: `BTN-DEMO-${String(Date.now()).slice(-6)}`,
      createdAt: new Date().toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      customerName: customerName.trim() || "Demo Guest",
      customerEmail: customerEmail.trim() || "guest-demo@bloomtn.example",
      phone: phone.trim() || "+91 00000 00000",
      city,
      area,
      addressLine: addressLine.trim() || "Sample Delivery Address (Demo)",
      pincode: pincode.trim() || "641002",
      deliveryDate,
      deliverySlot,
      floristName: chosenFlorist?.shopName ?? "BloomTN Atelier Studio",
      paymentNote: "Simulated Demo Order — No Real Payment Collected",
      items: cartItems,
      subtotal: cartSubtotal,
      deliveryFee,
      totalAmount,
    };
    placeDemoOrder(order);
    navigate("/order-confirmation");
  };

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">6-Step Simulated Flow · Demonstration Checkout</p>
          <h1 className="page-title">Complete your demo order.</h1>
          <div className="demo-notice" style={{ maxWidth: "70ch" }}>
            <strong>No Real Payment Required:</strong> This checkout runs locally in your browser
            using <code>localStorage</code>. Do not enter credit card or banking credentials.
          </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">
          <div className="checkout-steps" role="tablist" aria-label="Checkout progress">
            {STEP_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={step === idx}
                className={`checkout-step-tab ${step === idx ? "active" : idx < step ? "done" : ""}`}
                onClick={() => idx <= step && setStep(idx)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="checkout-grid">
            <div className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {step === 0 && (
                <>
                  <h2 className="font-serif" style={{ fontSize: "1.85rem", margin: 0 }}>
                    Customer Details
                  </h2>
                  <div className="field">
                    <label htmlFor="co-name">Full Name</label>
                    <input
                      id="co-name"
                      className="input"
                      placeholder="e.g. Ananya Raman"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="co-email">Email</label>
                      <input
                        id="co-email"
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="co-phone">Mobile Number</label>
                      <input
                        id="co-phone"
                        className="input"
                        placeholder="+91 98XXX XXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h2 className="font-serif" style={{ fontSize: "1.85rem", margin: 0 }}>
                    Delivery Address (Coimbatore)
                  </h2>
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="co-area">Neighbourhood</label>
                      <select
                        id="co-area"
                        className="select"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                      >
                        {COIMBATORE_AREAS.filter((a) => a !== "All Areas").map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="co-pin">Pincode</label>
                      <input
                        id="co-pin"
                        className="input"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="co-addr">Street / Door Number (Demo)</label>
                    <textarea
                      id="co-addr"
                      className="textarea"
                      placeholder="Apartment, street name, or landmark..."
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="font-serif" style={{ fontSize: "1.85rem", margin: 0 }}>
                    Preferred Delivery Schedule
                  </h2>
                  <div className="field">
                    <label htmlFor="co-date">Delivery Date</label>
                    <input
                      id="co-date"
                      type="date"
                      className="input"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                    />
                  </div>
                  <div style={{ display: "grid", gap: "0.6rem" }}>
                    <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--text-secondary)" }}>
                      Time Slot
                    </span>
                    {DELIVERY_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`studio-option-btn ${deliverySlot === slot ? "active" : ""}`}
                        onClick={() => setDeliverySlot(slot)}
                      >
                        <strong style={{ fontSize: "var(--fs-sm)" }}>{slot}</strong>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="font-serif" style={{ fontSize: "1.85rem", margin: 0 }}>
                    Select Fulfillment Florist (Demo)
                  </h2>
                  <div style={{ display: "grid", gap: "0.65rem" }}>
                    {florists.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`studio-option-btn ${floristId === f.id ? "active" : ""}`}
                        onClick={() => setFloristId(f.id)}
                      >
                        <span className="studio-option-row">
                          <strong style={{ fontSize: "var(--fs-sm)" }}>{f.shopName}</strong>
                          <span className="muted" style={{ fontSize: "11px" }}>
                            {f.area}
                          </span>
                        </span>
                        <span className="muted" style={{ fontSize: "11px" }}>
                          {f.verificationStatus === "approved_partner"
                            ? "Approved Partner (Demo)"
                            : f.verificationStatus === "unverified_lead"
                            ? "Unverified Business Lead"
                            : "Demo Listing"}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 className="font-serif" style={{ fontSize: "1.85rem", margin: 0 }}>
                    Review Order Details
                  </h2>
                  <div className="spec-list">
                    <div className="spec-row">
                      <span className="muted">Customer</span>
                      <strong>{customerName || "Demo Guest"}</strong>
                    </div>
                    <div className="spec-row">
                      <span className="muted">Delivery Area</span>
                      <span>
                        {area}, {city} {pincode}
                      </span>
                    </div>
                    <div className="spec-row">
                      <span className="muted">Schedule</span>
                      <span>
                        {deliveryDate} · {deliverySlot}
                      </span>
                    </div>
                    <div className="spec-row">
                      <span className="muted">Florist</span>
                      <strong>{chosenFlorist?.shopName}</strong>
                    </div>
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <CheckCircle2 size={32} color="var(--color-sage)" />
                  <h2 className="font-serif" style={{ fontSize: "1.95rem", margin: 0 }}>
                    Ready to Confirm Simulated Order
                  </h2>
                  <p className="secondary" style={{ margin: 0 }}>
                    Clicking below saves a demonstration receipt to your browser history and
                    empties your shopping bag. No card details are requested or charged.
                  </p>
                </>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid var(--border-hairline)",
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  <ArrowLeft size={15} /> Back
                </button>

                {step < 5 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setStep((s) => Math.min(5, s + 1))}
                  >
                    Continue <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sage btn-lg"
                    onClick={handlePlaceDemoOrder}
                  >
                    Place Demo Order · ₹{totalAmount}
                  </button>
                )}
              </div>
            </div>

            {/* Order Summary Column */}
            <aside className="surface-card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 className="font-serif" style={{ fontSize: "1.6rem", margin: 0 }}>
                Order Summary
              </h2>
              <div className="spec-list">
                {cartItems.map((item) => (
                  <div key={item.cartItemId} className="spec-row" style={{ fontSize: "var(--fs-xs)" }}>
                    <span>
                      {item.quantity}× {item.title}
                    </span>
                    <span className="tabular-nums">₹{item.unitPrice * item.quantity}</span>
                  </div>
                ))}
                <div className="spec-row">
                  <span className="muted">Subtotal</span>
                  <span className="tabular-nums">₹{cartSubtotal}</span>
                </div>
                <div className="spec-row">
                  <span className="muted">Delivery (Demo)</span>
                  <span className="tabular-nums">₹{deliveryFee}</span>
                </div>
                <div className="spec-row" style={{ borderBottom: 0 }}>
                  <strong>Total</strong>
                  <strong className="font-serif tabular-nums" style={{ fontSize: "1.75rem" }}>
                    ₹{totalAmount}
                  </strong>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
