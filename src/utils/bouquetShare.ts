import {
  BOUQUET_SHAPES,
  FLOWERS_CATALOG,
  INITIAL_BOUQUET_CONFIG,
  RIBBON_OPTIONS,
  STUDIO_MOODS,
  WRAPPING_OPTIONS,
} from "../data/catalog";
import {
  BouquetConfiguration,
  BouquetShapeId,
  FlowerId,
  RibbonId,
  SelectedFlowerItem,
  StudioMoodId,
  WrappingId,
} from "../types/bloomtn";

interface SharedBouquetPayload {
  n?: string;
  sh?: BouquetShapeId;
  m?: StudioMoodId;
  sd?: number;
  fl?: Array<[FlowerId, string, number]>;
  w?: WrappingId;
  r?: RibbonId;
  c?: boolean;
  o?: string;
  to?: string;
  fr?: string;
  msg?: string;
  df?: boolean;
  ef?: boolean;
}

function toBase64Url(input: string): string {
  const utf8Bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < utf8Bytes.length; i += 1) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeBouquetShareUrl(config: BouquetConfiguration): string {
  const payload: SharedBouquetPayload = {
    n: config.name.slice(0, 60),
    sh: config.shape ?? "classic-dome",
    m: config.mood ?? "ivory",
    sd: config.arrangementSeed ?? 1,
    fl: config.flowers
      .filter((f) => f.quantity > 0)
      .map((f) => [f.flowerId, f.colorId, f.quantity]),
    w: config.wrappingId,
    r: config.ribbonId,
    c: config.decorations.greetingCard,
    o: config.decorations.cardOccasion.slice(0, 40),
    to: (config.decorations.recipientName ?? "").slice(0, 40),
    fr: (config.decorations.senderName ?? "").slice(0, 40),
    msg: config.decorations.personalizedMessage.slice(0, 180),
    df: config.decorations.decorativeFillers,
    ef: config.decorations.extraFoliage,
  };

  const token = toBase64Url(JSON.stringify(payload));
  if (typeof window === "undefined") return `/#/bouquet-review?bouquet=${token}`;
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  return `${origin}${pathname}?bouquet=${token}#/bouquet-review`;
}

export function decodeBouquetFromSearch(search: string): BouquetConfiguration | null {
  try {
    const params = new URLSearchParams(search);
    const rawToken = params.get("bouquet");
    if (!rawToken || rawToken.length > 4096) return null;

    const parsed = JSON.parse(fromBase64Url(rawToken)) as SharedBouquetPayload;
    if (!parsed || typeof parsed !== "object") return null;

    const validFlowers: SelectedFlowerItem[] = [];
    if (Array.isArray(parsed.fl)) {
      for (const entry of parsed.fl) {
        if (!Array.isArray(entry) || entry.length < 3) continue;
        const [rawId, rawColorId, rawQty] = entry;
        const def = FLOWERS_CATALOG.find((f) => f.id === rawId);
        if (!def) continue;
        const colorValid = def.colors.some((c) => c.id === rawColorId);
        const qty = Math.max(1, Math.min(24, Math.floor(Number(rawQty) || 1)));
        validFlowers.push({
          flowerId: def.id,
          colorId: colorValid ? String(rawColorId) : def.defaultColorId,
          quantity: qty,
        });
      }
    }

    const shape: BouquetShapeId = BOUQUET_SHAPES.some((s) => s.id === parsed.sh)
      ? (parsed.sh as BouquetShapeId)
      : "classic-dome";

    const mood: StudioMoodId = STUDIO_MOODS.some((m) => m.id === parsed.m)
      ? (parsed.m as StudioMoodId)
      : "ivory";

    const wrappingId: WrappingId = WRAPPING_OPTIONS.some((w) => w.id === parsed.w)
      ? (parsed.w as WrappingId)
      : INITIAL_BOUQUET_CONFIG.wrappingId;

    const ribbonId: RibbonId = RIBBON_OPTIONS.some((r) => r.id === parsed.r)
      ? (parsed.r as RibbonId)
      : INITIAL_BOUQUET_CONFIG.ribbonId;

    return {
      ...INITIAL_BOUQUET_CONFIG,
      id: `shared-${Date.now()}`,
      name:
        typeof parsed.n === "string" && parsed.n.trim()
          ? parsed.n.trim().slice(0, 60)
          : INITIAL_BOUQUET_CONFIG.name,
      shape,
      mood,
      arrangementSeed: Math.max(1, Math.min(999, Math.floor(Number(parsed.sd) || 1))),
      flowers: validFlowers.length > 0 ? validFlowers : INITIAL_BOUQUET_CONFIG.flowers,
      wrappingId,
      ribbonId,
      decorations: {
        greetingCard: typeof parsed.c === "boolean" ? parsed.c : true,
        cardOccasion:
          typeof parsed.o === "string" && parsed.o.trim()
            ? parsed.o.trim().slice(0, 40)
            : INITIAL_BOUQUET_CONFIG.decorations.cardOccasion,
        recipientName:
          typeof parsed.to === "string"
            ? parsed.to.slice(0, 40)
            : INITIAL_BOUQUET_CONFIG.decorations.recipientName,
        senderName:
          typeof parsed.fr === "string"
            ? parsed.fr.slice(0, 40)
            : INITIAL_BOUQUET_CONFIG.decorations.senderName,
        personalizedMessage:
          typeof parsed.msg === "string"
            ? parsed.msg.slice(0, 180)
            : INITIAL_BOUQUET_CONFIG.decorations.personalizedMessage,
        decorativeFillers: Boolean(parsed.df),
        extraFoliage: Boolean(parsed.ef),
      },
    };
  } catch {
    return null;
  }
}
