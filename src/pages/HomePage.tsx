import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, ShoppingBag } from "lucide-react";
import {
  GARDEN_COLLECTIONS,
  HERO_IMAGE,
  READY_BOUQUETS,
  STORY_IMAGE,
  TESTIMONIALS,
} from "../data/catalog";
import { useBloom } from "../context/BloomContext";
import { BotanicalContourCanvas } from "../webgl/BotanicalContourCanvas";
import { FloatingPetalsCanvas } from "../webgl/FloatingPetalsCanvas";
import { SafeImage } from "../components/common/SafeImage";
import { BouquetCanvas3D } from "../components/studio/BouquetCanvas3D";

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const {
    theme,
    studioConfig,
    florists,
    wishlistIds,
    toggleWishlist,
    addReadyBouquetToCart,
    loadReadyBouquetIntoStudio,
  } = useBloom();

  const pageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const gardenTrackRef = useRef<HTMLDivElement | null>(null);
  const testimonialTrackRef = useRef<HTMLDivElement | null>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});

  // GSAP ScrollTrigger staggered editorial reveals
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-block").forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 9).toFixed(2);
    const ry = (px * 11).toFixed(2);
    const sx = (-px * 26).toFixed(0);
    const sy = (-py * 24 + 26).toFixed(0);
    setTiltStyle({
      transform: `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(12px)`,
      boxShadow: `${sx}px ${sy}px 70px rgba(41, 39, 37, 0.22)`,
    });
  };

  const handleHeroPointerLeave = () => {
    setTiltStyle({
      transform: "rotateX(0deg) rotateY(0deg) translateZ(0px)",
    });
  };

  const scrollTrack = (ref: React.RefObject<HTMLDivElement | null>, delta: number) => {
    ref.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const featuredBouquets = READY_BOUQUETS.slice(0, 3);
  const featuredFlorists = florists.slice(0, 3);

  return (
    <div ref={pageRef}>
      {/* SCENE 01 — HERO */}
      <section id="home" className="hero-scene" aria-label="BloomTN Hero">
        <div className="hero-webgl-bg">
          <BotanicalContourCanvas theme={theme} />
        </div>
        <div className="hero-petals-bg">
          <FloatingPetalsCanvas count={16} />
        </div>

        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="kicker hero-stagger">BloomTN — The Art of Flowers</p>
            <h1 className="hero-heading hero-stagger">
              Make Every
              <br />
              Moment <em>Bloom.</em>
            </h1>
            <p className="hero-desc hero-stagger">
              Discover extraordinary flowers, thoughtful bouquets, and local Coimbatore
              florists who turn meaningful moments into unforgettable memories.
            </p>
            <div className="hero-ctas hero-stagger">
              <Link to="/flowers" className="btn btn-primary btn-lg">
                Explore Flowers
                <ArrowRight size={17} />
              </Link>
              <Link to="/bouquet-studio" className="btn btn-outline btn-lg">
                Create Your Bouquet
              </Link>
            </div>
            <div className="hero-footnote hero-stagger">
              <span>5D Interactive Studio</span>
              <span aria-hidden="true">·</span>
              <span>Coimbatore Launch Edition</span>
              <span aria-hidden="true">·</span>
              <span>Demonstration Storefront</span>
            </div>
          </div>

          <div
            className="hero-visual-stage hero-stagger"
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={handleHeroPointerLeave}
          >
            <div ref={tiltRef} className="hero-tilt-card" style={tiltStyle}>
              <img
                src={HERO_IMAGE}
                alt="Hand-tied luxury blush and ivory bouquet from BloomTN"
                loading="eager"
                referrerPolicy="no-referrer"
              />
              <div className="hero-tilt-scrim" aria-hidden="true" />
              <div className="hero-tilt-caption">
                <div>
                  <strong>The Atelier Edit</strong>
                  <span>Lilies, garden roses &amp; silk satin</span>
                </div>
                <Link to="/bouquet-studio" className="btn btn-primary btn-sm">
                  Customize
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 02 — BRAND STORY */}
      <section className="editorial-section alt" aria-label="Brand Story">
        <div className="container story-grid reveal-block">
          <SafeImage
            src={STORY_IMAGE}
            alt="Artisan florist hands tying blush roses and white lilies with satin ribbon"
            className="story-image"
          />

          <div className="story-content">
            <p className="kicker">Our Philosophy</p>
            <h2 className="section-title">
              Flowers say what words cannot.
            </h2>
            <p className="lead">
              BloomTN reimagines how Tamil Nadu gifts flowers. Rather than rushing through
              crowded catalog grids, every arrangement begins with touch, proportion, scent,
              and thoughtful local craftsmanship.
            </p>
            <blockquote className="story-quote">
              &ldquo;Every stem carries a quiet gesture—whether whispered in blush ivory or
              declared in deep crimson velvet.&rdquo;
            </blockquote>
            <div className="story-metrics">
              <div>
                <div className="story-metric-value">12</div>
                <div className="story-metric-label">Flower collections in our garden</div>
              </div>
              <div>
                <div className="story-metric-value">360°</div>
                <div className="story-metric-label">Interactive 3D bouquet studio</div>
              </div>
              <div>
                <div className="story-metric-value">CBE</div>
                <div className="story-metric-label">Coimbatore launch neighborhoods</div>
              </div>
            </div>
            <div>
              <Link to="/about" className="link-underline">
                Read the BloomTN story
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 03 — FLOWER GARDEN (HORIZONTAL SCROLL) */}
      <section className="editorial-section" aria-label="Flower Garden">
        <div className="container section-header-row reveal-block">
          <div>
            <p className="kicker">The Flower Garden</p>
            <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
              Twelve botanical collections
            </h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              className="btn-icon bordered"
              onClick={() => scrollTrack(gardenTrackRef, -340)}
              aria-label="Scroll garden left"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="btn-icon bordered"
              onClick={() => scrollTrack(gardenTrackRef, 340)}
              aria-label="Scroll garden right"
            >
              <ChevronRight size={18} />
            </button>
            <Link to="/flowers" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>
        </div>

        <div ref={gardenTrackRef} className="garden-track-wrapper">
          <div className="garden-track">
            {GARDEN_COLLECTIONS.map((item) => (
              <Link
                key={item.slug}
                to={`/flowers/${item.slug}`}
                className="garden-card"
              >
                <SafeImage
                  src={item.image}
                  alt={`${item.name} botanical collection`}
                  className="garden-card-img"
                />
                <div className="meta-line">
                  <span className="garden-card-index">{item.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>From ₹{item.stemPrice} / {item.unitLabel} (demo)</span>
                </div>
                <h3 className="garden-card-title">{item.name}</h3>
                <p className="garden-card-desc">{item.shortDesc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE 04 — READY-MADE BOUQUETS */}
      <section className="editorial-section alt" aria-label="Ready-Made Bouquets">
        <div className="container">
          <div className="section-header-row reveal-block">
            <div>
              <p className="kicker">Ready-Made Arrangements</p>
              <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
                Arranged with feeling.
              </h2>
            </div>
            <Link to="/bouquets" className="link-underline">
              Explore all 9 bouquets
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="bouquet-editorial-grid reveal-block">
            {featuredBouquets.map((bouquet) => {
              const wished = wishlistIds.includes(bouquet.id);
              return (
                <article key={bouquet.id} className="bouquet-editorial-item">
                  <div className="product-card-media bouquet-editorial-img">
                    <img
                      src={bouquet.image}
                      alt={bouquet.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => toggleWishlist(bouquet.id)}
                      aria-label={`Save ${bouquet.name} to wishlist`}
                      className={`product-card-wish ${wished ? "active" : ""}`}
                    >
                      <Heart size={16} fill={wished ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="meta-line">
                    <span>{bouquet.occasion}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bouquet.collection}</span>
                  </div>
                  <div className="bouquet-editorial-meta">
                    <h3>{bouquet.name}</h3>
                    <span className="bouquet-price">₹{bouquet.price}</span>
                  </div>
                  <p className="secondary" style={{ margin: 0, fontSize: "0.88rem" }}>
                    {bouquet.subtitle}
                  </p>
                  <div className="bouquet-editorial-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => addReadyBouquetToCart(bouquet)}
                    >
                      <ShoppingBag size={14} />
                      Add to Bag
                    </button>
                    <Link
                      to="/bouquet-studio"
                      onClick={() => loadReadyBouquetIntoStudio(bouquet)}
                      className="btn btn-outline btn-sm"
                    >
                      Customize in 3D
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SCENE 05 — BOUQUET STUDIO INTRO */}
      <section className="editorial-section" aria-label="5D Bouquet Studio Preview">
        <div className="container studio-intro-grid reveal-block">
          <div className="studio-intro-copy">
            <p className="kicker">Signature Experience</p>
            <h2 className="section-title">
              Not just a bouquet. A creation of your own.
            </h2>
            <p className="lead">
              Step into our browser-based 5D Bouquet Studio. Choose every stem, sculpt its
              silhouette, rotate 360°, toggle gentle breeze motion, dress it in layered paper
              and satin, and share an interactive review link.
            </p>
            <ul className="studio-dimensions">
              <li><strong>01. Realistic 3D</strong><span>Procedural PBR petals, stems, foliage, wrap &amp; bow</span></li>
              <li><strong>02. 360° Orbit</strong><span>Front, back, left, right, top &amp; zoom inspection</span></li>
              <li><strong>03. Living Motion</strong><span>Gradual blooming, gentle breeze &amp; floating petals</span></li>
              <li><strong>04. Customization</strong><span>13 stem types, 5 wraps, 6 ribbons, notes &amp; silhouettes</span></li>
              <li><strong>05. Showcase</strong><span>Zen fullscreen view, ambient sound &amp; shareable reveal</span></li>
            </ul>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", paddingTop: "0.5rem" }}>
              <Link to="/bouquet-studio" className="btn btn-primary btn-lg">
                Enter the Bouquet Studio
                <ArrowRight size={17} />
              </Link>
              <Link to="/bouquet-review" className="btn btn-outline btn-lg">
                Review Current Draft
              </Link>
            </div>
          </div>

          <div className="studio-preview-box">
            <BouquetCanvas3D config={studioConfig} compact defaultAutoRotate />
          </div>
        </div>
      </section>

      {/* SCENE 06 — LOCAL FLORISTS */}
      <section className="editorial-section alt" aria-label="Local Florists">
        <div className="container">
          <div className="section-header-row reveal-block">
            <div>
              <p className="kicker">Coimbatore Directory · Demonstration Data</p>
              <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
                Local hands. Beautiful arrangements.
              </h2>
            </div>
            <Link to="/florists" className="link-underline">
              Explore all florists
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="florist-showcase-grid reveal-block">
            {featuredFlorists.map((shop) => (
              <article key={shop.id} className="florist-card">
                <SafeImage
                  src={shop.image}
                  alt={shop.shopName}
                  className="florist-card-img"
                />
                <div className="meta-line">
                  <span>{shop.area}, Coimbatore</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {shop.verificationStatus === "approved_partner"
                      ? "Approved Partner (Demo)"
                      : shop.verificationStatus === "demo_listing"
                      ? "Demo Listing"
                      : "Unverified Lead"}
                  </span>
                </div>
                <h3>{shop.shopName}</h3>
                <p className="secondary" style={{ margin: 0, fontSize: "0.88rem" }}>
                  {shop.address}
                </p>
                <div style={{ paddingTop: "0.35rem" }}>
                  <Link to={`/florists/${shop.slug}`} className="link-underline">
                    View Shop
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE 07 — HOW BLOOMTN WORKS */}
      <section className="editorial-section" aria-label="How BloomTN Works">
        <div className="container reveal-block">
          <div className="section-header">
            <p className="kicker">The Ritual</p>
            <h2 className="section-title">Three quiet steps from stem to doorstep</h2>
          </div>

          <div className="steps-grid">
            <div className="step-item">
              <span className="step-num">01</span>
              <h3>Discover</h3>
              <p>
                Browse seasonal flowers in our Garden, explore ready-made bouquets, or inspect
                local Coimbatore florist profiles clearly marked with demo transparency.
              </p>
            </div>
            <div className="step-item">
              <span className="step-num">02</span>
              <h3>Create</h3>
              <p>
                Arrange individual stems, silhouettes, lighting moods, wrapping sheets, satin
                bows, and personal notes inside the interactive 5D Bouquet Studio.
              </p>
            </div>
            <div className="step-item">
              <span className="step-num">03</span>
              <h3>Deliver</h3>
              <p>
                Preview your creation in the 360° Review room, share a digital bouquet link,
                or complete the simulated checkout journey saved in your browser.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 08 — TESTIMONIALS */}
      <section className="editorial-section alt" aria-label="Customer Testimonials">
        <div className="container">
          <div className="section-header-row reveal-block">
            <div>
              <p className="kicker">Notes &amp; Impressions · Demonstration Reviews</p>
              <h2 className="section-title" style={{ marginTop: "0.5rem" }}>
                Words shared after unboxing
              </h2>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="btn-icon bordered"
                onClick={() => scrollTrack(testimonialTrackRef, -380)}
                aria-label="Scroll testimonials left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="btn-icon bordered"
                onClick={() => scrollTrack(testimonialTrackRef, 380)}
                aria-label="Scroll testimonials right"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div ref={testimonialTrackRef} className="testimonials-track reveal-block">
            {TESTIMONIALS.map((t) => (
              <article key={t.id} className="testimonial-card">
                <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                <div className="testimonial-author">
                  <strong>{t.author}</strong>
                  <span>{t.role} · {t.location} · {t.occasion}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE 09 — FINAL CTA */}
      <section className="final-cta-section" aria-label="Final Call to Action">
        <div className="container final-cta-inner reveal-block">
          <p className="kicker">Begin Your Arrangement</p>
          <h2 className="display-title" style={{ fontSize: "clamp(2.4rem, 5vw, 4.5rem)" }}>
            Some feelings are best said with flowers.
          </h2>
          <p className="lead" style={{ textAlign: "center" }}>
            Craft an unforgettable gift inside our 5D Studio or select a ready-made signature
            bouquet styled for Coimbatore.
          </p>
          <div className="final-cta-actions">
            <Link to="/bouquets" className="btn btn-outline btn-lg">
              Explore Bouquets
            </Link>
            <Link to="/bouquet-studio" className="btn btn-primary btn-lg">
              Create Your Bouquet
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
