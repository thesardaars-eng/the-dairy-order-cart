import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// GET /api/public/products/:id: one product's details.
export const Route = createFileRoute("/api/public/products/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = z.string().uuid().safeParse(params.id);
        if (!id.success) return Response.json({ error: "Invalid product id" }, { status: 400 });
        try {
          const { fetchProduct } = await import("@/lib/shop.server");
          const product = await fetchProduct(id.data);
          if (!product) return Response.json({ error: "Product not found" }, { status: 404 });
          return Response.json({ product });
        } catch {
          return Response.json({ error: "Could not load product" }, { status: 500 });
        }
      },
    },
  },
});
