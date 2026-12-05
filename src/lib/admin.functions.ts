import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const statusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "dispatched", "delivered"]),
});

const productSchema = z.object({
  id: z.string().uuid(),
  price: z.number().int().min(0).max(1_000_000),
  stock_status: z.enum(["in_stock", "low_stock", "out_of_stock"]),
});

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) {
      return { isAdmin: false as const, orders: [], products: [], messages: [] };
    }
    const [orders, products, messages] = await Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(id, quantity, price, products(name_en, name_ur, unit_en, unit_ur))")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    if (orders.error || products.error || messages.error) {
      console.error("getAdminData failed", orders.error, products.error, messages.error);
      throw new Error("Could not load dashboard");
    }
    return {
      isAdmin: true as const,
      orders: orders.data,
      products: products.data,
      messages: messages.data,
    };
  });

export const setOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => statusSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { error } = await supabase.from("orders").update({ status: data.status }).eq("id", data.id);
    if (error) {
      console.error("setOrderStatus failed", error);
      throw new Error("Could not update order");
    }
    return { ok: true };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => productSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { error } = await supabase
      .from("products")
      .update({ price: data.price, stock_status: data.stock_status })
      .eq("id", data.id);
    if (error) {
      console.error("saveProduct failed", error);
      throw new Error("Could not update product");
    }
    return { ok: true };
  });
