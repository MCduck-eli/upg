export const COMPONENT_IDS = [
  "cpu",
  "gpu",
  "motherboard",
  "ram",
  "ssd",
  "cooler",
  "psu",
  "case",
] as const;

export type ComponentId = (typeof COMPONENT_IDS)[number];

export interface PcComponent {
  id: ComponentId;
  name: string;
  tagline: string;
  description: string;
  specs: ReadonlyArray<{ label: string; value: string }>;
  /** Sample price in UZS. Placeholder data, not a live store price. */
  samplePriceUzs: number;
}

export const PC_COMPONENTS: Readonly<Record<ComponentId, PcComponent>> = {
  cpu: {
    id: "cpu",
    name: "Protsessor (CPU)",
    tagline: "Barcha hisob-kitoblar markazi",
    description:
      "Kompyuterning miyasi. Har bir yadroning yuqori tezligi o‘yinlarda barqaror kadrlarni ta’minlaydi, ko‘p oqimlilik esa video montaj va dasturlash kabi og‘ir ishlarni tezlashtiradi.",
    specs: [
      { label: "Yadro va oqimlar", value: "8 yadro, 16 oqim" },
      { label: "Maksimal chastota", value: "4.7 GHz" },
      { label: "L3 kesh", value: "32 MB" },
      { label: "Issiqlik quvvati", value: "105 W" },
    ],
    samplePriceUzs: 3_450_000,
  },
  gpu: {
    id: "gpu",
    name: "Videokarta (GPU)",
    tagline: "4K o‘yinlar uchun kuchli grafika",
    description:
      "Ekrandagi tasvirni yaratuvchi asosiy qism. Uchta ventilyator va yirik radiator uzoq davom etgan yuklamada ham haroratni past, tezlikni barqaror ushlab turadi.",
    specs: [
      { label: "Video xotira", value: "10 GB GDDR6X" },
      { label: "Xotira shinasi", value: "320-bit" },
      { label: "Interfeys", value: "PCIe 4.0 x16" },
      { label: "Quvvat sarfi", value: "320 W" },
    ],
    samplePriceUzs: 9_800_000,
  },
  motherboard: {
    id: "motherboard",
    name: "Ona plata (Motherboard)",
    tagline: "Barcha qismlarni bog‘lovchi asos",
    description:
      "Barcha komponentlar shu plataga ulanadi. Kuchli quvvat tizimi va yirik radiatorlar protsessorga to‘liq quvvatda ishlash imkonini beradi.",
    specs: [
      { label: "Format", value: "ATX" },
      { label: "Soket va chipset", value: "AM4 / X370" },
      { label: "Xotira slotlari", value: "4 × DDR4" },
      { label: "M.2 slotlari", value: "2" },
    ],
    samplePriceUzs: 2_900_000,
  },
  ram: {
    id: "ram",
    name: "Tezkor xotira (RAM)",
    tagline: "Ko‘p dastur bilan ravon ishlash",
    description:
      "Ikki moduldan iborat to‘plam ochiq dastur va o‘yin ma’lumotlarini protsessorga tez yetkazib beradi. Alyuminiy radiator modullarni qizib ketishdan saqlaydi.",
    specs: [
      { label: "Hajm", value: "32 GB (2 × 16)" },
      { label: "Turi", value: "DDR4" },
      { label: "Tezlik", value: "3200 MT/s" },
      { label: "Kechikish", value: "CL16" },
    ],
    samplePriceUzs: 1_350_000,
  },
  ssd: {
    id: "ssd",
    name: "SSD xotira",
    tagline: "Tizim bir necha soniyada yuklanadi",
    description:
      "To‘g‘ridan-to‘g‘ri ona plataga o‘rnatiladigan NVMe xotira. Kabel talab qilmaydi va oddiy SATA diskdan bir necha barobar tez ishlaydi.",
    specs: [
      { label: "Hajm", value: "500 GB" },
      { label: "Format", value: "M.2 2280 NVMe" },
      { label: "O‘qish tezligi", value: "3 400 MB/s" },
      { label: "Yozish tezligi", value: "2 300 MB/s" },
    ],
    samplePriceUzs: 890_000,
  },
  cooler: {
    id: "cooler",
    name: "Sovutish tizimi",
    tagline: "Suyuqlik bilan sokin sovutish",
    description:
      "Yopiq turdagi suyuqlikli sovutish tizimi. Nasos issiqlikni protsessordan yuqoridagi radiatorga uzatadi, ikkita ventilyator esa uni tashqariga chiqaradi.",
    specs: [
      { label: "Radiator", value: "240 mm" },
      { label: "Ventilyatorlar", value: "2 × 120 mm" },
      { label: "Aylanish tezligi", value: "500–1800 rpm" },
      { label: "Yoritish", value: "Pushti LED" },
    ],
    samplePriceUzs: 1_650_000,
  },
  psu: {
    id: "psu",
    name: "Quvvat bloki (PSU)",
    tagline: "Barqaror va toza quvvat",
    description:
      "Butun tizimning ishonchliligi shu qismdan boshlanadi. Modulli kabellar faqat kerakli simlarni ulash imkonini beradi, shuning uchun korpus ichida havo erkin aylanadi.",
    specs: [
      { label: "Quvvat", value: "750 W" },
      { label: "Sertifikat", value: "80 PLUS Gold" },
      { label: "Kabellar", value: "To‘liq modulli" },
      { label: "Format", value: "ATX" },
    ],
    samplePriceUzs: 1_250_000,
  },
  case: {
    id: "case",
    name: "Korpus",
    tagline: "Shisha panel va erkin havo oqimi",
    description:
      "Toblangan shisha yon panel kompyuterning ichini to‘liq ko‘rsatadi. Old tomondagi to‘rli panel orqali kirgan havo to‘g‘ridan-to‘g‘ri videokartaga yetib boradi.",
    specs: [
      { label: "Format", value: "ATX (Mid-Tower)" },
      { label: "Yon panel", value: "Toblangan shisha" },
      { label: "Ventilyatorlar", value: "2 × 140 mm, 1 × 120 mm" },
      { label: "Radiator", value: "360 mm gacha" },
    ],
    samplePriceUzs: 1_550_000,
  },
};

export const COMPONENT_LIST: readonly PcComponent[] = COMPONENT_IDS.map(
  (id) => PC_COMPONENTS[id],
);
