import { createServerFn } from "@tanstack/react-start";
import { contactSchema, orderSchema } from "./order";
import { createContactMessage, createOrder, fetchProducts } from "./shop.server";

export const getProducts = createServerFn({ method: "GET" }).handler(async () => fetchProducts());

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderSchema.parse(d))
  .handler(async ({ data }) => createOrder(data));

export const sendContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => createContactMessage(data));
