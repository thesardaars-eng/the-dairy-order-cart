import { queryOptions } from "@tanstack/react-query";
import { getProducts } from "./shop.functions";

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: () => getProducts(),
  staleTime: 60_000,
});
