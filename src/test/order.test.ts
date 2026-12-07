import { describe, expect, it } from "vitest";
import { buildOrderMessage, isValidPkMobile, orderSchema, orderTotal } from "@/lib/order";
import { PHONES, whatsappLink } from "@/lib/contact";

describe("order total", () => {
  it("adds price times quantity for every line", () => {
    // 2 milk at 260 + 1 paneer at 2000
    expect(orderTotal([{ price: 260, quantity: 2 }, { price: 2000, quantity: 1 }])).toBe(2520);
  });
});

describe("phone validation", () => {
  it("accepts the shop's own number formats", () => {
    expect(isValidPkMobile("0314-1850913")).toBe(true);
    expect(isValidPkMobile("+92 314 1850913")).toBe(true);
    expect(isValidPkMobile("923141850913")).toBe(true);
  });
  it("rejects numbers that are not Pakistani mobiles", () => {
    expect(isValidPkMobile("051-1234567")).toBe(false);
    expect(isValidPkMobile("0314-18509")).toBe(false);
    expect(isValidPkMobile("hello")).toBe(false);
  });
});

describe("order validation", () => {
  const base = {
    customer_name: "Ayesha Khan",
    phone: "0314-1850913",
    address: "House 12, Street 4, F-10/2, Islamabad",
    notes: "",
    items: [{ product_id: "3f2c1b9a-8f1e-4d7c-9a55-0c2b6e7d1a10", quantity: 1 }],
  };
  it("rejects an order without a usable address", () => {
    expect(orderSchema.safeParse({ ...base, address: "F-10" }).success).toBe(false);
  });
  it("rejects an empty cart", () => {
    expect(orderSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });
  it("accepts a complete order and normalises the phone", () => {
    const parsed = orderSchema.parse(base);
    expect(parsed.phone).toBe("03141850913");
  });
});

describe("WhatsApp order", () => {
  it("lists each item and the total, addressed to the shop number", () => {
    const text = buildOrderMessage([
      { name: "Fresh Buffalo Milk", unit: "1 litre", price: 260, quantity: 2 },
    ]);
    expect(text).toContain("2 x Fresh Buffalo Milk (1 litre) = Rs. 520");
    expect(text).toContain("Total: Rs. 520");
    const link = whatsappLink(PHONES[0]?.intl ?? "", text);
    expect(link.startsWith("https://wa.me/923141850913?text=Hello%2C%20I%20would%20like%20to%20order")).toBe(true);
  });
});
