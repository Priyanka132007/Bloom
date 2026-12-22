import {
  BouquetConfiguration,
  CollectionName,
  FaqEntry,
  FlowerDefinition,
  FlowerId,
  GardenCollectionItem,
  OccasionName,
  ReadyBouquet,
  RegisteredFlorist,
  RibbonOption,
  TestimonialItem,
  WrappingOption,
} from "../types/bloomtn";

// Verified locally generated editorial images (no fragile external URLs)
export const HERO_IMAGE = "/src/assets/images/hero_luxury_bouquet_1797353032109.jpg";
export const REF_BOUQUET_IMAGE = "/src/assets/images/bouquet_lilies_roses_ref_1797353032869.jpg";
export const CRIMSON_BOUQUET_IMAGE = "/src/assets/images/bouquet_crimson_velvet_1797353033304.jpg";
export const SUNLIT_BOUQUET_IMAGE = "/src/assets/images/bouquet_sunlit_tulip_1797353033397.jpg";
export const ORCHID_BOUQUET_IMAGE = "/src/assets/images/bouquet_white_orchid_1797353034332.jpg";
export const PEONY_BOUQUET_IMAGE = "/src/assets/images/bouquet_peony_pastel_1797844173017.jpg";
export const STORY_IMAGE = "/src/assets/images/editorial_brand_story_1797844172913.jpg";
export const SHOP_IVORY_IMAGE = "/src/assets/images/florist_shop_ivory_1797844171868.jpg";
export const SHOP_GARDEN_IMAGE = "/src/assets/images/florist_shop_garden_1797844173314.jpg";

export const COIMBATORE_AREAS = [
  "All Areas",
  "RS Puram",
  "Race Course",
  "Gandhipuram",
  "Peelamedu",
  "Saibaba Colony",
  "Saravanampatti",
] as const;

export const OCCASIONS: Array<{ name: OccasionName; caption: string }> = [
  { name: "Birthday", caption: "Joyful seasonal stems wrapped in keepsake linen" },
  { name: "Anniversary", caption: "Velvet roses and fragrant Oriental lilies" },
  { name: "Wedding", caption: "Bridal hand-tied posies and ceremony florals" },
  { name: "Valentine's Day", caption: "Long-stemmed crimson blooms and satin bows" },
  { name: "Graduation", caption: "Radiant sunflowers and bright ivory stems" },
  { name: "Just Because", caption: "Thoughtful stems for quiet everyday warmth" },
];

export const FLOWERS_CATALOG: FlowerDefinition[] = [
  {
    id: "pink-rose",
    name: "Pink Roses",
    category: "rose",
    unitLabel: "stem",
    defaultPrice: 55,
    description: "Spiral-layered blush pink garden roses with velvety ruffled inner petals.",
    defaultColorId: "soft-blush",
    colors: [
      { id: "soft-blush", label: "Pink", hex: "#F0B6C2", innerHex: "#DF8FA2" },
      { id: "peach-pink", label: "Peach", hex: "#F5BEB0", innerHex: "#E59684" },
      { id: "dusty-mauve", label: "Purple", hex: "#B98AA6", innerHex: "#875372" },
    ],
  },
  {
    id: "red-rose",
    name: "Red Roses",
    category: "rose",
    unitLabel: "stem",
    defaultPrice: 50,
    description: "Classic velvety crimson roses grown in highland Nilgiri climates.",
    defaultColorId: "crimson",
    colors: [
      { id: "crimson", label: "Red", hex: "#A81D31", innerHex: "#6D0E1D" },
      { id: "orange-rose", label: "Orange", hex: "#D96A3B", innerHex: "#9E3E18" },
    ],
  },
  {
    id: "white-rose",
    name: "White Roses",
    category: "rose",
    unitLabel: "stem",
    defaultPrice: 50,
    description: "Timeless ivory Avalanche roses with clean petal cupping.",
    defaultColorId: "pure-ivory",
    colors: [
      { id: "pure-ivory", label: "White", hex: "#FAF5EE", innerHex: "#EAE0D0" },
      { id: "warm-yellow", label: "Yellow", hex: "#F3DE8A", innerHex: "#D8BA54" },
    ],
  },
  {
    id: "pink-lily",
    name: "Pink Lilies",
    category: "focal",
    unitLabel: "stem",
    defaultPrice: 80,
    description: "Fragrant six-petal Oriental lilies paired with fresh green buds.",
    defaultColorId: "blush-pink",
    colors: [
      { id: "blush-pink", label: "Pink", hex: "#F2B8C6", innerHex: "#E88DA4" },
      { id: "coral-peach", label: "Peach", hex: "#F5C2B8", innerHex: "#E59180" },
      { id: "stargazer", label: "Red", hex: "#C84B6E", innerHex: "#8E2643" },
    ],
  },
  {
    id: "white-lily",
    name: "White Lilies",
    category: "focal",
    unitLabel: "stem",
    defaultPrice: 80,
    description: "Pure Casablanca white lilies with golden stamens and glossy leaves.",
    defaultColorId: "ivory-white",
    colors: [
      { id: "ivory-white", label: "White", hex: "#FAF7F2", innerHex: "#E6E4C9" },
      { id: "butter-yellow", label: "Yellow", hex: "#F7E7A9", innerHex: "#D9BD5B" },
    ],
  },
  {
    id: "tulip",
    name: "Tulips",
    category: "accent",
    unitLabel: "stem",
    defaultPrice: 95,
    description: "Smooth cupped petals on crisp emerald stems.",
    defaultColorId: "blush-tulip",
    colors: [
      { id: "blush-tulip", label: "Pink", hex: "#F3AAB7", innerHex: "#E48195" },
      { id: "ivory-tulip", label: "White", hex: "#F8F3EA", innerHex: "#ECE1CD" },
      { id: "yellow-tulip", label: "Yellow", hex: "#F4CE5C", innerHex: "#D8A92E" },
      { id: "purple-tulip", label: "Purple", hex: "#8B5E8C", innerHex: "#5B325C" },
      { id: "orange-tulip", label: "Orange", hex: "#E8824B", innerHex: "#B54D1F" },
    ],
  },
  {
    id: "orchid",
    name: "Orchids",
    category: "accent",
    unitLabel: "spray",
    defaultPrice: 120,
    description: "Arching sprays of moth orchids with sculptural lip petals.",
    defaultColorId: "white-orchid",
    colors: [
      { id: "white-orchid", label: "White", hex: "#FCFBF8", innerHex: "#E8C956" },
      { id: "purple-orchid", label: "Purple", hex: "#A8558A", innerHex: "#6D2354" },
      { id: "pink-orchid", label: "Pink", hex: "#F2C6D2", innerHex: "#C96A88" },
    ],
  },
  {
    id: "sunflower",
    name: "Sunflowers",
    category: "focal",
    unitLabel: "stem",
    defaultPrice: 70,
    description: "Radiant golden-petalled blooms with dark textured seed centers.",
    defaultColorId: "golden-sun",
    colors: [
      { id: "golden-sun", label: "Yellow", hex: "#F2B705", innerHex: "#3D2719" },
      { id: "amber-orange", label: "Orange", hex: "#DC7A22", innerHex: "#3A2116" },
    ],
  },
  {
    id: "peony",
    name: "Peonies",
    category: "focal",
    unitLabel: "stem",
    defaultPrice: 140,
    description: "Lush multi-tiered peonies with cloud-like scalloped petals.",
    defaultColorId: "blush-peony",
    colors: [
      { id: "blush-peony", label: "Pink", hex: "#F3C3CE", innerHex: "#DC8FA2" },
      { id: "ivory-peony", label: "White", hex: "#FAF6EF", innerHex: "#E9DDD0" },
      { id: "coral-peony", label: "Peach", hex: "#F4B49C", innerHex: "#DE7C5B" },
      { id: "berry-peony", label: "Red", hex: "#9E2E48", innerHex: "#681629" },
    ],
  },
  {
    id: "carnation",
    name: "Carnations",
    category: "rose",
    unitLabel: "stem",
    defaultPrice: 35,
    description: "Ruffled long-lasting blooms adding rich texture and softness.",
    defaultColorId: "peach-carnation",
    colors: [
      { id: "peach-carnation", label: "Peach", hex: "#F6C3B0", innerHex: "#E0977B" },
      { id: "pink-carnation", label: "Pink", hex: "#EFA9B9", innerHex: "#D2798E" },
      { id: "white-carnation", label: "White", hex: "#FAF7F2", innerHex: "#E6DDD0" },
      { id: "purple-carnation", label: "Purple", hex: "#A47BA8", innerHex: "#724976" },
    ],
  },
  {
    id: "daisy",
    name: "Daisies",
    category: "accent",
    unitLabel: "stem",
    defaultPrice: 35,
    description: "Fresh sunlit meadow daisies with delicate radiating petals.",
    defaultColorId: "white-daisy",
    colors: [
      { id: "white-daisy", label: "White", hex: "#FCFBF8", innerHex: "#EAB839" },
      { id: "yellow-daisy", label: "Yellow", hex: "#F9DF80", innerHex: "#C98D19" },
      { id: "pink-daisy", label: "Pink", hex: "#F4C2CE", innerHex: "#E2A634" },
    ],
  },
  {
    id: "hydrangea",
    name: "Hydrangeas",
    category: "focal",
    unitLabel: "stem",
    defaultPrice: 135,
    description: "Lush multi-floret cloud heads of sculpted four-petal hydrangea blooms.",
    defaultColorId: "ivory-hydrangea",
    colors: [
      { id: "ivory-hydrangea", label: "White", hex: "#FAF7F2", innerHex: "#E3E8D8" },
      { id: "blush-hydrangea", label: "Pink", hex: "#F3CBD6", innerHex: "#E09FB2" },
      { id: "blue-hydrangea", label: "Blue", hex: "#B7CCE8", innerHex: "#87A6D4" },
      { id: "lilac-hydrangea", label: "Purple", hex: "#CEC0E4", innerHex: "#9F8BC4" },
    ],
  },
  {
    id: "babys-breath",
    name: "Baby's Breath",
    category: "filler",
    unitLabel: "bunch",
    defaultPrice: 40,
    description: "Airy clouds of gypsophila blossoms softening the bouquet rim.",
    defaultColorId: "cloud-white",
    colors: [
      { id: "cloud-white", label: "White", hex: "#FFFFFF", innerHex: "#F4EFE6" },
      { id: "blush-mist", label: "Pink", hex: "#F7DCE2", innerHex: "#EBB8C5" },
    ],
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    category: "foliage",
    unitLabel: "bunch",
    defaultPrice: 45,
    description: "Aromatic silver-dollar eucalyptus giving architectural balance.",
    defaultColorId: "sage-silver",
    colors: [
      { id: "sage-silver", label: "Sage", hex: "#697B68", innerHex: "#4F624E" },
      { id: "deep-green", label: "Forest", hex: "#3F5E45", innerHex: "#2B4631" },
    ],
  },
];

// All 12 Flower Garden collections requested (mapped cleanly to studio 3D species)
export const GARDEN_COLLECTIONS: GardenCollectionItem[] = [
  {
    slug: "roses",
    index: "01",
    name: "Roses",
    shortDesc: "Spiral-petalled garden & highland roses in blush, crimson, and ivory.",
    story:
      "Hand-selected every morning from Nilgiri and Bengaluru highland growers, our roses are conditioned in cool spring water so their velvety outer guard petals unfurl gradually over days.",
    image: CRIMSON_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Highland growers",
    stemPrice: 55,
    unitLabel: "stem",
    mappedFlowerId: "pink-rose",
    colors: [
      { id: "soft-blush", label: "Pink", hex: "#F0B6C2", innerHex: "#DF8FA2" },
      { id: "peach-pink", label: "Peach", hex: "#F5BEB0", innerHex: "#E59684" },
      { id: "dusty-mauve", label: "Purple", hex: "#B98AA6", innerHex: "#875372" },
    ],
    careTips: ["Trim stems at a 45° angle every 2 days.", "Remove leaves below the waterline.", "Keep away from direct afternoon heat."],
    seasonality: "Available year-round (demo listing)",
  },
  {
    slug: "lilies",
    index: "02",
    name: "Lilies",
    shortDesc: "Fragrant Oriental & Casablanca lilies paired with unopened green buds.",
    story:
      "Known for their star-like symmetry and luminous scent, lilies bring effortless presence to anniversary and celebration bouquets as each crisp bud opens in sequence.",
    image: REF_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Cool-climate nurseries",
    stemPrice: 80,
    unitLabel: "stem",
    mappedFlowerId: "pink-lily",
    colors: [
      { id: "blush-pink", label: "Pink", hex: "#F2B8C6", innerHex: "#E88DA4" },
      { id: "coral-peach", label: "Peach", hex: "#F5C2B8", innerHex: "#E59180" },
      { id: "stargazer", label: "Red", hex: "#C84B6E", innerHex: "#8E2643" },
    ],
    careTips: ["Gently remove dark pollen anthers once open.", "Refresh vase water every 48 hours."],
    seasonality: "Peak fragrance year-round (demo listing)",
  },
  {
    slug: "tulips",
    index: "03",
    name: "Tulips",
    shortDesc: "Sculptural cupped blooms that continue gracefully reaching toward light.",
    story:
      "Loved for their minimalist silhouette and soft satin finish, tulips lend a contemporary gallery poise to pastel and monochrome bouquets alike.",
    image: SUNLIT_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Seasonal imports",
    stemPrice: 95,
    unitLabel: "stem",
    mappedFlowerId: "tulip",
    colors: [
      { id: "blush-tulip", label: "Pink", hex: "#F3AAB7", innerHex: "#E48195" },
      { id: "ivory-tulip", label: "White", hex: "#F8F3EA", innerHex: "#ECE1CD" },
      { id: "yellow-tulip", label: "Yellow", hex: "#F4CE5C", innerHex: "#D8A92E" },
      { id: "purple-tulip", label: "Purple", hex: "#8B5E8C", innerHex: "#5B325C" },
    ],
    careTips: ["Place in cool shallow water (5–7 cm).", "Wrap in paper for 2 hours to straighten stems."],
    seasonality: "Seasonal availability (demo listing)",
  },
  {
    slug: "orchids",
    index: "04",
    name: "Orchids",
    shortDesc: "Arching Phalaenopsis sprays that bring quiet architectural luxury.",
    story:
      "Orchids offer extraordinary longevity and graceful cascading rhythm, prized for wedding bouquets, housewarmings, and serene modern interiors.",
    image: ORCHID_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Greenhouse sprays",
    stemPrice: 120,
    unitLabel: "spray",
    mappedFlowerId: "orchid",
    colors: [
      { id: "white-orchid", label: "White", hex: "#FCFBF8", innerHex: "#E8C956" },
      { id: "purple-orchid", label: "Purple", hex: "#A8558A", innerHex: "#6D2354" },
      { id: "pink-orchid", label: "Pink", hex: "#F2C6D2", innerHex: "#C96A88" },
    ],
    careTips: ["Mist lightly in dry indoor rooms.", "Avoid cold drafts directly on blooms."],
    seasonality: "Available year-round (demo listing)",
  },
  {
    slug: "sunflowers",
    index: "05",
    name: "Sunflowers",
    shortDesc: "Warm golden petals framing deep chocolate-textured seed discs.",
    story:
      "Bold yet grounded, sunflowers radiate warmth for graduations, congratulations, and sunlit thank-you bouquets wrapped in organic kraft paper.",
    image: SUNLIT_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Regional farms",
    stemPrice: 70,
    unitLabel: "stem",
    mappedFlowerId: "sunflower",
    colors: [
      { id: "golden-sun", label: "Yellow", hex: "#F2B705", innerHex: "#3D2719" },
      { id: "amber-orange", label: "Orange", hex: "#DC7A22", innerHex: "#3A2116" },
    ],
    careTips: ["Strip excess leaves to preserve water.", "Recut stems straight across every 3 days."],
    seasonality: "Bright summer & autumn (demo listing)",
  },
  {
    slug: "peonies",
    index: "06",
    name: "Peonies",
    shortDesc: "Lush cloud-like layers of silk petals in romantic blush and cream.",
    story:
      "Adored as the crown jewel of editorial floristry, peonies open from compact rounded buds into breathtaking multi-layered rosettes.",
    image: PEONY_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Curated seasonal lots",
    stemPrice: 140,
    unitLabel: "stem",
    mappedFlowerId: "peony",
    colors: [
      { id: "blush-peony", label: "Pink", hex: "#F3C3CE", innerHex: "#DC8FA2" },
      { id: "ivory-peony", label: "White", hex: "#FAF6EF", innerHex: "#E9DDD0" },
      { id: "coral-peony", label: "Peach", hex: "#F4B49C", innerHex: "#DE7C5B" },
    ],
    careTips: ["Rinse lightly if buds feel slightly sticky.", "Display in cool rooms to extend bloom time."],
    seasonality: "Limited seasonal blooms (demo listing)",
  },
  {
    slug: "carnations",
    index: "07",
    name: "Carnations",
    shortDesc: "Delicately serrated ruffles prized for velvety texture and endurance.",
    story:
      "Modern heirloom carnations bring muted antique blush, peach, and lavender tones that anchor multi-texture bouquets with lasting poise.",
    image: SHOP_GARDEN_IMAGE,
    originNote: "Demonstration sourcing note · Local greenhouse",
    stemPrice: 35,
    unitLabel: "stem",
    mappedFlowerId: "carnation",
    colors: [
      { id: "peach-carnation", label: "Peach", hex: "#F6C3B0", innerHex: "#E0977B" },
      { id: "pink-carnation", label: "Pink", hex: "#EFA9B9", innerHex: "#D2798E" },
      { id: "white-carnation", label: "White", hex: "#FAF7F2", innerHex: "#E6DDD0" },
    ],
    careTips: ["Snip stems cleanly and use fresh lukewarm water.", "Lasts up to 10–14 days with trimming."],
    seasonality: "Available year-round (demo listing)",
  },
  {
    slug: "daisies",
    index: "08",
    name: "Daisies",
    shortDesc: "Fresh meadow brightness with golden tufted centers and crisp rays.",
    story:
      "Effortless and genuine, daisies bring quiet sunlit joy to everyday bouquets and thoughtful just-because gifting.",
    image: HERO_IMAGE,
    originNote: "Demonstration sourcing note · Regional farms",
    stemPrice: 35,
    unitLabel: "stem",
    mappedFlowerId: "daisy",
    colors: [
      { id: "white-daisy", label: "White", hex: "#FCFBF8", innerHex: "#EAB839" },
      { id: "yellow-daisy", label: "Yellow", hex: "#F9DF80", innerHex: "#C98D19" },
      { id: "pink-daisy", label: "Pink", hex: "#F4C2CE", innerHex: "#E2A634" },
    ],
    careTips: ["Keep water crisp and clear.", "Trim 1 cm from stems every other day."],
    seasonality: "Available year-round (demo listing)",
  },
  {
    slug: "ranunculus",
    index: "09",
    name: "Ranunculus",
    shortDesc: "Paper-thin concentric swirls resembling miniature silk roses.",
    story:
      "With dozens of tissue-delicate petals spiralling tight at the heart, ranunculus brings painterly depth to bridal and editorial arrangements. (Previewed with Peony geometry inside the 3D Studio.)",
    image: PEONY_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Specialty seasonal",
    stemPrice: 110,
    unitLabel: "stem",
    mappedFlowerId: "peony",
    colors: [
      { id: "coral-peony", label: "Peach", hex: "#F4B49C", innerHex: "#DE7C5B" },
      { id: "blush-peony", label: "Pink", hex: "#F3C3CE", innerHex: "#DC8FA2" },
      { id: "ivory-peony", label: "White", hex: "#FAF6EF", innerHex: "#E9DDD0" },
    ],
    careTips: ["Support hollow stems with shallow cool water.", "Keep away from ripening fruit."],
    seasonality: "Cool-season specialty (demo listing)",
  },
  {
    slug: "babys-breath",
    index: "10",
    name: "Baby's Breath",
    shortDesc: "Airy white gypsophila clouds that soften and frame focal blooms.",
    story:
      "Light as morning mist, baby's breath introduces negative space, delicacy, and timeless romance between sculptural roses and lilies.",
    image: REF_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Daily atelier staple",
    stemPrice: 40,
    unitLabel: "bunch",
    mappedFlowerId: "babys-breath",
    colors: [
      { id: "cloud-white", label: "White", hex: "#FFFFFF", innerHex: "#F4EFE6" },
      { id: "blush-mist", label: "Pink", hex: "#F7DCE2", innerHex: "#EBB8C5" },
    ],
    careTips: ["Mist lightly; also dries gracefully for keepsake vases."],
    seasonality: "Available year-round (demo listing)",
  },
  {
    slug: "hydrangeas",
    index: "11",
    name: "Hydrangeas",
    shortDesc: "Generous domed cloud blooms that add quiet volume and softness.",
    story:
      "A single lush hydrangea head anchors airy luxury bouquets with cloud-like fullness and delicate botanical gradients.",
    image: PEONY_BOUQUET_IMAGE,
    originNote: "Demonstration sourcing note · Highland nurseries",
    stemPrice: 135,
    unitLabel: "stem",
    mappedFlowerId: "hydrangea",
    colors: [
      { id: "ivory-hydrangea", label: "White", hex: "#FAF7F2", innerHex: "#E3E8D8" },
      { id: "blush-hydrangea", label: "Pink", hex: "#F3CBD6", innerHex: "#E09FB2" },
      { id: "blue-hydrangea", label: "Blue", hex: "#B7CCE8", innerHex: "#87A6D4" },
      { id: "lilac-hydrangea", label: "Purple", hex: "#CEC0E4", innerHex: "#9F8BC4" },
    ],
    careTips: ["Submerge drooping heads briefly in cool water to revive.", "Mist petals daily."],
    seasonality: "Peak monsoon & winter (demo listing)",
  },
  {
    slug: "eucalyptus",
    index: "12",
    name: "Eucalyptus",
    shortDesc: "Aromatic silver-sage foliage creating airy organic structure.",
    story:
      "Our signature silver-dollar eucalyptus provides cool botanical contrast against warm blush and ivory blooms, releasing a subtle calming scent.",
    image: STORY_IMAGE,
    originNote: "Demonstration sourcing note · Nilgiri foliage",
    stemPrice: 45,
    unitLabel: "bunch",
    mappedFlowerId: "eucalyptus",
    colors: [
      { id: "sage-silver", label: "Sage", hex: "#697B68", innerHex: "#4F624E" },
      { id: "deep-green", label: "Forest", hex: "#3F5E45", innerHex: "#2B4631" },
    ],
    careTips: ["Strip submerged leaves before arranging.", "Hangs and dries beautifully indoors."],
    seasonality: "Available year-round (demo listing)",
  },
];

export const WRAPPING_OPTIONS: WrappingOption[] = [
  {
    id: "premium-layered",
    name: "Premium Layered",
    description: "Architectural folds of warm ivory and soft blush Korean linen paper.",
    price: 50,
    outerHex: "#FAF6EE",
    innerHex: "#F2D4D7",
    roughness: 0.78,
  },
  {
    id: "blush-pink",
    name: "Blush Pink",
    description: "Matte cotton-touch blush rose floral wrap with collar pleats.",
    price: 35,
    outerHex: "#F2D0D5",
    innerHex: "#F9EAEB",
    roughness: 0.75,
  },
  {
    id: "classic-white",
    name: "White",
    description: "Crisp gallery white matte botanical wrap.",
    price: 35,
    outerHex: "#FDFBF7",
    innerHex: "#F2ECE3",
    roughness: 0.72,
  },
  {
    id: "kraft-paper",
    name: "Kraft Paper",
    description: "Organic textured kraft sleeve for warm artisanal charm.",
    price: 25,
    outerHex: "#C7A784",
    innerHex: "#DFC8AC",
    roughness: 0.92,
  },
  {
    id: "transparent",
    name: "Transparent",
    description: "Frosted clear veil highlighting natural green stems.",
    price: 30,
    outerHex: "#F5F7F8",
    innerHex: "#FFFFFF",
    opacity: 0.36,
    roughness: 0.18,
  },
];

export const RIBBON_OPTIONS: RibbonOption[] = [
  { id: "satin-pink", name: "Pink Satin", price: 20, hex: "#E6A8B4", sheenHex: "#F9DADF" },
  { id: "white", name: "White Satin", price: 20, hex: "#F7F3EB", sheenHex: "#FFFFFF" },
  { id: "red", name: "Red Satin", price: 20, hex: "#B22234", sheenHex: "#E05A6B" },
  { id: "beige", name: "Beige Satin", price: 20, hex: "#D6C1A6", sheenHex: "#EFE2D0" },
  { id: "burgundy", name: "Burgundy Satin", price: 25, hex: "#713D4C", sheenHex: "#A16274" },
  { id: "gold", name: "Champagne Gold", price: 30, hex: "#C8A45D", sheenHex: "#EED79E" },
];

export const DECORATION_PRICES = {
  greetingCard: 40,
  personalizedMessage: 0,
  decorativeFillers: 70,
  extraFoliage: 60,
};

export const BOUQUET_SHAPES = [
  {
    id: "classic-dome" as const,
    name: "Classic Dome",
    description: "Balanced symmetrical round atelier silhouette with tightly nestled blooms.",
  },
  {
    id: "airy-meadow" as const,
    name: "Airy Meadow",
    description: "Organic varied stem heights and breezy wildflower spacing.",
  },
  {
    id: "cascading-atelier" as const,
    name: "Cascading Atelier",
    description: "Elevated focal lilies with trailing eucalyptus and orchid accents.",
  },
];

export const STUDIO_MOODS = [
  {
    id: "ivory" as const,
    name: "Warm Ivory",
    bgHex: "#F7F3EB",
    swatchHex: "#F7F3EB",
    keyHex: "#fff4e8",
    fillHex: "#f3e4eb",
    hemiSky: "#fffaf4",
    hemiGround: "#d8c6be",
    plinthHex: "#ECE4D8",
    keyIntensity: 1.5,
  },
  {
    id: "blush" as const,
    name: "Blush Hour",
    bgHex: "#F5E8E8",
    swatchHex: "#F2D4D7",
    keyHex: "#ffecee",
    fillHex: "#ead3db",
    hemiSky: "#fff5f6",
    hemiGround: "#d8bfc6",
    plinthHex: "#EEDFE1",
    keyIntensity: 1.45,
  },
  {
    id: "golden" as const,
    name: "Golden Sunlit",
    bgHex: "#F6EFE2",
    swatchHex: "#EBD6AE",
    keyHex: "#ffe6bd",
    fillHex: "#f3e2d3",
    hemiSky: "#fff8eb",
    hemiGround: "#d4be9f",
    plinthHex: "#EBE0CE",
    keyIntensity: 1.62,
  },
  {
    id: "meadow" as const,
    name: "Sage Meadow",
    bgHex: "#EDF1EC",
    swatchHex: "#BAC6B8",
    keyHex: "#fafcf6",
    fillHex: "#dfe9dd",
    hemiSky: "#f8fbf6",
    hemiGround: "#bfc9bd",
    plinthHex: "#E1E7DF",
    keyIntensity: 1.48,
  },
  {
    id: "evening" as const,
    name: "Candlelit Rose",
    bgHex: "#2F2227",
    swatchHex: "#713D4C",
    keyHex: "#ffdcb8",
    fillHex: "#a17586",
    hemiSky: "#d7bfc8",
    hemiGround: "#5e434d",
    plinthHex: "#46343A",
    keyIntensity: 1.38,
  },
];

export const INITIAL_BOUQUET_CONFIG: BouquetConfiguration = {
  id: "custom-signature-1",
  name: "Coimbatore Blush Signature",
  floristId: "bloomtn-atelier",
  floristName: "BloomTN Atelier (Demo Standard)",
  shape: "classic-dome",
  mood: "ivory",
  arrangementSeed: 1,
  flowers: [
    { flowerId: "pink-lily", colorId: "blush-pink", quantity: 3 },
    { flowerId: "pink-rose", colorId: "soft-blush", quantity: 5 },
    { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
    { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
  ],
  wrappingId: "premium-layered",
  ribbonId: "satin-pink",
  decorations: {
    greetingCard: true,
    cardOccasion: "Anniversary",
    recipientName: "Ananya",
    senderName: "Karthik",
    personalizedMessage: "To moments that bloom effortlessly in every season.",
    decorativeFillers: false,
    extraFoliage: false,
  },
};

export const READY_BOUQUETS: ReadyBouquet[] = [
  {
    id: "rb-blush-atelier",
    name: "The Blush Atelier",
    subtitle: "Pink Oriental Lilies, Blush Roses & Baby's Breath",
    description: "Our signature layered arrangement balancing fragrant pink lilies with velvety blush roses and airy gypsophila.",
    occasion: "Anniversary",
    collection: "Mixed Bouquets",
    primaryColor: "Pink",
    price: 925,
    featuredRank: 1,
    image: REF_BOUQUET_IMAGE,
    stemsSummary: "3 Pink Lilies · 6 Pink Roses · Baby's Breath · Layered Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "pink-lily", colorId: "blush-pink", quantity: 3 },
        { flowerId: "pink-rose", colorId: "soft-blush", quantity: 6 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 3 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 3 },
      ],
      wrappingId: "premium-layered",
      ribbonId: "satin-pink",
    },
  },
  {
    id: "rb-peony-reverie",
    name: "Peony & Silk Reverie",
    subtitle: "Blush Peonies, Peach Carnations & Ivory Baby's Breath",
    description: "A painterly editorial hand-tie evoking sunlit courtyard gardens wrapped in warm blush linen paper.",
    occasion: "Wedding",
    collection: "Peonies",
    primaryColor: "Peach",
    price: 1290,
    isNew: true,
    featuredRank: 2,
    image: PEONY_BOUQUET_IMAGE,
    stemsSummary: "4 Peonies · 4 Carnations · 2 Baby's Breath · Layered Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "peony", colorId: "blush-peony", quantity: 4 },
        { flowerId: "carnation", colorId: "peach-carnation", quantity: 4 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
      ],
      wrappingId: "premium-layered",
      ribbonId: "beige",
    },
  },
  {
    id: "rb-crimson-sonnet",
    name: "Crimson Velvet Sonnet",
    subtitle: "Long-Stemmed Highland Red Roses & Burgundy Ribbon",
    description: "Twelve richly fragrant crimson roses cradled in crisp gallery white Korean paper with a burgundy bow.",
    occasion: "Valentine's Day",
    collection: "Roses",
    primaryColor: "Red",
    price: 890,
    featuredRank: 3,
    image: CRIMSON_BOUQUET_IMAGE,
    stemsSummary: "12 Red Roses · 2 Baby's Breath · 2 Eucalyptus · White Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "red-rose", colorId: "crimson", quantity: 12 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
        { flowerId: "eucalyptus", colorId: "deep-green", quantity: 2 },
      ],
      wrappingId: "classic-white",
      ribbonId: "burgundy",
    },
  },
  {
    id: "rb-sunlit-tulip",
    name: "Sunlit Meadow Kraft",
    subtitle: "Golden Sunflowers, Tulips & White Garden Roses",
    description: "Bright, optimistic blooms tied in organic kraft paper for milestone graduations and cheerful celebrations.",
    occasion: "Graduation",
    collection: "Sunflowers",
    primaryColor: "Yellow",
    price: 830,
    isNew: true,
    featuredRank: 4,
    image: SUNLIT_BOUQUET_IMAGE,
    stemsSummary: "3 Sunflowers · 4 Tulips · 2 White Roses · Kraft Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "sunflower", colorId: "golden-sun", quantity: 3 },
        { flowerId: "tulip", colorId: "blush-tulip", quantity: 4 },
        { flowerId: "white-rose", colorId: "pure-ivory", quantity: 2 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
      ],
      wrappingId: "kraft-paper",
      ribbonId: "white",
    },
  },
  {
    id: "rb-white-orchid",
    name: "Casablanca Orchid Grace",
    subtitle: "White Phalaenopsis Orchids, Lilies & Gold Satin",
    description: "Serene ivory orchid sprays intertwined with pure Casablanca lilies and finished with champagne satin.",
    occasion: "Wedding",
    collection: "Orchids",
    primaryColor: "White",
    price: 1090,
    featuredRank: 5,
    image: ORCHID_BOUQUET_IMAGE,
    stemsSummary: "4 Orchid Sprays · 3 White Lilies · Eucalyptus · Gold Bow",
    presetConfig: {
      flowers: [
        { flowerId: "orchid", colorId: "white-orchid", quantity: 4 },
        { flowerId: "white-lily", colorId: "ivory-white", quantity: 3 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 3 },
      ],
      wrappingId: "classic-white",
      ribbonId: "gold",
    },
  },
  {
    id: "rb-morning-tulips",
    name: "RS Puram Morning Bloom",
    subtitle: "Blush Tulips, Pink Roses & Airy Gypsophila",
    description: "Soft spring tones gathered loosely for birthdays, brunches, and warm home gifting.",
    occasion: "Birthday",
    collection: "Tulips",
    primaryColor: "Pink",
    price: 785,
    featuredRank: 6,
    image: HERO_IMAGE,
    stemsSummary: "4 Blush Tulips · 4 Pink Roses · 2 Baby's Breath · Blush Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "tulip", colorId: "blush-tulip", quantity: 4 },
        { flowerId: "pink-rose", colorId: "soft-blush", quantity: 4 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
      ],
      wrappingId: "blush-pink",
      ribbonId: "satin-pink",
    },
  },
  {
    id: "rb-ivory-lilies",
    name: "Race Course Serenade",
    subtitle: "Casablanca White Lilies & Avalanche Roses",
    description: "Calm monochrome ivory stems wrapped cleanly for quiet gestures and thoughtful housewarmings.",
    occasion: "Just Because",
    collection: "Lilies",
    primaryColor: "White",
    price: 750,
    featuredRank: 7,
    image: ORCHID_BOUQUET_IMAGE,
    stemsSummary: "4 White Lilies · 4 White Roses · 2 Baby's Breath · Layered Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "white-lily", colorId: "ivory-white", quantity: 4 },
        { flowerId: "white-rose", colorId: "pure-ivory", quantity: 4 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
      ],
      wrappingId: "premium-layered",
      ribbonId: "white",
    },
  },
  {
    id: "rb-daisy-meadow",
    name: "Sage & Daisy Postcard",
    subtitle: "White Daisies, Peach Carnations & Silver Eucalyptus",
    description: "Unfussy and bright, arranged in a relaxed meadow shape for everyday smiles.",
    occasion: "Just Because",
    collection: "Mixed Bouquets",
    primaryColor: "Mixed",
    price: 620,
    isNew: true,
    featuredRank: 8,
    image: SHOP_GARDEN_IMAGE,
    stemsSummary: "5 Daisies · 4 Carnations · 2 Eucalyptus · Kraft Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "daisy", colorId: "white-daisy", quantity: 5 },
        { flowerId: "carnation", colorId: "peach-carnation", quantity: 4 },
        { flowerId: "eucalyptus", colorId: "sage-silver", quantity: 2 },
      ],
      wrappingId: "kraft-paper",
      ribbonId: "beige",
    },
  },
  {
    id: "rb-rose-quartet",
    name: "Blush Velvet Keepsake",
    subtitle: "Blush Roses, Peonies & Soft Satin Ribbon",
    description: "A collector's birthday bouquet mixing velvety garden roses with lush layered peonies.",
    occasion: "Birthday",
    collection: "Roses",
    primaryColor: "Pink",
    price: 1180,
    featuredRank: 9,
    image: PEONY_BOUQUET_IMAGE,
    stemsSummary: "6 Pink Roses · 3 Peonies · 2 Baby's Breath · Blush Wrap",
    presetConfig: {
      flowers: [
        { flowerId: "pink-rose", colorId: "soft-blush", quantity: 6 },
        { flowerId: "peony", colorId: "blush-peony", quantity: 3 },
        { flowerId: "babys-breath", colorId: "cloud-white", quantity: 2 },
      ],
      wrappingId: "blush-pink",
      ribbonId: "satin-pink",
    },
  },
];

export const DEMO_FLORISTS: RegisteredFlorist[] = [
  {
    id: "bloomtn-atelier",
    slug: "bloomtn-atelier-rs-puram",
    shopName: "BloomTN Atelier Studio",
    ownerName: "BloomTN Curated Demo",
    city: "Coimbatore",
    district: "Coimbatore",
    locality: "RS Puram",
    area: "RS Puram",
    pincode: "641002",
    address: "18 DB Road (Demo Address), RS Puram, Coimbatore 641002",
    phone: "+91 422 000 0101 (Demo)",
    email: "atelier-demo@bloomtn.example",
    hours: "Mon–Sun · 9:00 AM – 8:30 PM",
    image: SHOP_IVORY_IMAGE,
    secondaryImage: STORY_IMAGE,
    description:
      "Flagship demonstration floral boutique showcasing BloomTN's editorial wrapping standards, fresh-stem pricing reference, and custom 5D bouquet fulfillment workflow.",
    deliveryAreas: ["RS Puram", "Race Course", "Saibaba Colony", "Gandhipuram"],
    deliveryVerified: false,
    specialties: ["Lilies", "Roses", "Peonies", "Mixed Bouquets"],
    startingBudget: 620,
    verificationStatus: "approved_partner",
    mapX: 30,
    mapY: 54,
    flowerPrices: {
      "pink-lily": 80,
      "white-lily": 80,
      "pink-rose": 55,
      "red-rose": 50,
      "white-rose": 50,
      sunflower: 70,
      tulip: 95,
      orchid: 120,
      peony: 140,
      carnation: 35,
      daisy: 35,
      hydrangea: 135,
      "babys-breath": 40,
      eucalyptus: 45,
    },
    bouquetIds: ["rb-blush-atelier", "rb-peony-reverie", "rb-morning-tulips"],
  },
  {
    id: "demo-race-course",
    slug: "race-course-petals-demo",
    shopName: "Race Course Botanical House",
    ownerName: "Demonstration Listing",
    city: "Coimbatore",
    district: "Coimbatore",
    locality: "Race Course",
    area: "Race Course",
    pincode: "641018",
    address: "42 Race Course Road (Demo Address), Coimbatore 641018",
    phone: "+91 422 000 0202 (Demo)",
    email: "racecourse-demo@bloomtn.example",
    hours: "Mon–Sat · 9:30 AM – 8:00 PM",
    image: SHOP_GARDEN_IMAGE,
    secondaryImage: PEONY_BOUQUET_IMAGE,
    description:
      "Sample florist profile demonstrating pastel garden arrangements, bridal posies, and custom note cards across Race Course and Peelamedu.",
    deliveryAreas: ["Race Course", "Peelamedu", "Gandhipuram"],
    deliveryVerified: false,
    specialties: ["Orchids", "Tulips", "Mixed Bouquets"],
    startingBudget: 750,
    verificationStatus: "demo_listing",
    mapX: 52,
    mapY: 66,
    flowerPrices: {
      "pink-lily": 85,
      "white-lily": 85,
      "pink-rose": 60,
      "red-rose": 55,
      "white-rose": 55,
      sunflower: 75,
      tulip: 98,
      orchid: 125,
      peony: 145,
      carnation: 38,
      daisy: 38,
      hydrangea: 140,
      "babys-breath": 42,
      eucalyptus: 48,
    },
    bouquetIds: ["rb-white-orchid", "rb-ivory-lilies", "rb-crimson-sonnet"],
  },
  {
    id: "demo-peelamedu",
    slug: "avinasahi-blooms-demo",
    shopName: "Meadow & Stem Florals",
    ownerName: "Demonstration Listing",
    city: "Coimbatore",
    district: "Coimbatore",
    locality: "Peelamedu",
    area: "Peelamedu",
    pincode: "641004",
    address: "Avinashi Road (Demo Address), Peelamedu, Coimbatore 641004",
    phone: "+91 422 000 0303 (Demo)",
    email: "meadow-demo@bloomtn.example",
    hours: "Daily · 8:30 AM – 9:00 PM",
    image: PEONY_BOUQUET_IMAGE,
    secondaryImage: SHOP_IVORY_IMAGE,
    description:
      "Sample local florist listing highlighting sunflowers, kraft-wrapped meadow posies, and quick campus graduation deliveries.",
    deliveryAreas: ["Peelamedu", "Saravanampatti", "Gandhipuram"],
    deliveryVerified: false,
    specialties: ["Sunflowers", "Roses", "Mixed Bouquets"],
    startingBudget: 590,
    verificationStatus: "demo_listing",
    mapX: 74,
    mapY: 48,
    flowerPrices: {
      "pink-lily": 75,
      "white-lily": 75,
      "pink-rose": 50,
      "red-rose": 48,
      "white-rose": 48,
      sunflower: 65,
      tulip: 90,
      orchid: 115,
      peony: 135,
      carnation: 32,
      daisy: 30,
      hydrangea: 130,
      "babys-breath": 35,
      eucalyptus: 40,
    },
    bouquetIds: ["rb-sunlit-tulip", "rb-daisy-meadow"],
  },
  {
    id: "lead-gandhipuram",
    slug: "gandhipuram-flower-corner-lead",
    shopName: "Gandhipuram Heritage Florists",
    ownerName: "Unverified Business Lead",
    city: "Coimbatore",
    district: "Coimbatore",
    locality: "Gandhipuram",
    area: "Gandhipuram",
    pincode: "641012",
    address: "Cross Cut Road Area (Sample Lead), Gandhipuram, Coimbatore 641012",
    phone: "Not yet claimed",
    email: "Claim this profile to verify",
    hours: "Unverified hours",
    image: SHOP_IVORY_IMAGE,
    secondaryImage: SHOP_GARDEN_IMAGE,
    description:
      "Unverified placeholder directory lead representing a potential partner florist in Gandhipuram. Shop owners can submit a claim request to verify inventory and live pricing.",
    deliveryAreas: ["Gandhipuram", "RS Puram"],
    deliveryVerified: false,
    specialties: ["Roses", "Lilies"],
    startingBudget: 650,
    verificationStatus: "unverified_lead",
    mapX: 48,
    mapY: 36,
    flowerPrices: {
      "pink-rose": 52,
      "red-rose": 48,
      "pink-lily": 82,
    },
    bouquetIds: ["rb-crimson-sonnet"],
  },
  {
    id: "lead-saibaba",
    slug: "saibaba-colony-flora-lead",
    shopName: "Saibaba Colony Flora Hub",
    ownerName: "Unverified Business Lead",
    city: "Coimbatore",
    district: "Coimbatore",
    locality: "Saibaba Colony",
    area: "Saibaba Colony",
    pincode: "641011",
    address: "NSR Road Area (Sample Lead), Saibaba Colony, Coimbatore 641011",
    phone: "Not yet claimed",
    email: "Claim this profile to verify",
    hours: "Unverified hours",
    image: SHOP_GARDEN_IMAGE,
    secondaryImage: STORY_IMAGE,
    description:
      "Unverified sample listing awaiting owner claim and catalog onboarding for Saibaba Colony neighborhood deliveries.",
    deliveryAreas: ["Saibaba Colony", "RS Puram"],
    deliveryVerified: false,
    specialties: ["Mixed Bouquets", "Roses"],
    startingBudget: 600,
    verificationStatus: "pending_vendor",
    mapX: 28,
    mapY: 28,
    flowerPrices: {
      "pink-rose": 55,
      "white-rose": 50,
      eucalyptus: 42,
    },
    bouquetIds: ["rb-rose-quartet"],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "Designing the exact mix of pink lilies, blush roses, and ivory linen paper in 3D before ordering felt like standing beside a private florist.",
    author: "Meenakshi Sundaram",
    role: "Demo Review · Interior Designer",
    location: "RS Puram, Coimbatore",
    occasion: "Anniversary",
  },
  {
    id: "t2",
    quote:
      "The 360-degree bouquet review link made sending our birthday note unforgettable—my sister rotated the stems before the physical bouquet even arrived.",
    author: "Raghav Krishnan",
    role: "Demo Review · Architect",
    location: "Race Course, Coimbatore",
    occasion: "Birthday",
  },
  {
    id: "t3",
    quote:
      "Finally a flower experience that treats wrapping paper, satin ribbon tones, and stem counts with genuine editorial restraint.",
    author: "Divya Narayanan",
    role: "Demo Review · Creative Director",
    location: "Peelamedu, Coimbatore",
    occasion: "Wedding",
  },
  {
    id: "t4",
    quote:
      "Switching between Warm Ivory and Candlelit Rose lighting while shuffling stem heights helped me craft something completely personal.",
    author: "Arjun Balasubramanian",
    role: "Demo Review · Photographer",
    location: "Saibaba Colony, Coimbatore",
    occasion: "Just Because",
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    category: "Demonstration",
    question: "Is BloomTN using live payments or real florist inventory?",
    answer:
      "This frontend application runs purely client-side with local demonstration data stored in your browser's localStorage. Prices, florists labeled as Demo Listings or Unverified Leads, and the checkout flow are simulated for preview purposes—no real card details are collected or charged.",
  },
  {
    category: "5D Studio",
    question: "How does the 5D Bouquet Studio preserve my selections?",
    answer:
      "Every flower stem, color choice, silhouette, lighting mood, wrapping paper, satin ribbon, and personal note saves automatically to localStorage. Adding stems from the Flower Garden preserves everything you previously picked.",
  },
  {
    category: "5D Studio",
    question: "What makes the Studio a 5D-style browser experience?",
    answer:
      "It layers five digital dimensions: (1) detailed procedural 3D PBR florals (with an optional Blender GLB manifest), (2) 360° orbit inspection, (3) living bloom & breeze animations with floating petals, (4) real-time customization and pricing, and (5) fullscreen showcase presentation with optional procedural ambient sound.",
  },
  {
    category: "Delivery",
    question: "Which areas of Tamil Nadu are modeled first?",
    answer:
      "Our launch directory models Coimbatore neighborhoods including RS Puram, Race Course, Gandhipuram, Peelamedu, Saibaba Colony, and Saravanampatti.",
  },
  {
    category: "3D Models",
    question: "Can Blender GLB/GLTF flower models be plugged in later?",
    answer:
      "Yes. src/three/flowerAssetLoader.ts exposes FLOWER_GLB_MANIFEST. Leaving entries blank uses the high-detail procedural botanical geometry with zero 404 requests. Registering hosted .glb files loads them automatically with shadow normalization and fallback safety.",
  },
];

export function getFlowerDefinition(flowerId: FlowerId): FlowerDefinition {
  return FLOWERS_CATALOG.find((f) => f.id === flowerId) ?? FLOWERS_CATALOG[0];
}

export function calculateBouquetBreakdown(
  config: BouquetConfiguration,
  florist?: RegisteredFlorist | null
) {
  const priceMap = florist?.flowerPrices ?? {};
  const flowerLines = config.flowers
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const def = getFlowerDefinition(item.flowerId);
      const unitPrice = priceMap[item.flowerId] ?? def.defaultPrice;
      const color = def.colors.find((c) => c.id === item.colorId) ?? def.colors[0];
      return {
        flowerId: item.flowerId,
        name: def.name,
        colorLabel: color.label,
        colorHex: color.hex,
        quantity: item.quantity,
        unitPrice,
        subtotal: unitPrice * item.quantity,
      };
    });

  const wrapping =
    WRAPPING_OPTIONS.find((w) => w.id === config.wrappingId) ?? WRAPPING_OPTIONS[0];
  const ribbon = RIBBON_OPTIONS.find((r) => r.id === config.ribbonId) ?? RIBBON_OPTIONS[0];

  const decorationLines: Array<{ label: string; amount: number }> = [];
  if (config.decorations.greetingCard) {
    decorationLines.push({
      label: `Greeting Card (${config.decorations.cardOccasion})`,
      amount: DECORATION_PRICES.greetingCard,
    });
  }
  if (config.decorations.decorativeFillers) {
    decorationLines.push({
      label: "Decorative Baby's Breath Fillers",
      amount: DECORATION_PRICES.decorativeFillers,
    });
  }
  if (config.decorations.extraFoliage) {
    decorationLines.push({
      label: "Extra Eucalyptus Foliage",
      amount: DECORATION_PRICES.extraFoliage,
    });
  }

  const flowersTotal = flowerLines.reduce((sum, l) => sum + l.subtotal, 0);
  const decorationsTotal = decorationLines.reduce((sum, d) => sum + d.amount, 0);
  const total = flowersTotal + wrapping.price + ribbon.price + decorationsTotal;

  return {
    flowerLines,
    wrapping,
    ribbon,
    decorationLines,
    total,
    totalStems: flowerLines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

export const ALL_COLLECTIONS: CollectionName[] = [
  "Roses",
  "Lilies",
  "Tulips",
  "Orchids",
  "Sunflowers",
  "Peonies",
  "Mixed Bouquets",
];
