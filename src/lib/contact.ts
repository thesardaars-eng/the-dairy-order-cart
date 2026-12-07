export const BRAND = "The Dairy Co.";

export const ADDRESS = {
  en: "Shop #5, Corner Shop, Imran Plaza, Sector F-10 Markaz, Islamabad",
  ur: "دکان نمبر 5، کارنر شاپ، عمران پلازہ، سیکٹر ایف-10 مرکز، اسلام آباد",
} as const;

export type Phone = { display: string; intl: string; owner: boolean };

export const PHONES: readonly Phone[] = [
  { display: "0314-1850913", intl: "923141850913", owner: false },
  { display: "0315-1510345", intl: "923151510345", owner: false },
  { display: "0313-5397404", intl: "923135397404", owner: true },
];

export const PRIMARY_WHATSAPP = "923141850913";

export const MAP_EMBED_URL =
  "https://www.google.com/maps?q=" +
  encodeURIComponent("Imran Plaza, F-10 Markaz, Islamabad") +
  "&z=16&output=embed";

export const MAP_LINK_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Imran Plaza, F-10 Markaz, Islamabad");

export function whatsappLink(intl: string, text: string): string {
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

export const REGULAR_DELIVERY_WHATSAPP_TEXT =
  "Hello, I would like regular doorstep delivery of milk and yogurt from The Dairy Co.";

export const GENERAL_WHATSAPP_TEXT = "Hello, I would like to order from The Dairy Co.";
