import { z } from "zod";

// Pakistani mobile numbers: 03XX-XXXXXXX, with optional +92 / 0092 / 92 prefix.
const PK_MOBILE = /^(?:\+92|0092|92|0)3\d{9}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

export function isValidPkMobile(raw: string): boolean {
  return PK_MOBILE.test(normalizePhone(raw));
}

const phoneField = z
  .string()
  .trim()
  .max(20)
  .refine(isValidPkMobile, { message: "invalid_phone" })
  .transform(normalizePhone);

export const orderSchema = z.object({
  customer_name: z.string().trim().min(2, "invalid_name").max(100, "invalid_name"),
  phone: phoneField,
  address: z.string().trim().min(10, "invalid_address").max(500, "invalid_address"),
  notes: z.string().trim().max(500).default(""),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, "empty_cart")
    .max(30),
});
export type OrderInput = z.infer<typeof orderSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "invalid_name").max(100, "invalid_name"),
  phone: phoneField,
  message: z.string().trim().min(5, "invalid_message").max(1000, "invalid_message"),
});
export type ContactInput = z.infer<typeof contactSchema>;

export type PricedLine = { price: number; quantity: number };

export function orderTotal(lines: readonly PricedLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export type MessageLine = PricedLine & { name: string; unit: string };

// The message the shop receives on WhatsApp; kept in English so staff always read the same format.
export function buildOrderMessage(lines: readonly MessageLine[]): string {
  const rows = lines.map(
    (l) =>
      `- ${l.quantity} x ${l.name}${l.unit ? ` (${l.unit})` : ""} = ${formatRs(l.price * l.quantity)}`,
  );
  return [
    "Hello, I would like to order from The Dairy Co.:",
    ...rows,
    `Total: ${formatRs(orderTotal(lines))}`,
  ].join("\n");
}
