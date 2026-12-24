import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private areas get added here as they are built.
        disallow: ["/dashboard", "/admin", "/api", "/design", "/cart", "/checkout", "/login", "/signup", "/join", "/forgot", "/reset", "/confirm", "/tasks", "/auth", "/count", "/my-news"],
      },
    ],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
