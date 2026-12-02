import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/** Dominio de producción (sin www). Base del sitemap, las URL canónicas y Open Graph. */
export const SITE = "https://captacard.com.mx";

export default defineConfig({
  site: SITE,
  output: "static",
  // Direcciones anteriores de las páginas legales
  redirects: {
    "/legal/une-y-aclaraciones": "/legal/aclaraciones/",
    "/legal/politica-de-cookies": "/legal/aviso-de-privacidad/",
  },
  integrations: [
    sitemap(),
  ],
});
