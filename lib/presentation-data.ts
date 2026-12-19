export const PRODUCT_IDS = [
  "pc",
  "gpu",
  "cpu",
  "monitor",
  "keyboard",
  "mouse",
  "headphones",
  "more",
] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];

export const PRODUCTS: Readonly<Record<ProductId, { name: string; line: string }>> = {
  pc: { name: "Gaming kompyuter", line: "Yig‘ilgan va ishga tayyor tizim" },
  gpu: { name: "Videokarta (GPU)", line: "O‘yin va montaj uchun grafika" },
  cpu: { name: "Protsessor (CPU)", line: "Butun tizimning hisoblash markazi" },
  monitor: { name: "Gaming monitor", line: "O‘yinning har bir tafsiloti ko‘z oldingizda" },
  keyboard: { name: "Mexanik klaviatura", line: "Har bir bosish aniq seziladi" },
  mouse: { name: "Gaming sichqoncha", line: "Tez va aniq boshqaruv" },
  headphones: { name: "Gaming quloqchin", line: "O‘yin ovoziga to‘liq sho‘ng‘ing" },
  more: {
    name: "Boshqa komponentlar",
    line: "Ona plata, RAM, SSD, quvvat bloki va aksessuarlar",
  },
};

/** Names and roles as published on upg.uz. Photo sources: public/team/SOURCES.md. */
export const TEAM_MEMBERS = [
  { id: "shaxzod", name: "Shaxzod Qosimov", role: "CEO" },
  { id: "murodjon", name: "Murodjon Abdullaev", role: "CBDO" },
  { id: "alikhon", name: "Alikhon Anvarkhonov", role: "Brand manager" },
  { id: "bekhruz", name: "Bekhruz Khabibullaev", role: "Retail manager" },
] as const;
export type TeamMemberId = (typeof TEAM_MEMBERS)[number]["id"];
