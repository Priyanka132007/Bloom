import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  BouquetConfiguration,
  CartItem,
  DemoOrderRecord,
  FlowerId,
  ReadyBouquet,
  RegisteredFlorist,
  SavedBouquetDesign,
  ThemeMode,
} from "../types/bloomtn";
import {
  calculateBouquetBreakdown,
  DEMO_FLORISTS,
  FLOWERS_CATALOG,
  INITIAL_BOUQUET_CONFIG,
} from "../data/catalog";
import { decodeBouquetFromSearch } from "../utils/bouquetShare";

interface BloomContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  studioConfig: BouquetConfiguration;
  setStudioConfig: React.Dispatch<React.SetStateAction<BouquetConfiguration>>;
  addStemToBouquet: (flowerId: FlowerId, colorId: string, quantity: number) => void;
  loadReadyBouquetIntoStudio: (bouquet: ReadyBouquet) => void;
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addReadyBouquetToCart: (bouquet: ReadyBouquet) => void;
  addCustomBouquetToCart: (config: BouquetConfiguration) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  savedDesigns: SavedBouquetDesign[];
  saveCurrentDesign: (config: BouquetConfiguration) => void;
  deleteSavedDesign: (id: string) => void;
  florists: RegisteredFlorist[];
  orders: DemoOrderRecord[];
  lastOrder: DemoOrderRecord | null;
  placeDemoOrder: (order: DemoOrderRecord) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const BloomContext = createContext<BloomContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const BloomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>("bloomtn_theme_v2", "light")
  );

  const [studioConfig, setStudioConfig] = useState<BouquetConfiguration>(() => {
    const shared = decodeBouquetFromSearch(window.location.search);
    if (shared) return shared;
    return readStorage<BouquetConfiguration>("bloomtn_studio_v2", INITIAL_BOUQUET_CONFIG);
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>("bloomtn_cart_v2", [])
  );
  const [cartOpen, setCartOpen] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>("bloomtn_wishlist_v2", [])
  );

  const [savedDesigns, setSavedDesigns] = useState<SavedBouquetDesign[]>(() =>
    readStorage<SavedBouquetDesign[]>("bloomtn_saved_designs_v2", [])
  );

  const [orders, setOrders] = useState<DemoOrderRecord[]>(() =>
    readStorage<DemoOrderRecord[]>("bloomtn_demo_orders_v2", [])
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const florists = useMemo(() => DEMO_FLORISTS, []);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("bloomtn_theme_v2", JSON.stringify(theme));
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("bloomtn_studio_v2", JSON.stringify(studioConfig));
    } catch {
      // ignore
    }
  }, [studioConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem("bloomtn_cart_v2", JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem("bloomtn_wishlist_v2", JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem("bloomtn_saved_designs_v2", JSON.stringify(savedDesigns));
    } catch {
      // ignore
    }
  }, [savedDesigns]);

  useEffect(() => {
    try {
      window.localStorage.setItem("bloomtn_demo_orders_v2", JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Escape key closes cart drawer
  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const addStemToBouquet = useCallback(
    (flowerId: FlowerId, colorId: string, quantity: number) => {
      const def = FLOWERS_CATALOG.find((f) => f.id === flowerId);
      setStudioConfig((prev) => {
        const existing = prev.flowers.find((f) => f.flowerId === flowerId);
        if (existing) {
          return {
            ...prev,
            flowers: prev.flowers.map((f) =>
              f.flowerId === flowerId
                ? {
                    ...f,
                    colorId,
                    quantity: Math.min(24, f.quantity + quantity),
                  }
                : f
            ),
          };
        }
        return {
          ...prev,
          flowers: [
            ...prev.flowers,
            {
              flowerId,
              colorId: colorId || def?.defaultColorId || "soft-blush",
              quantity: Math.min(24, Math.max(1, quantity)),
            },
          ],
        };
      });
      showToast(`Added ${quantity} ${def?.name ?? "stem"} to My Bouquet`);
    },
    [showToast]
  );

  const loadReadyBouquetIntoStudio = useCallback((bouquet: ReadyBouquet) => {
    setStudioConfig((prev) => ({
      ...prev,
      id: `custom-${bouquet.id}-${Date.now()}`,
      name: `${bouquet.name} (Custom)`,
      flowers: bouquet.presetConfig.flowers.map((f) => ({ ...f })),
      wrappingId: bouquet.presetConfig.wrappingId,
      ribbonId: bouquet.presetConfig.ribbonId,
      decorations: {
        ...prev.decorations,
        cardOccasion: bouquet.occasion,
      },
    }));
  }, []);

  const addReadyBouquetToCart = useCallback(
    (bouquet: ReadyBouquet) => {
      setCartItems((prev) => {
        const existingId = `catalog-${bouquet.id}`;
        const existing = prev.find((i) => i.cartItemId === existingId);
        if (existing) {
          return prev.map((i) =>
            i.cartItemId === existingId ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          {
            cartItemId: existingId,
            kind: "catalog",
            title: bouquet.name,
            subtitle: bouquet.stemsSummary,
            floristName: "BloomTN Atelier (Demo)",
            unitPrice: bouquet.price,
            quantity: 1,
            image: bouquet.image,
          },
        ];
      });
      setCartOpen(true);
      showToast(`Added ${bouquet.name} to Bag`);
    },
    [showToast]
  );

  const addCustomBouquetToCart = useCallback(
    (config: BouquetConfiguration) => {
      const florist = florists.find((f) => f.id === config.floristId) ?? florists[0];
      const breakdown = calculateBouquetBreakdown(config, florist);
      if (breakdown.totalStems === 0) return;

      const summary = [
        breakdown.flowerLines.map((l) => `${l.quantity} ${l.name}`).join(" · "),
        breakdown.wrapping.name,
        breakdown.ribbon.name,
      ].join(" · ");

      setCartItems((prev) => [
        ...prev,
        {
          cartItemId: `custom-${Date.now()}`,
          kind: "custom",
          title: config.name.trim() || "Custom BloomTN Bouquet",
          subtitle: summary,
          floristName: config.floristName,
          unitPrice: breakdown.total,
          quantity: 1,
          customConfig: config,
        },
      ]);
      setCartOpen(true);
      showToast(`Added "${config.name}" to Bag`);
    },
    [florists, showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.cartItemId === cartItemId
            ? { ...i, quantity: Math.max(0, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback((cartItemId: string) => {
    setCartItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? "Removed from Wishlist" : "Saved to Wishlist");
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  const saveCurrentDesign = useCallback(
    (config: BouquetConfiguration) => {
      const florist = florists.find((f) => f.id === config.floristId) ?? florists[0];
      const breakdown = calculateBouquetBreakdown(config, florist);
      const record: SavedBouquetDesign = {
        id: `design-${Date.now()}`,
        savedAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        totalEstimate: breakdown.total,
        config: {
          ...config,
          id: `saved-${Date.now()}`,
        },
      };
      setSavedDesigns((prev) => [record, ...prev]);
      showToast(`Saved "${config.name}" to My Designs`);
    },
    [florists, showToast]
  );

  const deleteSavedDesign = useCallback(
    (id: string) => {
      setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
      showToast("Removed saved bouquet design");
    },
    [showToast]
  );

  const placeDemoOrder = useCallback((order: DemoOrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [cartItems]
  );

  const value: BloomContextValue = {
    theme,
    toggleTheme,
    studioConfig,
    setStudioConfig,
    addStemToBouquet,
    loadReadyBouquetIntoStudio,
    cartItems,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    addReadyBouquetToCart,
    addCustomBouquetToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    wishlistIds,
    toggleWishlist,
    savedDesigns,
    saveCurrentDesign,
    deleteSavedDesign,
    florists,
    orders,
    lastOrder: orders[0] ?? null,
    placeDemoOrder,
    toastMessage,
    showToast,
  };

  return <BloomContext.Provider value={value}>{children}</BloomContext.Provider>;
};

export function useBloom(): BloomContextValue {
  const ctx = useContext(BloomContext);
  if (!ctx) throw new Error("useBloom must be used inside BloomProvider");
  return ctx;
}
