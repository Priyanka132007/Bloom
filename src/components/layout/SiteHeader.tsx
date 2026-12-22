import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Flower2,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from "lucide-react";
import { useBloom } from "../../context/BloomContext";

export const SiteHeader: React.FC = () => {
  const { theme, toggleTheme, cartCount, wishlistIds, setCartOpen } = useBloom();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/flowers", label: "Flower Garden" },
    { to: "/bouquets", label: "Bouquets" },
    { to: "/bouquet-studio", label: "Bouquet Studio" },
    { to: "/florists", label: "Florists" },
  ];

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""} ${!isHome ? "solid" : ""}`}>
        <div className="header-inner">
          <Link to="/" className="brand-mark" aria-label="BloomTN Home">
            <Flower2 className="brand-dot-svg" strokeWidth={1.6} aria-hidden="true" />
            <span>BLOOMTN</span>
          </Link>

          <nav className="primary-nav" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <Link to="/search" className="icon-action" aria-label="Search BloomTN" title="Search">
              <Search size={18} strokeWidth={1.7} />
            </Link>

            <Link
              to="/wishlist"
              className="icon-action header-desktop-only"
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              title="Wishlist"
            >
              <Heart size={18} strokeWidth={1.7} />
              {wishlistIds.length > 0 && (
                <span className="icon-action-badge">{wishlistIds.length}</span>
              )}
            </Link>

            <Link
              to="/account"
              className="icon-action header-desktop-only"
              aria-label="My Account & Saved Designs"
              title="Account"
            >
              <User size={18} strokeWidth={1.7} />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="icon-action"
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
              title={theme === "light" ? "Dark theme" : "Light theme"}
            >
              {theme === "light" ? <Moon size={18} strokeWidth={1.7} /> : <Sun size={18} strokeWidth={1.7} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="icon-action"
              aria-label={`Open shopping bag (${cartCount} items)`}
              title="Shopping Bag"
            >
              <ShoppingBag size={18} strokeWidth={1.7} />
              {cartCount > 0 && <span className="icon-action-badge">{cartCount}</span>}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="icon-action mobile-menu-btn"
              aria-label="Open menu"
            >
              <Menu size={20} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav-overlay" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div className="mobile-nav-top">
            <Link to="/" className="brand-mark" onClick={() => setMobileOpen(false)}>
              <Flower2 className="brand-dot-svg" strokeWidth={1.6} />
              <span>BLOOMTN</span>
            </Link>
            <button
              type="button"
              className="icon-action"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          <div className="mobile-nav-links">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="mobile-nav-link"
                onClick={() => setMobileOpen(false)}
              >
                <span>{item.label}</span>
                <ArrowRight size={18} strokeWidth={1.4} />
              </Link>
            ))}
            <Link
              to="/bouquet-review"
              className="mobile-nav-link"
              onClick={() => setMobileOpen(false)}
            >
              <span>Bouquet Review</span>
              <ArrowRight size={18} strokeWidth={1.4} />
            </Link>
          </div>

          <div className="mobile-nav-footer">
            <Link to="/wishlist" className="btn btn-outline" onClick={() => setMobileOpen(false)}>
              <Heart size={15} />
              Wishlist ({wishlistIds.length})
            </Link>
            <Link to="/account" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
              <User size={15} />
              Account
            </Link>
          </div>
        </div>
      )}
    </>
  );
};
