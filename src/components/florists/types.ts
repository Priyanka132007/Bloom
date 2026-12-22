import { FloristVerificationStatus, RegisteredFlorist } from "../../types/bloomtn";

export type MapViewMode = "roadmap" | "hybrid";

export type ShopMarkerKind = "approved" | "pending" | "discovered";

export interface MapFloristPin {
  id: string;
  source: "google_places" | "bloomtn_verified";
  name: string;
  address: string;
  district: string;
  locality: string;
  lat: number;
  lng: number;
  phone?: string;
  photoUrl?: string;
  rating?: number;
  userRatingCount?: number;
  openNow?: boolean;
  googleMapsUri?: string;
  placeId?: string;
  kind: ShopMarkerKind;
  verificationStatus: FloristVerificationStatus | "discovered_live";
  bloomtnSlug?: string;
  bloomtnRecord?: RegisteredFlorist;
}

export interface CameraTarget {
  center: { lat: number; lng: number };
  zoom: number;
  nonce: number;
}
