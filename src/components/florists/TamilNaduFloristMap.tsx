import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  Clock,
  ExternalLink,
  Flower2,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Star,
} from "lucide-react";
import {
  TAMIL_NADU_DISTRICTS,
  TAMIL_NADU_OVERVIEW_CENTER,
  TAMIL_NADU_OVERVIEW_ZOOM,
  TAMIL_NADU_REGIONS,
  TamilNaduDistrict,
} from "../../data/tamilNaduDistricts";
import { RegisteredFlorist } from "../../types/bloomtn";
import { CameraTarget, MapFloristPin, MapViewMode, ShopMarkerKind } from "./types";

const ATTRIBUTION_ID = "gmp_mcp_codeassist_v1_aistudio";
const MAP_ID = "DEMO_MAP_ID";

interface PlacesLibraryLike {
  Place: {
    searchByText: (request: Record<string, unknown>) => Promise<{
      places?: PlaceResultLike[];
    }>;
  };
}

interface PlaceResultLike {
  id?: string;
  displayName?: string | { text?: string };
  formattedAddress?: string;
  location?: { lat: (() => number) | number; lng: (() => number) | number };
  nationalPhoneNumber?: string;
  googleMapsURI?: string;
  rating?: number;
  userRatingCount?: number;
  photos?: Array<{ getURI?: (opts?: { maxWidth?: number; maxHeight?: number }) => string }>;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
}

function readCoord(val: (() => number) | number | undefined): number | null {
  if (typeof val === "function") {
    const n = val();
    return typeof n === "number" && Number.isFinite(n) ? n : null;
  }
  if (typeof val === "number" && Number.isFinite(val)) return val;
  return null;
}

function readDisplayName(dn: string | { text?: string } | undefined): string {
  if (typeof dn === "string") return dn;
  if (dn && typeof dn.text === "string") return dn.text;
  return "Flower Shop";
}

function classifyByPlaceId(
  placeId: string | undefined,
  bloomtnFlorists: RegisteredFlorist[]
): { kind: ShopMarkerKind; record?: RegisteredFlorist } {
  if (!placeId) return { kind: "discovered" };
  const match = bloomtnFlorists.find((f) => f.placeId && f.placeId === placeId);
  if (!match) return { kind: "discovered" };
  if (match.verificationStatus === "approved_partner") return { kind: "approved", record: match };
  if (match.verificationStatus === "pending_vendor") return { kind: "pending", record: match };
  return { kind: "discovered", record: match };
}

function extractLocality(formattedAddress: string, fallbackDistrict: string): string {
  const parts = formattedAddress.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    const candidate = parts[parts.length - 3];
    if (candidate && !candidate.toLowerCase().includes("tamil nadu")) return candidate;
  }
  if (parts.length >= 2) return parts[0];
  return fallbackDistrict;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? "");
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("Quota") ||
    msg.includes("quota")
  );
}

interface CameraControllerProps {
  target: CameraTarget;
  onZoomChange: (zoom: number) => void;
}

const CameraController: React.FC<CameraControllerProps> = ({ target, onZoomChange }) => {
  const map = useMap();
  const prevNonceRef = useRef<number>(target.nonce);

  useEffect(() => {
    if (!map) return;
    if (target.nonce !== prevNonceRef.current) {
      prevNonceRef.current = target.nonce;
      map.panTo(target.center);
      map.setZoom(target.zoom);
    }
  }, [map, target]);

  useEffect(() => {
    if (!map) return;
    const listener = map.addListener("zoom_changed", () => {
      const z = map.getZoom();
      if (typeof z === "number") onZoomChange(z);
    });
    return () => {
      listener.remove();
    };
  }, [map, onZoomChange]);

  return null;
};

interface PlacesDiscoveryBridgeProps {
  searchTrigger: {
    key: string;
    query: string;
    districtLabel: string;
    locationBias?: { lat: number; lng: number };
  } | null;
  bloomtnFlorists: RegisteredFlorist[];
  onResults: (pins: MapFloristPin[], errorMessage: string | null) => void;
  onLoadingChange: (loading: boolean) => void;
  onRegisterCenterSearch: (fn: (areaQuery?: string) => void) => void;
}

const PlacesDiscoveryBridge: React.FC<PlacesDiscoveryBridgeProps> = ({
  searchTrigger,
  bloomtnFlorists,
  onResults,
  onLoadingChange,
  onRegisterCenterSearch,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary("places") as PlacesLibraryLike | null;
  const lastKeyRef = useRef<string>("");
  const inFlightRef = useRef<boolean>(false);

  const runSearch = useCallback(
    async (
      key: string,
      textQuery: string,
      districtLabel: string,
      bias?: { lat: number; lng: number }
    ) => {
      if (!placesLib?.Place?.searchByText) return;
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      lastKeyRef.current = key;
      onLoadingChange(true);

      try {
        const request: Record<string, unknown> = {
          textQuery,
          fields: [
            "id",
            "displayName",
            "formattedAddress",
            "location",
            "nationalPhoneNumber",
            "googleMapsURI",
            "rating",
            "userRatingCount",
            "photos",
          ],
          language: "en",
          region: "IN",
          maxResultCount: 16,
        };

        if (bias) {
          request.locationBias = {
            center: bias,
            radius: 14000,
          };
        }

        const { places } = await placesLib.Place.searchByText(request);
        const mapped: MapFloristPin[] = [];

        for (const p of places ?? []) {
          const lat = readCoord(p.location?.lat);
          const lng = readCoord(p.location?.lng);
          if (lat === null || lng === null) continue;

          // Keep pins geographically inside/around Tamil Nadu bounds
          if (lat < 7.8 || lat > 13.8 || lng < 75.9 || lng > 80.6) continue;

          const addr = p.formattedAddress ?? "";
          const { kind, record } = classifyByPlaceId(p.id, bloomtnFlorists);
          const photoUrl = p.photos?.[0]?.getURI?.({ maxWidth: 640 });

          mapped.push({
            id: p.id ? `gplace-${p.id}` : `gplace-${lat.toFixed(5)}-${lng.toFixed(5)}`,
            source: "google_places",
            name: readDisplayName(p.displayName),
            address: addr || `${districtLabel}, Tamil Nadu`,
            district: districtLabel,
            locality: extractLocality(addr, districtLabel),
            lat,
            lng,
            phone: p.nationalPhoneNumber || undefined,
            photoUrl,
            rating: typeof p.rating === "number" ? p.rating : undefined,
            userRatingCount:
              typeof p.userRatingCount === "number" ? p.userRatingCount : undefined,
            googleMapsUri: p.googleMapsURI || undefined,
            placeId: p.id || undefined,
            kind,
            verificationStatus: record ? record.verificationStatus : "discovered_live",
            bloomtnSlug: record?.slug,
            bloomtnRecord: record,
          });
        }

        onResults(mapped, null);
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
          onResults([], "Live florist search paused because the map quota was reached.");
        } else {
          onResults([], "Unable to fetch nearby flower shops right now. Try selecting a district or retrying.");
        }
      } finally {
        inFlightRef.current = false;
        onLoadingChange(false);
      }
    },
    [placesLib, bloomtnFlorists, onLoadingChange, onResults]
  );

  useEffect(() => {
    if (!searchTrigger || !placesLib) return;
    if (searchTrigger.key === lastKeyRef.current) return;
    void runSearch(
      searchTrigger.key,
      searchTrigger.query,
      searchTrigger.districtLabel,
      searchTrigger.locationBias
    );
  }, [searchTrigger, placesLib, runSearch]);

  useEffect(() => {
    onRegisterCenterSearch((areaQuery?: string) => {
      if (!map) return;
      const c = map.getCenter();
      if (!c) return;
      const center = { lat: c.lat(), lng: c.lng() };
      const q = areaQuery?.trim()
        ? `${areaQuery.trim()} florist flower shop Tamil Nadu`
        : "flower shop florist bouquet";
      const key = `area-${center.lat.toFixed(3)}-${center.lng.toFixed(3)}-${q}-${Date.now()}`;
      void runSearch(key, q, "Selected Map Area", center);
    });
  }, [map, onRegisterCenterSearch, runSearch]);

  return null;
};

export interface TamilNaduFloristMapProps {
  mapMode: MapViewMode;
  onMapModeChange: (mode: MapViewMode) => void;
  selectedDistrict: string;
  onSelectDistrict: (districtName: string) => void;
  cameraTarget: CameraTarget;
  onReturnOverview: () => void;
  userLocation: { lat: number; lng: number } | null;
  verifiedBloomtnPins: MapFloristPin[];
  discoveredPins: MapFloristPin[];
  visiblePins: MapFloristPin[];
  selectedPinId: string | null;
  onSelectPin: (pin: MapFloristPin) => void;
  searchTrigger: {
    key: string;
    query: string;
    districtLabel: string;
    locationBias?: { lat: number; lng: number };
  } | null;
  bloomtnFlorists: RegisteredFlorist[];
  onDiscoveredResults: (pins: MapFloristPin[], errorMessage: string | null) => void;
  isSearchingPlaces: boolean;
  onSearchingPlacesChange: (loading: boolean) => void;
  placesError: string | null;
}

export const TamilNaduFloristMap: React.FC<TamilNaduFloristMapProps> = ({
  mapMode,
  onMapModeChange,
  selectedDistrict,
  onSelectDistrict,
  cameraTarget,
  onReturnOverview,
  userLocation,
  visiblePins,
  selectedPinId,
  onSelectPin,
  searchTrigger,
  bloomtnFlorists,
  onDiscoveredResults,
  isSearchingPlaces,
  onSearchingPlacesChange,
  placesError,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? "";
  const [currentZoom, setCurrentZoom] = useState<number>(TAMIL_NADU_OVERVIEW_ZOOM);
  const centerSearchRef = useRef<((areaQuery?: string) => void) | null>(null);

  const showDistrictAnchors =
    currentZoom <= 8 && selectedDistrict === "All Districts" && visiblePins.length === 0;

  const handleRegisterCenterSearch = useCallback((fn: (areaQuery?: string) => void) => {
    centerSearchRef.current = fn;
  }, []);

  // Graceful non-crashing explorer when API key is not configured in environment
  if (!apiKey) {
    return (
      <div className="tn-map-fallback" role="region" aria-label="Tamil Nadu 38-district map explorer">
        <div className="tn-map-fallback-head">
          <div>
            <p className="kicker" style={{ marginBottom: "0.35rem" }}>
              Interactive Map Ready · API Key Pending
            </p>
            <h2 className="font-serif" style={{ margin: 0, fontSize: "1.65rem", lineHeight: 1.15 }}>
              Explore all 38 districts of Tamil Nadu.
            </h2>
            <p className="secondary" style={{ margin: "0.45rem 0 0", fontSize: "var(--fs-sm)", maxWidth: "62ch" }}>
              Configure <code>VITE_GOOGLE_MAPS_API_KEY</code> in your environment to activate live
              Google Maps Satellite imagery, interactive shop pins, and nearby Places discovery. You
              can still jump straight to any district below.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onMapModeChange(mapMode === "roadmap" ? "hybrid" : "roadmap")}
          >
            <Layers size={14} /> Mode: {mapMode === "roadmap" ? "Standard" : "Satellite"}
          </button>
        </div>

        <div className="tn-district-regions">
          {TAMIL_NADU_REGIONS.map((region) => {
            const list = TAMIL_NADU_DISTRICTS.filter((d) => d.region === region);
            return (
              <div key={region} className="tn-region-group">
                <h3 className="tn-region-title">{region} Tamil Nadu</h3>
                <div className="tn-region-chips">
                  {list.map((d: TamilNaduDistrict) => {
                    const active = selectedDistrict === d.name;
                    const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `flower shop florist in ${d.name}, Tamil Nadu`
                    )}`;
                    return (
                      <div key={d.name} className={`tn-district-tile ${active ? "active" : ""}`}>
                        <button
                          type="button"
                          className="tn-district-tile-btn"
                          onClick={() => onSelectDistrict(d.name)}
                        >
                          <MapPin size={13} />
                          <span>{d.name}</span>
                        </button>
                        <a
                          href={mapsSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tn-district-ext"
                          title={`Open ${d.name} florists in Google Maps`}
                          aria-label={`Open ${d.name} florists in Google Maps`}
                        >
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="tn-map-canvas-shell" role="region" aria-label="Interactive Tamil Nadu florist map">
      <APIProvider apiKey={apiKey} language="en" region="IN">
        <GoogleMap
          mapId={MAP_ID}
          mapTypeId={mapMode}
          defaultCenter={TAMIL_NADU_OVERVIEW_CENTER}
          defaultZoom={TAMIL_NADU_OVERVIEW_ZOOM}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={true}
          zoomControl={true}
          internalUsageAttributionIds={[ATTRIBUTION_ID]}
          style={{ width: "100%", height: "100%" }}
        >
          <CameraController target={cameraTarget} onZoomChange={setCurrentZoom} />

          <PlacesDiscoveryBridge
            searchTrigger={searchTrigger}
            bloomtnFlorists={bloomtnFlorists}
            onResults={onDiscoveredResults}
            onLoadingChange={onSearchingPlacesChange}
            onRegisterCenterSearch={handleRegisterCenterSearch}
          />

          {/* Subtle district anchors for all 38 districts when in state overview */}
          {showDistrictAnchors &&
            TAMIL_NADU_DISTRICTS.map((district) => (
              <AdvancedMarker
                key={`dist-${district.name}`}
                position={{ lat: district.lat, lng: district.lng }}
                title={`${district.name} District — Click to discover florists`}
                onClick={() => onSelectDistrict(district.name)}
              >
                <div className="tn-district-anchor">
                  <span className="tn-district-dot" />
                  <span className="tn-district-label">{district.name}</span>
                </div>
              </AdvancedMarker>
            ))}

          {/* Real Flower Shop & Vendor Markers */}
          {visiblePins.map((pin) => {
            const active = selectedPinId === pin.id;
            return (
              <AdvancedMarker
                key={pin.id}
                position={{ lat: pin.lat, lng: pin.lng }}
                title={pin.name}
                zIndex={active ? 40 : pin.kind === "approved" ? 30 : pin.kind === "pending" ? 20 : 10}
                onClick={() => onSelectPin(pin)}
              >
                <div
                  className={`tn-shop-marker tn-shop-marker--${pin.kind} ${
                    active ? "is-selected" : ""
                  }`}
                >
                  {pin.kind === "approved" ? (
                    <Star size={14} fill="currentColor" />
                  ) : pin.kind === "pending" ? (
                    <Clock size={14} />
                  ) : (
                    <Flower2 size={14} />
                  )}
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Customer's current location pin (only set after explicit user click) */}
          {userLocation && (
            <AdvancedMarker position={userLocation} title="Your current location" zIndex={50}>
              <div className="tn-user-marker" aria-label="Your current location">
                <span className="tn-user-marker-pulse" />
                <span className="tn-user-marker-dot" />
              </div>
            </AdvancedMarker>
          )}
        </GoogleMap>
      </APIProvider>

      {/* Top-right floating map controls overlay */}
      <div className="tn-map-overlay-actions">
        <button
          type="button"
          className="tn-map-chip-btn"
          onClick={() => centerSearchRef.current?.()}
          disabled={isSearchingPlaces}
        >
          {isSearchingPlaces ? <Loader2 size={13} className="spin" /> : <Search size={13} />}
          <span>Search This Area</span>
        </button>
        {(selectedDistrict !== "All Districts" || currentZoom > 8) && (
          <button type="button" className="tn-map-chip-btn" onClick={onReturnOverview}>
            <Navigation size={13} />
            <span>TN Overview</span>
          </button>
        )}
      </div>

      {/* Bottom-left Legend */}
      <div className="tn-map-legend" aria-label="Map marker legend">
        <span className="tn-legend-item">
          <span className="tn-legend-dot tn-legend-dot--approved" /> Approved Vendor
        </span>
        <span className="tn-legend-item">
          <span className="tn-legend-dot tn-legend-dot--pending" /> Pending Vendor
        </span>
        <span className="tn-legend-item">
          <span className="tn-legend-dot tn-legend-dot--discovered" /> Discovered Shop
        </span>
      </div>

      {/* Inline status / error toast over map */}
      {placesError && (
        <div className="tn-map-status-note" role="status">
          {placesError}
        </div>
      )}
    </div>
  );
};
