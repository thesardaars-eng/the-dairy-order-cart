import { createFileRoute } from "@tanstack/react-router";

// GET /api/public/products: every dairy product (public catalogue data only).
export const Route = createFileRoute("/api/public/products/")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { fetchProducts } = await import("@/lib/shop.server");
          return Response.json({ products: await fetchProducts() });
        } catch {
          return Response.json({ error: "Could not load products" }, { status: 500 });
        }
      },
    },
  },
});
