/*
  Shop page themes.

  A theme is more than a colour: it sets the fonts, background, corner shape,
  card style, header design, how items are laid out and a small decoration.
  Every theme offers a few colours ("accents") that suit it.

  This file is plain data so it can be used on the server, in the browser and
  in server actions. Fonts are named by key here and loaded in theme-style.ts.

  Every theme has a skin (its structure: header, cards, photos, ornament, motion) and comes
  in a light and a dark version, so a business picks the look it wants; the page never
  switches by itself.
*/


export type FontKey =
  | "anek" // Anek Latin: modern Indian sans, wide-capable
  | "archivo" // Archivo: condensed, industrial
  | "baloo" // Baloo 2: rounded, for kids
  | "bodoni" // Bodoni Moda: luxury serif
  | "bricolage" // Bricolage Grotesque: expressive display
  | "dmsans" // DM Sans: neutral text
  | "eczar" // Eczar: Indian editorial serif, with Devanagari
  | "figtree" // Figtree: friendly text
  | "fraunces" // Fraunces: soft serif
  | "grotesk" // Space Grotesk: tech
  | "hind" // Hind: text with Devanagari
  | "instrument" // Instrument Serif: editorial elegance
  | "jakarta" // Plus Jakarta Sans: clean modern
  | "manrope" // Manrope: refined modern
  | "outfit" // Outfit: geometric, friendly
  | "sora" // Sora: rounded tech
  | "teko" // Teko: condensed signboard, with Devanagari
  | "unbounded" // Unbounded: wide, bold display
  | "youngserif"; // Young Serif: warm, vintage

/** How the shop name, logo and description are shown at the top. */
export type HeaderStyle =
  | "banner" // coloured block, logo on the left
  | "center" // logo above a centred name, on the page colour
  | "hero" // tall dark block with a large name
  | "minimal" // centred name in capitals between thin lines
  | "split" // white bar with a coloured edge, logo on the left
  | "cover"; // the shop's own photo full width, name on top of it

/** Price level the theme is made for, so a dhaba and a fine-dining place look different. */
export type Level = "budget" | "standard" | "premium";

export const LEVELS: { id: Level; name: string; sign: string }[] = [
  { id: "budget", name: "Budget", sign: "₹" },
  { id: "standard", name: "Mid-range", sign: "₹₹" },
  { id: "premium", name: "Premium", sign: "₹₹₹" },
];

/** How items are laid out. */
export type ItemStyle =
  | "grid" // square photos, 2-4 per row
  | "portrait" // tall photos, fashion style, little text
  | "list" // one row per item, small photo
  | "menu"; // menu card: name, dotted line, price

/** The structure of a theme. Each one is drawn by its own rules in src/components/catalog/skins.css. */
export type Skin =
  | "classic"
  | "utsav"
  | "atelier"
  | "editorial"
  | "bazaar"
  | "menu"
  | "tech"
  | "care"
  | "kids"
  | "home"
  | "beauty";

export type Decor = "none" | "garland" | "confetti" | "hazard" | "diamond" | "awning";

export type Accent = {
  id: string;
  name: string;
  primary: string;
  /** Hover / pressed shade. */
  dark: string;
  /** Very light tint for backgrounds. */
  soft: string;
  /** Text colour on top of `primary`. */
  on: string;
};

export type Theme = {
  id: string;
  skin: Skin;
  name: string;
  /** One line shown in the theme picker. */
  tagline: string;
  level: Level;
  /** Business types this theme suits. Every type has at least five. */
  for: string[];
  fonts: { heading: FontKey; body: FontKey };
  heading: { weight: number; uppercase?: boolean; tracking?: string; /** font-stretch, for fonts with a width axis (anek, archivo, bricolage). */ stretch?: string };
  colors: {
    /** Page background. */
    bg: string;
    /** Cards, sheets, inputs. */
    surface: string;
    text: string;
    muted: string;
    border: string;
  };
  dark?: boolean;
  /** Corner rounding of cards, buttons and photos. */
  radius: { card: string; button: string; photo: string };
  card: "border" | "shadow" | "flat" | "outline" | "pop" | "glow";
  header: HeaderStyle;
  items: ItemStyle;
  /** Item text centred under the photo (grid / portrait). */
  center?: boolean;
  chips: "pill" | "square" | "underline";
  decor: Decor;
  accents: Accent[];
  /** The same theme in the other mode (light ↔ dark). */
  pair?: string;
};

/** A colour choice. `on` is the text colour on top of it (dark for light colours). */
function ac(id: string, name: string, primary: string, dark: string, soft: string, on = "#ffffff"): Accent {
  return { id, name, primary, dark, soft, on };
}

/*
  Eleven skins, each in a light and a dark version. A skin is the structure of the page, not
  a colour: the shape of photos, the header, how cards, prices, buttons and section titles
  look, a pattern or ornament, and how things move (src/components/catalog/skins.css).
*/
const ALL_TYPES = [
  "gift", "kirana", "clothing", "footwear", "jewellery", "electronics", "mobile", "electrical", "hardware", "medical",
  "stationery", "sweets", "bakery", "restaurant", "cosmetics", "furniture", "toys", "property", "laundry", "other",
];

export const THEMES: Theme[] = [
  // ── Classic: clean and modern, for any business ──
  {
    id: "classic", name: "Classic", skin: "classic", pair: "classic-night", level: "standard",
    tagline: "Clean, modern and quick to read. Fits any business.",
    for: ALL_TYPES,
    fonts: { heading: "jakarta", body: "jakarta" }, heading: { weight: 700, tracking: "-0.02em" },
    colors: { bg: "#f6f7f9", surface: "#ffffff", text: "#15171f", muted: "#5b6072", border: "#e4e6ec" },
    radius: { card: "18px", button: "999px", photo: "14px" }, card: "shadow", header: "split", items: "grid", chips: "pill", decor: "none",
    accents: [
      ac("royal", "Cobalt", "#2346e0", "#1a33a8", "#e8edff"),
      ac("emerald", "Emerald", "#0e8a5f", "#0b6d4b", "#e3f5ee"),
      ac("saffron", "Saffron", "#e8590c", "#c2470a", "#fff0e6"),
      ac("rose", "Rose", "#d6336c", "#b02858", "#fdebf1"),
      ac("slate", "Ink", "#1f2937", "#111827", "#eef0f3"),
    ],
  },
  {
    id: "classic-night", name: "Classic Night", skin: "classic", pair: "classic", level: "standard", dark: true,
    tagline: "Calm charcoal with one bright colour. Fits any business.",
    for: ALL_TYPES,
    fonts: { heading: "jakarta", body: "jakarta" }, heading: { weight: 700, tracking: "-0.02em" },
    colors: { bg: "#0e0f13", surface: "#17191f", text: "#f1f2f5", muted: "#a0a4b3", border: "#262934" },
    radius: { card: "18px", button: "999px", photo: "14px" }, card: "glow", header: "center", items: "grid", chips: "pill", decor: "none",
    accents: [
      ac("royal", "Cobalt", "#6e8bff", "#5470e6", "#1b2040", "#0b0d18"),
      ac("emerald", "Emerald", "#34c38f", "#28a476", "#11261e", "#06140e"),
      ac("saffron", "Saffron", "#ff8a3d", "#e8742a", "#2a1a10", "#1a0d04"),
      ac("rose", "Rose", "#ff6b9a", "#e8557f", "#2a1420", "#1a0610"),
      ac("slate", "Silver", "#cbd5e1", "#aab6c6", "#1d2230", "#0e1018"),
    ],
  },

  // ── Utsav: festive Indian. Mehrab arches, jaali lattice, gold rules ──
  {
    id: "utsav", name: "Utsav", skin: "utsav", pair: "utsav-raat", level: "standard",
    tagline: "Mehrab arches, jaali and gold. Mithai, ethnic wear, jewellery and gifts.",
    for: ["sweets", "clothing", "jewellery", "gift", "bakery", "cosmetics"],
    fonts: { heading: "eczar", body: "anek" }, heading: { weight: 700 },
    colors: { bg: "#fbf4ea", surface: "#fffbf5", text: "#2b0f17", muted: "#7a5a60", border: "#ebd7b5" },
    radius: { card: "6px", button: "999px", photo: "16px" }, card: "outline", header: "center", items: "grid", center: true, chips: "pill", decor: "garland",
    accents: [
      ac("maroon", "Maroon", "#6e1230", "#4a0a1f", "#f8e6e9"),
      ac("saffron", "Kesar", "#c2410c", "#9a3412", "#ffedd5"),
      ac("gold", "Gold", "#9c6f22", "#7d581a", "#f8eed9"),
      ac("pista", "Pista", "#4d7c0f", "#3f6212", "#ecfccb"),
    ],
  },
  {
    id: "utsav-raat", name: "Utsav Raat", skin: "utsav", pair: "utsav", level: "standard", dark: true,
    tagline: "Deep maroon nights and gold. Festive sweets, wedding wear and gift boxes.",
    for: ["sweets", "clothing", "jewellery", "gift", "bakery", "cosmetics"],
    fonts: { heading: "eczar", body: "anek" }, heading: { weight: 700 },
    colors: { bg: "#1a0b10", surface: "#26111a", text: "#fbefd9", muted: "#cdae96", border: "#5a3524" },
    radius: { card: "6px", button: "999px", photo: "16px" }, card: "outline", header: "hero", items: "grid", center: true, chips: "underline", decor: "garland",
    accents: [
      ac("gold", "Gold", "#e3b866", "#c99a4b", "#2e1a12", "#1a0b10"),
      ac("saffron", "Kesar", "#f28c38", "#d97424", "#2e160e", "#1a0b10"),
      ac("maroon", "Rose", "#f07a9a", "#d8607f", "#2e121c", "#1a0b10"),
      ac("pista", "Pista", "#a3cc6b", "#88b04f", "#1e2214", "#10130a"),
    ],
  },

  // ── Atelier: luxury. Black and gold, spotlight photos, a framed masthead ──
  {
    id: "atelier", name: "Atelier", skin: "atelier", pair: "atelier-ivory", level: "premium", dark: true,
    tagline: "Black and gold with every piece in a spotlight. Jewellery and luxury.",
    for: ["jewellery", "cosmetics", "clothing", "gift", "footwear"],
    fonts: { heading: "bodoni", body: "manrope" }, heading: { weight: 500, tracking: "0.01em" },
    colors: { bg: "#0b0a09", surface: "#141210", text: "#f2eadb", muted: "#a99f8e", border: "#3a3020" },
    radius: { card: "0px", button: "0px", photo: "0px" }, card: "flat", header: "minimal", items: "portrait", center: true, chips: "underline", decor: "diamond",
    accents: [
      ac("gold", "Gold", "#d9b76e", "#bf9c55", "#1e1a12", "#14110b"),
      ac("rosegold", "Rose gold", "#d9a08e", "#c08573", "#201613", "#14110b"),
      ac("silver", "Platinum", "#d0d5dd", "#b4bac4", "#191a1c", "#101114"),
      ac("emerald", "Emerald", "#4fb08a", "#3d9372", "#10201a", "#08120d"),
    ],
  },
  {
    id: "atelier-ivory", name: "Atelier Ivory", skin: "atelier", pair: "atelier", level: "premium",
    tagline: "Ivory and gold, like a bright jewellery counter.",
    for: ["jewellery", "cosmetics", "clothing", "gift", "footwear"],
    fonts: { heading: "bodoni", body: "manrope" }, heading: { weight: 500, tracking: "0.01em" },
    colors: { bg: "#faf7f1", surface: "#ffffff", text: "#1f1a12", muted: "#74695a", border: "#e0d3b8" },
    radius: { card: "0px", button: "0px", photo: "0px" }, card: "flat", header: "minimal", items: "portrait", center: true, chips: "underline", decor: "diamond",
    accents: [
      ac("gold", "Gold", "#9c7a2c", "#7f6322", "#f6efdc"),
      ac("rosegold", "Rose gold", "#a9614d", "#8c4f3e", "#f7e9e4"),
      ac("silver", "Platinum", "#59606b", "#454b54", "#eef0f2"),
      ac("emerald", "Emerald", "#1d7a55", "#16603f", "#e3f3ec"),
    ],
  },

  // ── Editorial: a fashion magazine. Huge name, full-bleed photo, staggered grid ──
  {
    id: "editorial", name: "Editorial", skin: "editorial", pair: "editorial-noir", level: "premium",
    tagline: "A magazine cover: huge name, tall photos, a staggered grid. Fashion and decor.",
    for: ["clothing", "footwear", "cosmetics", "furniture", "jewellery"],
    fonts: { heading: "instrument", body: "dmsans" }, heading: { weight: 400, tracking: "-0.03em" },
    colors: { bg: "#f6f3ee", surface: "#ffffff", text: "#121110", muted: "#6b655c", border: "#d9d3c8" },
    radius: { card: "0px", button: "0px", photo: "0px" }, card: "flat", header: "minimal", items: "portrait", chips: "underline", decor: "none",
    accents: [
      ac("noir", "Noir", "#121110", "#000000", "#ece8e1"),
      ac("rust", "Rust", "#a8431e", "#8a3618", "#f6e6de"),
      ac("navy", "Indigo", "#1f3b5c", "#172d47", "#e4ebf3"),
      ac("olive", "Olive", "#4b5320", "#3a4119", "#eef0e1"),
    ],
  },
  {
    id: "editorial-noir", name: "Editorial Noir", skin: "editorial", pair: "editorial", level: "premium", dark: true,
    tagline: "The magazine at night: black pages, ivory type, tall photos.",
    for: ["clothing", "footwear", "cosmetics", "furniture", "jewellery"],
    fonts: { heading: "instrument", body: "dmsans" }, heading: { weight: 400, tracking: "-0.03em" },
    colors: { bg: "#0f0e0d", surface: "#181715", text: "#f4f1ea", muted: "#a6a097", border: "#2e2c28" },
    radius: { card: "0px", button: "0px", photo: "0px" }, card: "flat", header: "minimal", items: "portrait", chips: "underline", decor: "none",
    accents: [
      ac("noir", "Ivory", "#f1e9da", "#d9d0bf", "#1d1b18", "#121110"),
      ac("rust", "Rust", "#e07a4f", "#c7643b", "#24170f", "#121110"),
      ac("navy", "Indigo", "#8fb3e0", "#7398c6", "#141c26", "#0c1118"),
      ac("olive", "Olive", "#a9b86a", "#909f53", "#1b1e12", "#0e1008"),
    ],
  },

  // ── Bazaar: a painted signboard and a dense price list ──
  {
    id: "bazaar", name: "Bazaar", skin: "bazaar", pair: "bazaar-raat", level: "budget",
    tagline: "A painted signboard, sticker categories and big prices. Kirana and everyday shops.",
    for: ["kirana", "stationery", "electrical", "hardware", "laundry", "other", "medical", "sweets", "toys", "mobile"],
    fonts: { heading: "teko", body: "anek" }, heading: { weight: 600, uppercase: true, tracking: "0.01em" },
    colors: { bg: "#fffdf5", surface: "#ffffff", text: "#161616", muted: "#5e5948", border: "#161616" },
    radius: { card: "12px", button: "10px", photo: "10px" }, card: "pop", header: "banner", items: "list", chips: "square", decor: "none",
    accents: [
      ac("haldi", "Signboard yellow", "#ffd12e", "#e6b800", "#fff6cc", "#161616"),
      ac("emerald", "Sabzi green", "#0f6b37", "#0a4f28", "#e3f3e8"),
      ac("rose", "Chilli red", "#d7261e", "#b31d17", "#fde8e7"),
      ac("royal", "Blue", "#1d4ed8", "#1e40af", "#e6edff"),
    ],
  },
  {
    id: "bazaar-raat", name: "Bazaar Raat", skin: "bazaar", pair: "bazaar", level: "budget", dark: true,
    tagline: "The night market: neon signboard and a price list that pops.",
    for: ["kirana", "stationery", "electrical", "hardware", "laundry", "other", "medical", "sweets", "toys", "mobile"],
    fonts: { heading: "teko", body: "anek" }, heading: { weight: 600, uppercase: true, tracking: "0.01em" },
    colors: { bg: "#101210", surface: "#1a1d1a", text: "#f3f1e6", muted: "#a8a898", border: "#3a3d36" },
    radius: { card: "12px", button: "10px", photo: "10px" }, card: "border", header: "hero", items: "list", chips: "square", decor: "none",
    accents: [
      ac("haldi", "Signboard yellow", "#ffd12e", "#e6b800", "#2a2610", "#161616"),
      ac("emerald", "Sabzi green", "#3fbf6f", "#2fa35b", "#112619", "#06140c"),
      ac("rose", "Chilli red", "#ff5a4f", "#e8443a", "#2a1210", "#1a0604"),
      ac("royal", "Blue", "#6e8bff", "#5470e6", "#161c36", "#0b0d18"),
    ],
  },

  // ── Menu Card: a printed menu with veg marks and dotted leaders ──
  {
    id: "menu", name: "Menu Card", skin: "menu", pair: "menu-night", level: "standard",
    tagline: "A printed menu: your dish photo on top, dotted lines to the price. Restaurants and cafés.",
    for: ["restaurant", "bakery", "sweets"],
    fonts: { heading: "fraunces", body: "dmsans" }, heading: { weight: 700 },
    colors: { bg: "#f3ecdf", surface: "#fffbf4", text: "#1e1a16", muted: "#6e6253", border: "#d9cbb2" },
    radius: { card: "16px", button: "999px", photo: "14px" }, card: "flat", header: "cover", items: "menu", chips: "pill", decor: "none",
    accents: [
      ac("chilli", "Chilli", "#a3231b", "#7e1a14", "#f7ddd2"),
      ac("saffron", "Saffron", "#c2410c", "#9a3412", "#ffedd5"),
      ac("emerald", "Leaf", "#2f6b2f", "#245324", "#e4efdf"),
      ac("coffee", "Coffee", "#5b3a22", "#47301c", "#efe4da"),
    ],
  },
  {
    id: "menu-night", name: "Dhaba Night", skin: "menu", pair: "menu", level: "standard", dark: true,
    tagline: "A warm dark menu with glowing prices. Dhabas, grills and late-night kitchens.",
    for: ["restaurant", "bakery", "sweets"],
    fonts: { heading: "fraunces", body: "dmsans" }, heading: { weight: 700 },
    colors: { bg: "#15120f", surface: "#1f1a15", text: "#f6eee2", muted: "#b9a993", border: "#3a3128" },
    radius: { card: "16px", button: "999px", photo: "14px" }, card: "glow", header: "hero", items: "menu", chips: "pill", decor: "none",
    accents: [
      ac("chilli", "Chilli", "#f06a5b", "#d85546", "#2a1512", "#1a0806"),
      ac("haldi", "Haldi", "#f2b705", "#d9a204", "#2a220c", "#15120f"),
      ac("saffron", "Saffron", "#ff8a3d", "#e8742a", "#2a1a10", "#15120f"),
      ac("emerald", "Leaf", "#4cc37a", "#3aa865", "#122418", "#06140c"),
    ],
  },

  // ── Tech: glass, glow and a bento grid ──
  {
    id: "tech", name: "Tech", skin: "tech", pair: "tech-light", level: "standard", dark: true,
    tagline: "Dark glass, glowing edges and a bento grid. Mobiles, electronics and gadgets.",
    for: ["electronics", "mobile", "electrical", "hardware"],
    fonts: { heading: "sora", body: "dmsans" }, heading: { weight: 800, tracking: "-0.03em" },
    colors: { bg: "#07090f", surface: "#0f1420", text: "#e8edf7", muted: "#8f9ab0", border: "#1f2738" },
    radius: { card: "20px", button: "14px", photo: "16px" }, card: "glow", header: "hero", items: "grid", chips: "pill", decor: "none",
    accents: [
      ac("cyan", "Cyan", "#22d3ee", "#06b6d4", "#0c1f29", "#07090f"),
      ac("violet", "Violet", "#a78bfa", "#8b6ff0", "#1a1630", "#07090f"),
      ac("lime", "Lime", "#a3e635", "#84cc16", "#16200c", "#07090f"),
      ac("orange", "Orange", "#fb923c", "#f97316", "#2a1a0e", "#07090f"),
    ],
  },
  {
    id: "tech-light", name: "Tech Studio", skin: "tech", pair: "tech", level: "standard",
    tagline: "Clean white studio with bright gradients. Phones, electronics and tools.",
    for: ["electronics", "mobile", "electrical", "hardware"],
    fonts: { heading: "sora", body: "dmsans" }, heading: { weight: 800, tracking: "-0.03em" },
    colors: { bg: "#f3f5fa", surface: "#ffffff", text: "#0b1020", muted: "#556078", border: "#e1e6f0" },
    radius: { card: "20px", button: "14px", photo: "16px" }, card: "shadow", header: "split", items: "grid", chips: "pill", decor: "none",
    accents: [
      ac("royal", "Blue", "#2563eb", "#1d4ed8", "#e8efff"),
      ac("violet", "Violet", "#7c3aed", "#6d28d9", "#f0e9fe"),
      ac("cyan", "Cyan", "#0891b2", "#0e7490", "#e0f7fc"),
      ac("orange", "Orange", "#ea580c", "#c2410c", "#fff0e6"),
    ],
  },

  // ── Care: clinical calm, trust and clear lists ──
  {
    id: "care", name: "Care", skin: "care", pair: "care-night", level: "standard",
    tagline: "Calm, clean and trustworthy. Medical stores, clinics and services.",
    for: ["medical", "laundry", "other", "cosmetics", "stationery"],
    fonts: { heading: "figtree", body: "figtree" }, heading: { weight: 700, tracking: "-0.01em" },
    colors: { bg: "#f2f8f8", surface: "#ffffff", text: "#0f2a2e", muted: "#4f6b72", border: "#d5e6e8" },
    radius: { card: "16px", button: "12px", photo: "12px" }, card: "border", header: "split", items: "list", chips: "pill", decor: "none",
    accents: [
      ac("teal", "Teal", "#0d9488", "#0f766e", "#e0f5f2"),
      ac("royal", "Blue", "#2563eb", "#1d4ed8", "#e8efff"),
      ac("emerald", "Green", "#16a34a", "#15803d", "#e7f7ec"),
      ac("rose", "Red", "#e11d48", "#be123c", "#ffe8ee"),
    ],
  },
  {
    id: "care-night", name: "Care Night", skin: "care", pair: "care", level: "standard", dark: true,
    tagline: "Quiet teal on dark for stores and services open late.",
    for: ["medical", "laundry", "other", "cosmetics", "stationery"],
    fonts: { heading: "figtree", body: "figtree" }, heading: { weight: 700, tracking: "-0.01em" },
    colors: { bg: "#0b1616", surface: "#122222", text: "#e6f4f2", muted: "#94b3b0", border: "#1f3533" },
    radius: { card: "16px", button: "12px", photo: "12px" }, card: "glow", header: "center", items: "list", chips: "pill", decor: "none",
    accents: [
      ac("teal", "Teal", "#2dd4bf", "#14b8a6", "#0f2826", "#06120f"),
      ac("royal", "Blue", "#60a5fa", "#3b82f6", "#111f33", "#06101e"),
      ac("emerald", "Green", "#4ade80", "#22c55e", "#10261a", "#06140c"),
      ac("rose", "Red", "#fb7185", "#f43f5e", "#2a1218", "#1a0609"),
    ],
  },

  // ── Playground: stickers, bounce and confetti ──
  {
    id: "kids", name: "Playground", skin: "kids", pair: "kids-night", level: "budget",
    tagline: "Sticker cards that bounce, bright colours and confetti. Toys and gifts.",
    for: ["toys", "gift", "bakery", "stationery"],
    fonts: { heading: "baloo", body: "outfit" }, heading: { weight: 800 },
    colors: { bg: "#fff8ec", surface: "#ffffff", text: "#1f1b2e", muted: "#5e5872", border: "#1f1b2e" },
    radius: { card: "20px", button: "14px", photo: "16px" }, card: "pop", header: "banner", items: "grid", center: true, chips: "pill", decor: "confetti",
    accents: [
      ac("rose", "Tomato", "#ef4444", "#dc2626", "#ffe8e8"),
      ac("royal", "Blue", "#3b82f6", "#2563eb", "#e8f0ff"),
      ac("emerald", "Green", "#16a34a", "#15803d", "#e7f7ec"),
      ac("purple", "Grape", "#8b5cf6", "#7c3aed", "#f0e9fe"),
      ac("yellow", "Sunny", "#fbbf24", "#f59e0b", "#fff6db", "#1f1b2e"),
    ],
  },
  {
    id: "kids-night", name: "Starry", skin: "kids", pair: "kids", level: "budget", dark: true,
    tagline: "A starry night sky with bright toy colours. Toys, gifts and party stores.",
    for: ["toys", "gift", "bakery", "stationery"],
    fonts: { heading: "baloo", body: "outfit" }, heading: { weight: 800 },
    colors: { bg: "#12102a", surface: "#1c1940", text: "#f4f2ff", muted: "#a9a4d6", border: "#4a4486" },
    radius: { card: "20px", button: "14px", photo: "16px" }, card: "pop", header: "center", items: "grid", center: true, chips: "pill", decor: "confetti",
    accents: [
      ac("rose", "Tomato", "#ff7a85", "#f2626e", "#2c1630", "#12102a"),
      ac("royal", "Blue", "#7aa2ff", "#5f86f0", "#1a1f48", "#12102a"),
      ac("emerald", "Green", "#4ade80", "#22c55e", "#12261e", "#12102a"),
      ac("purple", "Grape", "#c4a6ff", "#ac88f5", "#221a48", "#12102a"),
      ac("yellow", "Sunny", "#ffd166", "#f2bd45", "#2a2630", "#12102a"),
    ],
  },

  // ── Home Studio: big calm photos, warm neutrals ──
  {
    id: "home", name: "Home Studio", skin: "home", pair: "home-night", level: "premium",
    tagline: "Big calm photos on warm neutrals. Furniture, decor and property.",
    for: ["furniture", "property", "hardware", "other", "gift"],
    fonts: { heading: "youngserif", body: "dmsans" }, heading: { weight: 400, tracking: "-0.01em" },
    colors: { bg: "#f4efe8", surface: "#fffcf8", text: "#2a211a", muted: "#6f6255", border: "#e2d7c9" },
    radius: { card: "10px", button: "999px", photo: "10px" }, card: "flat", header: "cover", items: "grid", chips: "underline", decor: "none",
    accents: [
      ac("choco", "Walnut", "#6b3f22", "#563219", "#f2e8df"),
      ac("saffron", "Terracotta", "#b5562f", "#954625", "#f8e8df"),
      ac("olive", "Olive", "#556b2f", "#445626", "#ecf0e1"),
      ac("slate", "Charcoal", "#333333", "#1f1f1f", "#ececea"),
    ],
  },
  {
    id: "home-night", name: "Walnut", skin: "home", pair: "home", level: "premium", dark: true,
    tagline: "Dark walnut and brass for furniture showrooms.",
    for: ["furniture", "property", "hardware", "other", "gift"],
    fonts: { heading: "youngserif", body: "dmsans" }, heading: { weight: 400, tracking: "-0.01em" },
    colors: { bg: "#16110c", surface: "#201912", text: "#f4ebdf", muted: "#b9a690", border: "#3b2f23" },
    radius: { card: "10px", button: "999px", photo: "10px" }, card: "border", header: "cover", items: "grid", chips: "underline", decor: "none",
    accents: [
      ac("choco", "Brass", "#d9a06b", "#c08755", "#2a1e14", "#16110c"),
      ac("saffron", "Terracotta", "#e58a5e", "#cc7348", "#2a1912", "#16110c"),
      ac("olive", "Olive", "#a9b86a", "#909f53", "#1d2014", "#16110c"),
      ac("slate", "Stone", "#d6d3d1", "#bcb8b5", "#232019", "#16110c"),
    ],
  },

  // ── Blush: beauty. Soft arches, gradients and air ──
  {
    id: "beauty", name: "Blush", skin: "beauty", pair: "beauty-night", level: "standard",
    tagline: "Soft arches, blush gradients and lots of air. Beauty, salons and cakes.",
    for: ["cosmetics", "clothing", "gift", "jewellery", "bakery"],
    fonts: { heading: "fraunces", body: "figtree" }, heading: { weight: 600, tracking: "-0.01em" },
    colors: { bg: "#fbf1ee", surface: "#ffffff", text: "#3b2626", muted: "#7f5f5f", border: "#f0d9d3" },
    radius: { card: "24px", button: "999px", photo: "999px" }, card: "shadow", header: "center", items: "portrait", center: true, chips: "pill", decor: "none",
    accents: [
      ac("rose", "Rose", "#db2777", "#be185d", "#fce7f3"),
      ac("nude", "Nude", "#a86e52", "#8c5a42", "#f7ebe5"),
      ac("berry", "Berry", "#9d174d", "#831843", "#fbe5ee"),
      ac("purple", "Lilac", "#8b5cf6", "#7c3aed", "#f0e9fe"),
    ],
  },
  {
    id: "beauty-night", name: "After Glow", skin: "beauty", pair: "beauty", level: "standard", dark: true,
    tagline: "Plum and rose gold for beauty after dark.",
    for: ["cosmetics", "clothing", "gift", "jewellery", "bakery"],
    fonts: { heading: "fraunces", body: "figtree" }, heading: { weight: 600, tracking: "-0.01em" },
    colors: { bg: "#160f14", surface: "#21161d", text: "#fbeef3", muted: "#c7a6b5", border: "#3a2733" },
    radius: { card: "24px", button: "999px", photo: "999px" }, card: "glow", header: "minimal", items: "portrait", center: true, chips: "pill", decor: "none",
    accents: [
      ac("rose", "Rose", "#f472b6", "#ec4899", "#2a1522", "#160f14"),
      ac("nude", "Rose gold", "#e0a487", "#c98b6e", "#2a1c17", "#160f14"),
      ac("berry", "Berry", "#e879a6", "#d9608f", "#2a1420", "#160f14"),
      ac("purple", "Lilac", "#c4b5fd", "#a78bfa", "#211c33", "#160f14"),
    ],
  },
];

/**
 * Themes before the redesign, and the theme each one is shown in now. Their ids are saved on
 * businesses, so a business that picked one keeps a close match without doing anything.
 */
const LEGACY: Record<string, string> = {
  mithai: "utsav", "mithai-raat": "utsav-raat", ethnic: "utsav", "ethnic-night": "utsav-raat",
  goldsouk: "utsav", "goldsouk-night": "utsav-raat", shahi: "utsav-raat", "shahi-day": "utsav",
  halwai: "utsav", "halwai-night": "utsav-raat", hamper: "utsav-raat", "hamper-day": "utsav",
  jewels: "atelier", "jewels-ivory": "atelier-ivory", diamond: "atelier-ivory", "diamond-night": "atelier",
  runway: "atelier-ivory", "runway-noir": "atelier",
  boutique: "editorial", "boutique-noir": "editorial-noir", couture: "editorial", "couture-noir": "editorial-noir",
  urban: "editorial", "urban-night": "editorial-noir", sneaker: "editorial", "sneaker-night": "editorial-noir",
  workshop: "bazaar", "workshop-night": "bazaar-raat", deals: "bazaar", "deals-night": "bazaar-raat",
  notebook: "bazaar", "notebook-night": "bazaar-raat", corner: "bazaar", "corner-night": "bazaar-raat",
  mandi: "bazaar", "mandi-night": "bazaar-raat",
  dhaba: "menu-night", "dhaba-day": "menu", cafe: "menu-night", "cafe-latte": "menu", family: "menu",
  "family-night": "menu-night", fine: "menu-night", "fine-linen": "menu", street: "menu", "street-night": "menu-night",
  quick: "menu", "quick-night": "menu-night", thali: "menu", "thali-night": "menu-night",
  homebaker: "menu", "homebaker-night": "menu-night",
  gadget: "tech-light", "gadget-night": "tech", neon: "tech", "neon-day": "tech-light", showroom: "tech-light",
  "showroom-night": "tech", protools: "tech-light", "protools-night": "tech",
  pharma: "care", "pharma-night": "care-night", ayur: "care", "ayur-night": "care-night", dhobi: "care",
  "dhobi-night": "care-night", freshpress: "care", "freshpress-night": "care-night",
  toyland: "kids", "toyland-night": "kids-night", playroom: "kids", "playroom-night": "kids-night",
  nursery: "kids", "nursery-night": "kids-night", party: "kids", "party-night": "kids-night",
  paints: "home", "paints-night": "home-night", loft: "home", "loft-night": "home-night", fresh: "home",
  "fresh-night": "home-night", bookhouse: "home", "bookhouse-night": "home-night", township: "home",
  "township-night": "home-night", timber: "home", "timber-night": "home-night", nest: "home", "nest-night": "home-night",
  glow: "beauty", "glow-night": "beauty-night", spa: "beauty", "spa-night": "beauty-night",
  bakery: "beauty", "bakery-cocoa": "beauty-night", patisserie: "beauty", "patisserie-nuit": "beauty-night",
  fashionstreet: "beauty", "fashionstreet-night": "beauty-night",
  supermart: "classic", "supermart-night": "classic-night",
};

const LEVEL_ORDER: Record<Level, number> = { budget: 0, standard: 1, premium: 2 };

/** Themes that suit a business type, budget first. */
export function themesForType(businessType: string): Theme[] {
  return THEMES.filter((t) => t.for.includes(businessType)).sort(
    (a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level],
  );
}

const BY_ID = new Map(THEMES.map((t) => [t.id, t]));

/**
 * The default theme of each business type, used until the shop picks one.
 * Changing an entry changes how existing shops look, so keep these stable.
 */
const THEME_FOR_TYPE: Record<string, string> = {
  gift: "utsav",
  kirana: "bazaar",
  clothing: "editorial",
  footwear: "editorial",
  jewellery: "atelier",
  electronics: "tech",
  mobile: "tech",
  electrical: "tech-light",
  hardware: "bazaar",
  medical: "care",
  stationery: "bazaar",
  sweets: "utsav",
  bakery: "menu",
  restaurant: "menu",
  cosmetics: "beauty",
  furniture: "home",
  toys: "kids",
  laundry: "care",
  property: "home",
  other: "classic",
};

/** A theme by id; an id from before the redesign gives the theme it now maps to. */
export function getTheme(id: string | null | undefined): Theme | undefined {
  return id ? (BY_ID.get(id) ?? BY_ID.get(LEGACY[id] ?? "")) : undefined;
}

export function themeForType(businessType: string): Theme {
  return BY_ID.get(THEME_FOR_TYPE[businessType] ?? "classic") ?? THEMES[0];
}

/** Business types a theme suits, for "Made for" in the picker. */
export function typesForTheme(themeId: string): string[] {
  return getTheme(themeId)?.for ?? [];
}

export type ResolvedTheme = { theme: Theme; accent: Accent };

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("");
}

function perceivedBrightness(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return r * 0.299 + g * 0.587 + b * 0.114;
}

export function accentFromHex(primary: string, themeDark = false): Accent {
  const [r, g, b] = hexToRgb(primary);
  const dark = rgbToHex(r * 0.82, g * 0.82, b * 0.82);
  const soft = themeDark
    ? rgbToHex(r * 0.15, g * 0.15, b * 0.15)
    : rgbToHex(255 - (255 - r) * 0.08, 255 - (255 - g) * 0.08, 255 - (255 - b) * 0.08);
  const on = perceivedBrightness(primary) > 160 ? "#000000" : "#ffffff";
  return { id: "custom", name: "Custom", primary, dark, soft, on };
}

/** The theme and colour a shop shows. Unknown or missing values fall back to defaults. */
export function resolveTheme(shop: {
  businessType: string;
  theme: string | null;
  palette: string;
  customAccent?: { primary: string; dark: string; soft: string; on: string } | null;
}): ResolvedTheme {
  const theme = getTheme(shop.theme) ?? themeForType(shop.businessType);
  if (shop.customAccent) {
    const ca = shop.customAccent;
    const accent: Accent = { id: "custom", name: "Custom", primary: ca.primary, dark: ca.dark, soft: ca.soft, on: ca.on };
    return { theme, accent };
  }
  const accent = theme.accents.find((a) => a.id === shop.palette) ?? theme.accents[0];
  return { theme, accent };
}
