import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { orderTotal, type ContactInput, type OrderInput } from "./order";
import type { Product } from "./types";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await publicClient()
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("fetchProducts failed", error);
    throw new Error("Could not load products");
  }
  return data;
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const { data, error } = await publicClient()
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("fetchProduct failed", error);
    throw new Error("Could not load product");
  }
  return data;
}

export type OrderResult =
  | { ok: true; id: string; total: number }
  | { ok: false; error: "unavailable" | "failed" };

// Prices and totals come from the database, never from the browser.
export async function createOrder(input: OrderInput): Promise<OrderResult> {
  const quantities = new Map<string, number>();
  for (const item of input.items) {
    quantities.set(item.product_id, (quantities.get(item.product_id) ?? 0) + item.quantity);
  }
  const ids = [...quantities.keys()];

  const { data: products, error: productsError } = await supabaseAdmin
    .from("products")
    .select("id, price, stock_status")
    .in("id", ids);
  if (productsError) {
    console.error("createOrder: product lookup failed", productsError);
    return { ok: false, error: "failed" };
  }
  if (products.length !== ids.length || products.some((p) => p.stock_status === "out_of_stock")) {
    return { ok: false, error: "unavailable" };
  }

  const lines = products.map((p) => ({
    product_id: p.id,
    price: p.price,
    quantity: quantities.get(p.id) ?? 0,
  }));
  const total = orderTotal(lines);

  const { data: order, error: orderError } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_name: input.customer_name,
      phone: input.phone,
      address: input.address,
      notes: input.notes,
      total_amount: total,
    })
    .select("id")
    .single();
  if (orderError) {
    console.error("createOrder: insert failed", orderError);
    return { ok: false, error: "failed" };
  }

  const { error: itemsError } = await supabaseAdmin
    .from("order_items")
    .insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (itemsError) {
    console.error("createOrder: items insert failed", itemsError);
    await supabaseAdmin.from("orders").delete().eq("id", order.id);
    return { ok: false, error: "failed" };
  }

  return { ok: true, id: order.id, total };
}

export async function createContactMessage(input: ContactInput): Promise<{ ok: boolean }> {
  const { error } = await supabaseAdmin.from("contact_messages").insert(input);
  if (error) {
    console.error("createContactMessage failed", error);
    return { ok: false };
  }
  return { ok: true };
}
