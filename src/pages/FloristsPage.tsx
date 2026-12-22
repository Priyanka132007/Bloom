import React, { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  ExternalLink,
  Flower2,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { ALL_COLLECTIONS } from "../data/catalog";
import {
  TAMIL_NADU_DISTRICTS,
  TAMIL_NADU_OVERVIEW_CENTER,
  TAMIL_NADU_OVERVIEW_ZOOM,
  findDistrictByName,
  matchDistrictFromQuery,
} from "../data/tamilNaduDistricts";
import {
  CollectionName,
  FloristVerificationStatus,
  RegisteredFlorist,
} from "../types/bloomtn";
import { useBloom } from "../context/BloomContext";
import { SafeImage } from "../components/common/SafeImage";
import { TamilNaduFloristMap } from "../components/florists/TamilNaduFloristMap";
import { CameraTarget, MapFloristPin, MapViewMode } from "../components/florists/types";

function statusLabel(status: FloristVerificationStatus | "discovered_live"): string {
  if (status === "approved_partner") return "Approved BloomTN Vendor";
  if (status === "pending_vendor") return "Pending Vendor";
  if (status === "unverified_lead") return "Unverified Lead";
  if (status === "discovered_live") return "Discovered Shop";
  return "Demo Listing";
}

function statusClass(status: FloristVerificationStatus | "discovered_live"): string {
  if (status === "approved_partner") return "tn-badge--approved";
  if (status === "pending_vendor") return "tn-badge--pending";
  if (status === "discovered_live") return "tn-badge--discovered";
  return "tn-badge--demo";
}

function buildDirectionsUrl(pin: {
  lat?: number;
  lng?: number;
  address: string;
  placeId?: string;
}): string {
  const params = new URLSearchParams({ api: "1" });
  if (typeof pin.lat === "number" && typeof pin.lng === "number") {
    params.set("destination", `${pin.lat},${pin.lng}`);
  } else {
    params.set("destination", pin.address);
  }
  if (pin.placeId) {
    params.set("destination_place_id", pin.placeId);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export const FloristsPage: React.FC = () => {
  const { florists, showToast } = useBloom();

  // Map & Navigation State
  const [mapMode, setMapMode] = useState<MapViewMode>("roadmap");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All Districts");
  const [cameraTarget, setCameraTarget] = useState<CameraTarget>({
    center: { ...TAMIL_NADU_OVERVIEW_CENTER },
    zoom: TAMIL_NADU_OVERVIEW_ZOOM,
    nonce: 0,
  });

  // Search & Filter State
  const [query, setQuery] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState<CollectionName | "All">("All");
  const [showApproved, setShowApproved] = useState(true);
  const [showPending, setShowPending] = useState(true);
  const [showDiscovered, setShowDiscovered] = useState(true);
  const [verifiedDeliveryOnly, setVerifiedDeliveryOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Live Discovery & Selection State
  const [discoveredPins, setDiscoveredPins] = useState<MapFloristPin[]>([]);
  const [selectedPin, setSelectedPin] = useState<MapFloristPin | null>(null);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [searchTrigger, setSearchTrigger] = useState<{
    key: string;
    query: string;
    districtLabel: string;
    locationBias?: { lat: number; lng: number };
  } | null>(null);

  // Geolocation State (strictly on user click)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Claim Modal State
  const [claimTarget, setClaimTarget] = useState<RegisteredFlorist | null>(null);
  const [claimForm, setClaimForm] = useState({ ownerName: "", phone: "", email: "", note: "" });
  const [claimSubmitted, setClaimSubmitted] = useState(false);

  // BloomTN pins with real verified coordinates ONLY (never invent fake pins)
  const verifiedBloomtnPins = useMemo<MapFloristPin[]>(() => {
    return florists
      .filter(
        (f) =>
          typeof f.latitude === "number" &&
          Number.isFinite(f.latitude) &&
          typeof f.longitude === "number" &&
          Number.isFinite(f.longitude)
      )
      .map((f) => ({
        id: `bloomtn-${f.id}`,
        source: "bloomtn_verified" as const,
        name: f.shopName,
        address: f.address,
        district: f.district ?? f.city,
        locality: f.locality ?? f.area,
        lat: f.latitude as number,
        lng: f.longitude as number,
        phone: f.phone.toLowerCase().includes("not yet") ? undefined : f.phone,
        photoUrl: f.image,
        placeId: f.placeId,
        kind:
          f.verificationStatus === "approved_partner"
            ? "approved"
            : f.verificationStatus === "pending_vendor"
            ? "pending"
            : "discovered",
        verificationStatus: f.verificationStatus,
        bloomtnSlug: f.slug,
        bloomtnRecord: f,
      }));
  }, [florists]);

  // Combined pins filtered dynamically
  const visiblePins = useMemo<MapFloristPin[]>(() => {
    const q = query.trim().toLowerCase();
    const seen = new Set<string>();
    const combined: MapFloristPin[] = [];

    for (const pin of [...verifiedBloomtnPins, ...discoveredPins]) {
      if (seen.has(pin.id)) continue;
      seen.add(pin.id);

      if (pin.kind === "approved" && !showApproved) continue;
      if (pin.kind === "pending" && !showPending) continue;
      if (pin.kind === "discovered" && !showDiscovered) continue;
      if (verifiedDeliveryOnly && !pin.bloomtnRecord?.deliveryVerified) continue;

      if (
        specialtyFilter !== "All" &&
        pin.bloomtnRecord &&
        !pin.bloomtnRecord.specialties.includes(specialtyFilter)
      ) {
        continue;
      }

      if (
        selectedDistrict !== "All Districts" &&
        pin.source === "bloomtn_verified" &&
        pin.district.toLowerCase() !== selectedDistrict.toLowerCase()
      ) {
        continue;
      }

      if (q && pin.source === "bloomtn_verified") {
        const hay = `${pin.name} ${pin.address} ${pin.district} ${pin.locality} ${
          pin.bloomtnRecord?.pincode ?? ""
        }`.toLowerCase();
        if (!hay.includes(q)) continue;
      }

      combined.push(pin);
    }
    return combined;
  }, [
    verifiedBloomtnPins,
    discoveredPins,
    showApproved,
    showPending,
    showDiscovered,
    verifiedDeliveryOnly,
    specialtyFilter,
    selectedDistrict,
    query,
  ]);

  // BloomTN directory list (always includes listings without coordinates)
  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return florists.filter((f) => {
      const district = f.district ?? f.city;
      if (selectedDistrict !== "All Districts" && district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      if (specialtyFilter !== "All" && !f.specialties.includes(specialtyFilter)) return false;
      if (verifiedDeliveryOnly && !f.deliveryVerified) return false;
      if (f.verificationStatus === "approved_partner" && !showApproved) return false;
      if (f.verificationStatus === "pending_vendor" && !showPending) return false;
      if (
        (f.verificationStatus === "demo_listing" || f.verificationStatus === "unverified_lead") &&
        !showDiscovered
      ) {
        return false;
      }
      if (!q) return true;
      return (
        f.shopName.toLowerCase().includes(q) ||
        f.area.toLowerCase().includes(q) ||
        (f.locality ?? "").toLowerCase().includes(q) ||
        district.toLowerCase().includes(q) ||
        (f.pincode ?? "").includes(q) ||
        f.specialties.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    florists,
    selectedDistrict,
    specialtyFilter,
    verifiedDeliveryOnly,
    showApproved,
    showPending,
    showDiscovered,
    query,
  ]);

  const handleSelectDistrict = useCallback((districtName: string) => {
    setSelectedDistrict(districtName);
    setGeoNotice(null);
    setPlacesError(null);
    setSelectedPin(null);

    if (districtName === "All Districts") {
      setDiscoveredPins([]);
      setCameraTarget((prev) => ({
        center: { ...TAMIL_NADU_OVERVIEW_CENTER },
        zoom: TAMIL_NADU_OVERVIEW_ZOOM,
        nonce: prev.nonce + 1,
      }));
      return;
    }

    const district = findDistrictByName(districtName);
    if (!district) return;

    setCameraTarget((prev) => ({
      center: { lat: district.lat, lng: district.lng },
      zoom: district.defaultZoom,
      nonce: prev.nonce + 1,
    }));

    setSearchTrigger({
      key: `district-${district.name}-${Date.now()}`,
      query: `flower shop florist bouquet in ${district.name}, Tamil Nadu`,
      districtLabel: district.name,
      locationBias: { lat: district.lat, lng: district.lng },
    });
  }, []);

  const handleReturnOverview = useCallback(() => {
    setSelectedDistrict("All Districts");
    setSelectedPin(null);
    setDiscoveredPins([]);
    setPlacesError(null);
    setCameraTarget((prev) => ({
      center: { ...TAMIL_NADU_OVERVIEW_CENTER },
      zoom: TAMIL_NADU_OVERVIEW_ZOOM,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      if (selectedDistrict !== "All Districts") {
        handleSelectDistrict(selectedDistrict);
      }
      return;
    }

    const matchedDistrict = matchDistrictFromQuery(trimmed);
    const label = matchedDistrict ? matchedDistrict.name : selectedDistrict !== "All Districts" ? selectedDistrict : "Tamil Nadu";
    const bias = matchedDistrict ? { lat: matchedDistrict.lat, lng: matchedDistrict.lng } : undefined;

    if (matchedDistrict) {
      setSelectedDistrict(matchedDistrict.name);
      setCameraTarget((prev) => ({
        center: { lat: matchedDistrict.lat, lng: matchedDistrict.lng },
        zoom: 12,
        nonce: prev.nonce + 1,
      }));
    }

    const suffix = trimmed.toLowerCase().includes("flower") || trimmed.toLowerCase().includes("florist")
      ? ""
      : " flower shop florist";

    setPlacesError(null);
    setSearchTrigger({
      key: `search-${trimmed.toLowerCase()}-${Date.now()}`,
      query: `${trimmed}${suffix} Tamil Nadu`,
      districtLabel: label,
      locationBias: bias,
    });
    setMobileFiltersOpen(false);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice("Location services are unavailable in this browser. Search by district or town instead.");
      return;
    }
    setLocatingUser(true);
    setGeoNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setLocatingUser(false);
        setSelectedDistrict("All Districts");
        setCameraTarget((prev) => ({
          center: coords,
          zoom: 13,
          nonce: prev.nonce + 1,
        }));
        setSearchTrigger({
          key: `geo-${coords.lat.toFixed(3)}-${coords.lng.toFixed(3)}-${Date.now()}`,
          query: "flower shop florist bouquet",
          districtLabel: "Near Your Location",
          locationBias: coords,
        });
        showToast("Centered map near your current location");
      },
      () => {
        setLocatingUser(false);
        setGeoNotice("Location access was declined. Select a Tamil Nadu district or search manually.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSelectPin = useCallback((pin: MapFloristPin) => {
    setSelectedPin(pin);
    setCameraTarget((prev) => ({
      center: { lat: pin.lat, lng: pin.lng },
      zoom: 15,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleDiscoveredResults = useCallback(
    (pins: MapFloristPin[], errorMessage: string | null) => {
      setDiscoveredPins(pins);
      setPlacesError(errorMessage);
      if (pins.length > 0) {
        setSelectedPin(pins[0]);
      }
    },
    []
  );

  const handleOpenClaim = (florist: RegisteredFlorist) => {
    setClaimTarget(florist);
    setClaimSubmitted(false);
    setClaimForm({ ownerName: "", phone: "", email: "", note: "" });
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimTarget) return;
    setClaimSubmitted(true);
    try {
      const key = "bloomtn_claim_requests_v2";
      const prev = JSON.parse(window.localStorage.getItem(key) || "[]");
      prev.push({
        floristId: claimTarget.id,
        shopName: claimTarget.shopName,
        ...claimForm,
        submittedAt: new Date().toISOString(),
      });
      window.localStorage.setItem(key, JSON.stringify(prev));
    } catch {
      // ignore storage errors
    }
    showToast(`Demo claim recorded for ${claimTarget.shopName}`);
  };

  const activeDistrictInfo =
    selectedDistrict !== "All Districts" ? findDistrictByName(selectedDistrict) : undefined;

  return (
    <div className="page-wrapper">
      <section className="page-hero" style={{ paddingBottom: "1.75rem" }}>
        <div className="container page-hero-inner">
          <p className="kicker">Tamil Nadu-Wide Coverage · All 38 Districts</p>
          <h1 className="page-title">Find Tamil Nadu florists.</h1>
          <p className="lead">
            Explore flower shops across all 38 districts of Tamil Nadu using interactive Standard and
            Satellite maps. Search by district, city, locality, or PIN code.
          </p>
        </div>
      </section>

      <section className="page-body" style={{ paddingTop: "1.75rem" }}>
        <div className="container">
          {/* Top Map Toolbar */}
          <div className="tn-map-toolbar">
            <form className="tn-search-form" onSubmit={handleSearchSubmit}>
              <div className="tn-search-input-wrap">
                <Search size={16} className="tn-search-icon" aria-hidden="true" />
                <input
                  id="fl-search"
                  type="search"
                  className="input tn-search-input"
                  placeholder="Search shop name, district, town, locality, or PIN code..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search Tamil Nadu florists"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={isSearchingPlaces}>
                {isSearchingPlaces ? <Loader2 size={14} className="spin" /> : "Search"}
              </button>
            </form>

            <div className="tn-toolbar-actions">
              <div className="tn-view-toggle" role="group" aria-label="Map view mode">
                <button
                  type="button"
                  className={`tn-view-btn ${mapMode === "roadmap" ? "active" : ""}`}
                  onClick={() => setMapMode("roadmap")}
                  aria-pressed={mapMode === "roadmap"}
                >
                  Standard
                </button>
                <button
                  type="button"
                  className={`tn-view-btn ${mapMode === "hybrid" ? "active" : ""}`}
                  onClick={() => setMapMode("hybrid")}
                  aria-pressed={mapMode === "hybrid"}
                >
                  <Layers size={13} /> Satellite
                </button>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleUseMyLocation}
                disabled={locatingUser}
              >
                {locatingUser ? <Loader2 size={14} className="spin" /> : <Crosshair size={14} />}
                <span>Use My Location</span>
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleReturnOverview}
              >
                <Navigation size={14} />
                <span>TN Overview</span>
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm tn-mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-expanded={mobileFiltersOpen}
              >
                <SlidersHorizontal size={14} />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {geoNotice && (
            <div className="demo-notice" style={{ marginBottom: "1rem" }} role="status">
              {geoNotice}
            </div>
          )}

          {/* Main 3-Panel Interactive Map Workspace */}
          <div className="tn-map-workspace">
            {/* Left Filters & Live Shops Sidebar */}
            <aside
              className={`tn-map-sidebar ${mobileFiltersOpen ? "is-open" : ""}`}
              aria-label="District and florist filters"
            >
              <div className="tn-sidebar-head">
                <span className="tn-sidebar-title">Filters &amp; Shops</span>
                <button
                  type="button"
                  className="tn-sidebar-close"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="field">
                <label htmlFor="tn-district-select">District (38 Total)</label>
                <select
                  id="tn-district-select"
                  className="select"
                  value={selectedDistrict}
                  onChange={(e) => handleSelectDistrict(e.target.value)}
                >
                  <option value="All Districts">All 38 Tamil Nadu Districts</option>
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name} ({d.region})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="tn-specialty-select">Florist Specialty</label>
                <select
                  id="tn-specialty-select"
                  className="select"
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value as CollectionName | "All")}
                >
                  <option value="All">All Specialties</option>
                  {ALL_COLLECTIONS.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tn-filter-checks">
                <label className="tn-check-row">
                  <input
                    type="checkbox"
                    checked={showApproved}
                    onChange={(e) => setShowApproved(e.target.checked)}
                  />
                  <span className="tn-legend-dot tn-legend-dot--approved" />
                  <span>Approved Vendors</span>
                </label>
                <label className="tn-check-row">
                  <input
                    type="checkbox"
                    checked={showPending}
                    onChange={(e) => setShowPending(e.target.checked)}
                  />
                  <span className="tn-legend-dot tn-legend-dot--pending" />
                  <span>Pending Vendors</span>
                </label>
                <label className="tn-check-row">
                  <input
                    type="checkbox"
                    checked={showDiscovered}
                    onChange={(e) => setShowDiscovered(e.target.checked)}
                  />
                  <span className="tn-legend-dot tn-legend-dot--discovered" />
                  <span>Discovered Shops</span>
                </label>
                <label className="tn-check-row">
                  <input
                    type="checkbox"
                    checked={verifiedDeliveryOnly}
                    onChange={(e) => setVerifiedDeliveryOnly(e.target.checked)}
                  />
                  <span>Verified Delivery Only</span>
                </label>
              </div>

              <div className="tn-sidebar-results">
                <div className="tn-results-meta">
                  <span>
                    {visiblePins.length > 0
                      ? `${visiblePins.length} map pin${visiblePins.length === 1 ? "" : "s"}`
                      : activeDistrictInfo
                      ? `${activeDistrictInfo.name} selected`
                      : "Select a district to discover"}
                  </span>
                  {isSearchingPlaces && <Loader2 size={13} className="spin" />}
                </div>

                {visiblePins.length === 0 ? (
                  <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0, lineHeight: 1.55 }}>
                    {activeDistrictInfo
                      ? `Towns in ${activeDistrictInfo.name}: ${activeDistrictInfo.notableTowns.join(", ")}.`
                      : "Click any of the 38 district markers on the map or pick a district above to find real nearby flower shops."}
                  </p>
                ) : (
                  <div className="tn-pin-list">
                    {visiblePins.map((pin) => {
                      const active = selectedPin?.id === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          className={`tn-pin-list-item ${active ? "active" : ""}`}
                          onClick={() => handleSelectPin(pin)}
                        >
                          <span className={`tn-pin-item-icon tn-pin-item-icon--${pin.kind}`}>
                            {pin.kind === "approved" ? (
                              <Star size={12} fill="currentColor" />
                            ) : pin.kind === "pending" ? (
                              <Clock size={12} />
                            ) : (
                              <Flower2 size={12} />
                            )}
                          </span>
                          <span className="tn-pin-item-copy">
                            <strong>{pin.name}</strong>
                            <small>{pin.locality}, {pin.district}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>

            {/* Center Google Map */}
            <div className="tn-map-center">
              <TamilNaduFloristMap
                mapMode={mapMode}
                onMapModeChange={setMapMode}
                selectedDistrict={selectedDistrict}
                onSelectDistrict={handleSelectDistrict}
                cameraTarget={cameraTarget}
                onReturnOverview={handleReturnOverview}
                userLocation={userLocation}
                verifiedBloomtnPins={verifiedBloomtnPins}
                discoveredPins={discoveredPins}
                visiblePins={visiblePins}
                selectedPinId={selectedPin?.id ?? null}
                onSelectPin={handleSelectPin}
                searchTrigger={searchTrigger}
                bloomtnFlorists={florists}
                onDiscoveredResults={handleDiscoveredResults}
                isSearchingPlaces={isSearchingPlaces}
                onSearchingPlacesChange={setIsSearchingPlaces}
                placesError={placesError}
              />
            </div>

            {/* Right / Bottom Selected Shop Info Card */}
            <div className="tn-shop-info-panel" aria-live="polite">
              {selectedPin ? (
                <article className="tn-shop-info-card">
                  {selectedPin.photoUrl && (
                    <div className="tn-shop-info-photo">
                      <img src={selectedPin.photoUrl} alt={selectedPin.name} loading="lazy" />
                    </div>
                  )}
                  <div className="tn-shop-info-body">
                    <span className={`tn-status-badge ${statusClass(selectedPin.verificationStatus)}`}>
                      {statusLabel(selectedPin.verificationStatus)}
                    </span>
                    <h2 className="font-serif" style={{ margin: 0, fontSize: "1.45rem", lineHeight: 1.15 }}>
                      {selectedPin.name}
                    </h2>
                    <p className="secondary" style={{ margin: 0, fontSize: "var(--fs-xs)", lineHeight: 1.5 }}>
                      <MapPin size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
                      {selectedPin.address}
                    </p>
                    <p className="muted" style={{ margin: 0, fontSize: "var(--fs-xs)" }}>
                      {selectedPin.locality} · {selectedPin.district}
                    </p>

                    {selectedPin.phone && (
                      <p className="secondary" style={{ margin: 0, fontSize: "var(--fs-xs)" }}>
                        <Phone size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
                        <a href={`tel:${selectedPin.phone}`}>{selectedPin.phone}</a>
                      </p>
                    )}

                    {typeof selectedPin.rating === "number" && (
                      <p className="secondary" style={{ margin: 0, fontSize: "var(--fs-xs)" }}>
                        <Star size={12} fill="#C89B3C" color="#C89B3C" style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
                        {selectedPin.rating.toFixed(1)}
                        {typeof selectedPin.userRatingCount === "number"
                          ? ` (${selectedPin.userRatingCount} Google reviews)`
                          : ""}
                      </p>
                    )}

                    <div className="tn-shop-info-actions">
                      {selectedPin.bloomtnSlug ? (
                        <Link to={`/florists/${selectedPin.bloomtnSlug}`} className="btn btn-primary btn-sm">
                          View Shop Details <ArrowRight size={13} />
                        </Link>
                      ) : selectedPin.googleMapsUri ? (
                        <a
                          href={selectedPin.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          View on Maps <ExternalLink size={13} />
                        </a>
                      ) : null}

                      <a
                        href={buildDirectionsUrl({
                          lat: selectedPin.lat,
                          lng: selectedPin.lng,
                          address: selectedPin.address,
                          placeId: selectedPin.placeId,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        <Navigation size={13} /> Get Directions
                      </a>
                    </div>
                  </div>
                </article>
              ) : (
                <div className="tn-shop-info-empty">
                  <MapPin size={22} color="var(--color-rose)" />
                  <h2 className="font-serif" style={{ margin: 0, fontSize: "1.35rem" }}>
                    {activeDistrictInfo ? `${activeDistrictInfo.name} District` : "Select a Flower Shop"}
                  </h2>
                  <p className="secondary" style={{ margin: 0, fontSize: "var(--fs-xs)", lineHeight: 1.6 }}>
                    {activeDistrictInfo
                      ? `HQ: ${activeDistrictInfo.headquarters}. Key towns: ${activeDistrictInfo.notableTowns.join(", ")}. Tap any marker on the map to inspect contact details and directions.`
                      : "Click a district or flower shop marker on the map to view its address, verification status, contact number (when public), and Google Maps directions."}
                  </p>
                  {activeDistrictInfo && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `flower shop florist in ${activeDistrictInfo.name}, Tamil Nadu`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      Open {activeDistrictInfo.name} in Maps <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* BloomTN Curated / Demo Directory Section */}
          <div style={{ marginTop: "3.5rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "1rem", marginBottom: "1.5rem" }}>
              <div>
                <p className="kicker">BloomTN Directory Listings</p>
                <h2 className="section-title" style={{ marginTop: "0.25rem" }}>
                  Curated &amp; Onboarding Florists
                </h2>
              </div>
              <p className="muted" style={{ margin: 0, fontSize: "var(--fs-xs)", maxWidth: "52ch" }}>
                Listings without verified Google coordinates appear in this directory only and are
                never plotted as estimated pins on the map.
              </p>
            </div>

            {filteredDirectory.length === 0 ? (
              <div className="empty-state">
                <p className="secondary" style={{ margin: 0 }}>
                  No BloomTN directory entries match your current district or filter selection.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSelectedDistrict("All Districts");
                    setSpecialtyFilter("All");
                    setQuery("");
                    setVerifiedDeliveryOnly(false);
                    setShowApproved(true);
                    setShowPending(true);
                    setShowDiscovered(true);
                  }}
                >
                  Reset Directory Filters
                </button>
              </div>
            ) : (
              <div className="florist-grid">
                {filteredDirectory.map((florist) => {
                  const hasVerifiedCoords =
                    typeof florist.latitude === "number" && typeof florist.longitude === "number";
                  return (
                    <article key={florist.id} className="florist-dir-card">
                      <Link to={`/florists/${florist.slug}`} className="img-frame florist-dir-img">
                        <SafeImage src={florist.image} alt={florist.shopName} />
                      </Link>
                      <div className="florist-dir-body">
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
                          <span className={`tn-status-badge ${statusClass(florist.verificationStatus)}`}>
                            {statusLabel(florist.verificationStatus)}
                          </span>
                          {!hasVerifiedCoords && (
                            <span className="muted" style={{ fontSize: "11px" }}>
                              Directory only
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif" style={{ fontSize: "1.55rem", margin: 0, lineHeight: 1.15 }}>
                          <Link to={`/florists/${florist.slug}`}>{florist.shopName}</Link>
                        </h3>
                        <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0 }}>
                          {florist.area}, {florist.district ?? florist.city} · From ₹{florist.startingBudget}
                        </p>
                        <p className="secondary" style={{ fontSize: "var(--fs-sm)", margin: 0, lineHeight: 1.55 }}>
                          {florist.description}
                        </p>
                        <p className="muted" style={{ fontSize: "var(--fs-xs)", margin: 0 }}>
                          Specialties: {florist.specialties.join(" · ")}
                        </p>

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "0.55rem",
                            marginTop: "auto",
                            paddingTop: "0.75rem",
                          }}
                        >
                          <Link to={`/florists/${florist.slug}`} className="btn btn-primary btn-sm">
                            View Shop
                          </Link>
                          <a
                            href={buildDirectionsUrl({
                              lat: florist.latitude,
                              lng: florist.longitude,
                              address: `${florist.area}, ${florist.district ?? florist.city}, Tamil Nadu`,
                              placeId: florist.placeId,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                          >
                            Directions <ExternalLink size={12} />
                          </a>
                          {florist.verificationStatus !== "approved_partner" && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleOpenClaim(florist)}
                            >
                              Claim
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Claim Your Shop Modal */}
      {claimTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setClaimTarget(null)}
        >
          <div className="modal-card" style={{ maxWidth: 520, padding: "2rem" }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setClaimTarget(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            {claimSubmitted ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", paddingBlock: "1rem" }}>
                <CheckCircle2 size={32} color="var(--color-sage)" />
                <h2 className="font-serif" style={{ fontSize: "2rem", margin: 0 }}>
                  Demo Claim Saved
                </h2>
                <p className="secondary" style={{ margin: 0 }}>
                  Your claim request for <strong>{claimTarget.shopName}</strong> has been stored
                  locally in this demonstration browser session.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setClaimTarget(null)}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitClaim} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <p className="kicker">Florist Onboarding · Demo Form</p>
                <h2 className="font-serif" style={{ fontSize: "1.9rem", margin: 0 }}>
                  Claim {claimTarget.shopName}
                </h2>
                <div className="field">
                  <label htmlFor="cl-name">Owner / Manager Name</label>
                  <input
                    id="cl-name"
                    className="input"
                    required
                    value={claimForm.ownerName}
                    onChange={(e) => setClaimForm((p) => ({ ...p, ownerName: e.target.value }))}
                  />
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="cl-phone">Phone Number</label>
                    <input
                      id="cl-phone"
                      className="input"
                      required
                      value={claimForm.phone}
                      onChange={(e) => setClaimForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="cl-email">Email</label>
                    <input
                      id="cl-email"
                      type="email"
                      className="input"
                      required
                      value={claimForm.email}
                      onChange={(e) => setClaimForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="cl-note">Verification Note (Optional)</label>
                  <textarea
                    id="cl-note"
                    className="textarea"
                    placeholder="Share shop hours, stem specialties, or delivery areas..."
                    value={claimForm.note}
                    onChange={(e) => setClaimForm((p) => ({ ...p, note: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block">
                  Submit Demo Claim Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
