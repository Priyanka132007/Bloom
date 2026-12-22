import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useBloom } from "../../context/BloomContext";

export const SiteFooter: React.FC = () => {
  const { showToast } = useBloom();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast("Subscribed to BloomTN seasonal letters (demo)");
    setEmail("");
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="footer-brand">BLOOMTN</h3>
            <p className="footer-tagline">Flowers, Feelings &amp; Deliveries.</p>
            <p className="footer-copy">
              A luxury editorial flower marketplace and interactive 5D Bouquet Studio
              crafted for Coimbatore and Tamil Nadu. All prices, florist listings, and
              checkout steps shown here run with local demonstration data.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul className="footer-links">
              <li><Link to="/flowers">Flower Garden</Link></li>
              <li><Link to="/bouquets">Ready-Made Bouquets</Link></li>
              <li><Link to="/bouquet-studio">5D Bouquet Studio</Link></li>
              <li><Link to="/bouquet-review">Bouquet Review</Link></li>
              <li><Link to="/florists">Coimbatore Florists</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Atelier &amp; Care</h4>
            <ul className="footer-links">
              <li><Link to="/about">About BloomTN</Link></li>
              <li><Link to="/delivery-information">Delivery Information</Link></li>
              <li><Link to="/faq">Frequently Asked</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/account">Account &amp; Saved Designs</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Seasonal Letters</h4>
            <form onSubmit={handleSubscribe} className="footer-newsletter">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BloomTN · Demonstration Frontend</span>
          <div className="footer-legal">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/search">Search</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
