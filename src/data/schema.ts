/**
 * Datos estructurados (JSON-LD de schema.org) para buscadores.
 * Se insertan con la prop `schema` de BaseLayout.
 * Validar en https://search.google.com/test/rich-results
 */
import { contact, faq, legal } from "./site";

export const SITE_URL = "https://captacard.com.mx";
const ORG_ID = `${SITE_URL}/#organizacion`;

/**
 * Perfiles oficiales de Capta Card (Facebook, Instagram, LinkedIn…).
 * Agrégalos aquí cuando existan: ayudan a Google a armar el panel de la marca.
 */
const sameAs: string[] = [];

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Capta Card",
  legalName: legal.lender,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/logo-capta.png`,
  image: `${SITE_URL}/og-image.png`,
  email: contact.supportEmail,
  telephone: "+52 55 3648 4526",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Av. 16 de Septiembre 1660, Int. 1, Col. Centro Sinaloa",
    addressLocality: "Culiacán",
    addressRegion: "Sinaloa",
    postalCode: "80000",
    addressCountry: "MX",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    telephone: "+52 55 3648 4526",
    email: contact.supportEmail,
    areaServed: "MX",
    availableLanguage: "es",
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  },
  ...(sameAs.length ? { sameAs } : {}),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#sitio`,
  name: "Capta Card",
  url: `${SITE_URL}/`,
  inLanguage: "es-MX",
  publisher: { "@id": ORG_ID },
};

export const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

/** Migas de pan: Inicio › página actual. */
export const breadcrumbSchema = (name: string, path: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
  ],
});
