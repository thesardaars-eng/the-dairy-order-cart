import { createFileRoute } from "@tanstack/react-router";
import { orderSchema } from "@/lib/order";

// POST /api/public/orders: guest checkout. Input is validated, and prices and the total are
// taken from the database, so a caller can only create an order at the shop's own prices.
export const Route = createFileRoute("/api/public/orders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }
        const parsed = orderSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Invalid order", fields: parsed.error.issues.map((i) => ({ path: i.path, code: i.message })) },
            { status: 400 },
          );
        }
        const { createOrder } = await import("@/lib/shop.server");
        const result = await createOrder(parsed.data);
        if (!result.ok) {
          return Response.json({ error: result.error }, { status: result.error === "unavailable" ? 409 : 500 });
        }
        return Response.json({ id: result.id, total_amount: result.total, status: "pending" }, { status: 201 });
      },
    },
  },
});
