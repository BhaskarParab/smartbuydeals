import { MetadataRoute } from "next";
import sales from "@/data/sales.json";
import type { Sale } from "@/types/sale";

const BASE_URL = "https://smartbuydeal.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/sales",
    "/news",
    "/about",
    "/disclosure",
  ].map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/news" ? 0.9 : 0.8,
  }));

  const saleRoutes = (sales as Sale[]).map((sale) => ({
    url: `${BASE_URL}/sales/${sale.slug}`,
    lastModified: new Date(sale.lastVerified),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...saleRoutes];
}