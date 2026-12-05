import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type StockStatus = Database["public"]["Enums"]["stock_status"];

export const ORDER_STATUSES: readonly OrderStatus[] = ["pending", "dispatched", "delivered"];
export const STOCK_STATUSES: readonly StockStatus[] = ["in_stock", "low_stock", "out_of_stock"];
