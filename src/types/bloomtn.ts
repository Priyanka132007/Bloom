export type FlowerId =
  | "pink-lily"
  | "white-lily"
  | "pink-rose"
  | "red-rose"
  | "white-rose"
  | "sunflower"
  | "tulip"
  | "orchid"
  | "peony"
  | "carnation"
  | "daisy"
  | "hydrangea"
  | "babys-breath"
  | "eucalyptus";

export type GardenSlug =
  | "roses"
  | "lilies"
  | "tulips"
  | "orchids"
  | "sunflowers"
  | "peonies"
  | "carnations"
  | "daisies"
  | "ranunculus"
  | "babys-breath"
  | "hydrangeas"
  | "eucalyptus";

export interface FlowerColorOption {
  id: string;
  label: string;
  hex: string;
  innerHex?: string;
}

export interface FlowerDefinition {
  id: FlowerId;
  name: string;
  category: "focal" | "rose" | "accent" | "filler" | "foliage";
  unitLabel: string;
  defaultPrice: number;
  description: string;
  defaultColorId: string;
  colors: FlowerColorOption[];
}

export interface GardenCollectionItem {
  slug: GardenSlug;
  index: string;
  name: string;
  shortDesc: string;
  story: string;
  image: string;
  originNote: string;
  stemPrice: number;
  unitLabel: string;
  mappedFlowerId: FlowerId;
  colors: FlowerColorOption[];
  careTips: string[];
  seasonality: string;
}

export type WrappingId =
  | "blush-pink"
  | "classic-white"
  | "kraft-paper"
  | "transparent"
  | "premium-layered";

export interface WrappingOption {
  id: WrappingId;
  name: string;
  description: string;
  price: number;
  outerHex: string;
  innerHex: string;
  opacity?: number;
  roughness: number;
}

export type RibbonId = "satin-pink" | "white" | "red" | "beige" | "burgundy" | "gold";

export interface RibbonOption {
  id: RibbonId;
  name: string;
  price: number;
  hex: string;
  sheenHex: string;
}

export type BouquetShapeId = "classic-dome" | "airy-meadow" | "cascading-atelier";

export type StudioMoodId = "ivory" | "blush" | "golden" | "meadow" | "evening";

export interface DecorationState {
  greetingCard: boolean;
  cardOccasion: string;
  recipientName?: string;
  senderName?: string;
  personalizedMessage: string;
  decorativeFillers: boolean;
  extraFoliage: boolean;
  editableCardSvg?: string;
}

export interface SelectedFlowerItem {
  flowerId: FlowerId;
  colorId: string;
  quantity: number;
}

export interface BouquetConfiguration {
  id: string;
  name: string;
  floristId: string;
  floristName: string;
  shape?: BouquetShapeId;
  mood?: StudioMoodId;
  arrangementSeed?: number;
  flowers: SelectedFlowerItem[];
  wrappingId: WrappingId;
  ribbonId: RibbonId;
  decorations: DecorationState;
}

export type OccasionName =
  | "Birthday"
  | "Anniversary"
  | "Wedding"
  | "Valentine's Day"
  | "Graduation"
  | "Just Because";

export type CollectionName =
  | "Roses"
  | "Lilies"
  | "Tulips"
  | "Orchids"
  | "Sunflowers"
  | "Peonies"
  | "Mixed Bouquets";

export interface ReadyBouquet {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  occasion: OccasionName;
  collection: CollectionName;
  primaryColor: "Pink" | "Red" | "White" | "Yellow" | "Peach" | "Mixed";
  price: number;
  isNew?: boolean;
  featuredRank: number;
  image: string;
  stemsSummary: string;
  presetConfig: {
    flowers: SelectedFlowerItem[];
    wrappingId: WrappingId;
    ribbonId: RibbonId;
  };
}

export type FloristVerificationStatus =
  | "demo_listing"
  | "unverified_lead"
  | "pending_vendor"
  | "approved_partner";

export interface RegisteredFlorist {
  id: string;
  slug: string;
  shopName: string;
  ownerName: string;
  city: string;
  district?: string;
  locality?: string;
  area: string;
  pincode?: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  image: string;
  secondaryImage: string;
  description: string;
  deliveryAreas: string[];
  deliveryVerified?: boolean;
  specialties: CollectionName[];
  startingBudget: number;
  verificationStatus: FloristVerificationStatus;
  placeId?: string;
  latitude?: number;
  longitude?: number;
  mapX: number; // schematic percentage 0..100
  mapY: number; // schematic percentage 0..100
  flowerPrices: Partial<Record<FlowerId, number>>;
  bouquetIds: string[];
}

export interface CartItem {
  cartItemId: string;
  kind: "custom" | "catalog";
  title: string;
  subtitle: string;
  floristName: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  customConfig?: BouquetConfiguration;
}

export interface SavedBouquetDesign {
  id: string;
  savedAt: string;
  totalEstimate: number;
  config: BouquetConfiguration;
}

export interface DemoOrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  city: string;
  area: string;
  addressLine: string;
  pincode: string;
  deliveryDate: string;
  deliverySlot: string;
  floristName: string;
  paymentNote: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  location: string;
  occasion: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
  category: string;
}

export type ThemeMode = "light" | "dark";
