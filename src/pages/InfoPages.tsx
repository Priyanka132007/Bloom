import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { FAQ_ITEMS, STORY_IMAGE } from "../data/catalog";
import { SafeImage } from "../components/common/SafeImage";

export const AboutPage: React.FC = () => (
  <div className="page-wrapper">
    <section className="page-hero">
      <div className="container page-hero-inner">
        <p className="kicker">Our Story · BloomTN</p>
        <h1 className="page-title">Flowers, Feelings &amp; Deliveries.</h1>
        <p className="lead">
          Born as a luxury floral marketplace concept for Tamil Nadu, starting with Coimbatore&apos;s
          beloved neighbourhoods—pairing editorial aesthetics with interactive 5D customization.
        </p>
      </div>
    </section>
    <section className="page-body">
      <div className="container">
        <div className="pdp-grid">
          <div className="prose-wrap">
            <h2>A quieter way to gift flowers.</h2>
            <p>
              BloomTN replaces crowded generic flower grids with generous editorial photography,
              honest florist attribution, and an interactive 360-degree bouquet studio where
              customers shape every stem, ribbon, wrap fold, and handwritten card note before
              placing an order.
            </p>
            <h2>Local craft, transparently presented.</h2>
            <p>
              As a client-side demonstration marketplace, BloomTN clearly distinguishes Approved
              Partner demonstrations, Demo Listings, and Unverified Business Leads so future
              florist onboarding in Coimbatore stays trustworthy from day one.
            </p>
            <div>
              <Link to="/bouquet-studio" className="btn btn-primary">
                Launch 5D Bouquet Studio
              </Link>
            </div>
          </div>
          <div className="img-frame" style={{ aspectRatio: "4 / 5", borderRadius: "var(--radius-lg)" }}>
            <SafeImage src={STORY_IMAGE} alt="BloomTN floral craftsmanship" />
          </div>
        </div>
      </div>
    </section>
  </div>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Get In Touch · Demo Form</p>
          <h1 className="page-title">Contact BloomTN.</h1>
          <p className="lead">
            Questions about florist partnerships in Coimbatore or custom wedding concepts? Send a
            demonstration inquiry below.
          </p>
        </div>
      </section>
      <section className="page-body">
        <div className="container" style={{ maxWidth: 680 }}>
          <div className="surface-card">
            {sent ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", paddingBlock: "1rem" }}>
                <CheckCircle2 size={32} color="var(--color-sage)" />
                <h2 className="font-serif" style={{ fontSize: "2rem", margin: 0 }}>
                  Inquiry Recorded (Demo)
                </h2>
                <p className="secondary" style={{ margin: 0 }}>
                  Thank you, {name || "friend"}. Because this frontend runs client-side without a
                  mail server, no external email was transmitted.
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSent(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="ct-name">Your Name</label>
                    <input
                      id="ct-name"
                      className="input"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ct-email">Email Address</label>
                    <input
                      id="ct-email"
                      type="email"
                      className="input"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="ct-msg">Message</label>
                  <textarea
                    id="ct-msg"
                    className="textarea"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-lg">
                  Submit Demo Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="page-wrapper">
      <section className="page-hero">
        <div className="container page-hero-inner">
          <p className="kicker">Frequently Asked Questions</p>
          <h1 className="page-title">Answers &amp; guidance.</h1>
        </div>
      </section>
      <section className="page-body">
        <div className="container prose-wrap">
          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? "rotate(180deg)" : "none",
                        transition: "transform 220ms ease",
                      }}
                    />
                  </button>
                  {isOpen && <p className="faq-answer">{item.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export const DeliveryInfoPage: React.FC = () => (
  <div className="page-wrapper">
    <section className="page-hero">
      <div className="container page-hero-inner">
        <p className="kicker">Coimbatore Coverage · Demo Schedule</p>
        <h1 className="page-title">Delivery information.</h1>
      </div>
    </section>
    <section className="page-body">
      <div className="container prose-wrap">
        <h2>Initial Launch Zones</h2>
        <p>
          BloomTN models doorstep bouquet hand-delivery across RS Puram, Race Course,
          Gandhipuram, Peelamedu, Saibaba Colony, and Saravanampatti in Coimbatore, Tamil Nadu.
        </p>
        <h2>Sample Delivery Windows</h2>
        <p>
          Morning (9:00 AM – 12:00 PM), Afternoon (12:00 PM – 4:00 PM), and Evening (4:00 PM –
          8:00 PM) demonstration slots are selectable during the 6-step checkout preview.
        </p>
        <h2>Demonstration Fee</h2>
        <p>
          A flat illustrative ₹60 delivery fee is displayed in the simulated checkout summary. No
          real couriers or dispatches are triggered by this client-side SPA.
        </p>
      </div>
    </section>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="page-wrapper">
    <section className="page-hero">
      <div className="container page-hero-inner">
        <p className="kicker">Legal &amp; Storage</p>
        <h1 className="page-title">Privacy policy.</h1>
      </div>
    </section>
    <section className="page-body">
      <div className="container prose-wrap">
        <h2>Local-Only Client Storage</h2>
        <p>
          This demonstration application runs completely inside your web browser. Theme
          preferences, bouquet customizations, wishlisted items, shopping bag contents, and
          simulated order receipts are stored exclusively in your browser&apos;s localStorage and
          are never transmitted to a backend server.
        </p>
        <h2>Shareable Bouquet Links</h2>
        <p>
          When you copy a 360° bouquet review link, the selected flower IDs, wrapping, ribbon,
          shape, lighting mood, and card note are encoded directly inside the URL query string.
        </p>
      </div>
    </section>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="page-wrapper">
    <section className="page-hero">
      <div className="container page-hero-inner">
        <p className="kicker">Demonstration Terms</p>
        <h1 className="page-title">Terms of use.</h1>
      </div>
    </section>
    <section className="page-body">
      <div className="container prose-wrap">
        <h2>Demonstration Marketplace Disclaimer</h2>
        <p>
          BloomTN is presented as an interactive frontend showcase using local sample data. Shop
          listings marked Demo Listing or Unverified Business Lead, stem pricing, reviews, and the
          simulated checkout flow are strictly for preview purposes and do not form binding sales
          contracts or payment transactions.
        </p>
      </div>
    </section>
  </div>
);

export const NotFoundPage: React.FC = () => (
  <section className="notfound-wrap container">
    <p className="kicker">404 · Page Not Found</p>
    <h1 className="display-title">This stem has wandered.</h1>
    <p className="lead" style={{ textAlign: "center" }}>
      Return to the homepage or craft a fresh arrangement inside the 5D Bouquet Studio.
    </p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
      <Link to="/" className="btn btn-primary btn-lg">
        Return Home
      </Link>
      <Link to="/bouquet-studio" className="btn btn-outline btn-lg">
        Open 5D Studio
      </Link>
    </div>
  </section>
);
