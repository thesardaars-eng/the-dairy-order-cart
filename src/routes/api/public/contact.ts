import { createFileRoute } from "@tanstack/react-router";
import { contactSchema } from "@/lib/order";

// POST /api/public/contact: contact form submissions.
export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }
        const parsed = contactSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Invalid message", fields: parsed.error.issues.map((i) => ({ path: i.path, code: i.message })) },
            { status: 400 },
          );
        }
        const { createContactMessage } = await import("@/lib/shop.server");
        const result = await createContactMessage(parsed.data);
        if (!result.ok) return Response.json({ error: "Could not send message" }, { status: 500 });
        return Response.json({ ok: true }, { status: 201 });
      },
    },
  },
});
