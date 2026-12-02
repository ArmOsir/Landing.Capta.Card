/**
 * Datos de contacto, descarga y legales de Capta Card.
 *
 * Los campos vacíos ("") no se muestran en la página: rellénalos cuando tengas
 * el dato oficial y el bloque correspondiente aparecerá solo.
 * Mientras falte un dato legal, `astro build` mostrará un aviso en la consola.
 */

export const contact = {
  supportEmail: "soporte@captacard.com",
  /** WhatsApp en formato internacional, solo dígitos (mismo número que el teléfono). */
  whatsapp: "525536484526",
  /** Teléfono de atención tal como se debe mostrar. Sirve para llamadas y para WhatsApp. */
  phone: "55 3648 4526",
  /** Chat de WhatsApp (chatbot): disponible siempre */
  whatsappHours: "24 horas, los 7 días de la semana",
  /** Llamadas con un asesor */
  phoneHours: "Lunes a viernes de 8:00 a 17:00",
  /** Domicilio de atención */
  address: "Av. 16 de Septiembre 1660, Int. 1, Col. Centro Sinaloa, C.P. 80000, Culiacán, Sinaloa",
  /** Buzón para ejercer derechos de privacidad (ARCO) */
  privacyEmail: "privacidad@captacard.com",
};

export const appLinks = {
  /** Enlace a la ficha de App Store */
  appStore: "",
  /** Enlace a la ficha de Google Play */
  googlePlay: "",
};

export const legal = {
  /** Quien otorga el crédito (Acreditante en el contrato) */
  lender: "Capital Productivo del Noroeste, S.A.P.I. de C.V.",
  /** Emisor técnico del plástico (patrocinador del BIN ante Mastercard) */
  issuer: "Pomelo Tech S.A. de C.V.",
  /** Tasa de interés anual fija, solo el número */
  interestRate: "60",
  /** CAT promedio sin IVA, solo el número. Ej.: "89.5" */
  cat: "",
  /** Fecha de cálculo del CAT. Ej.: "1 de noviembre de 2026" */
  catDate: "",
  /** Texto de la anualidad. Ej.: "Sin anualidad" o "$499 + IVA" */
  annualFee: "$300 + IVA al año, primer año sin costo",
  /** Número y fecha de inscripción del contrato en el Registro de Contratos de Adhesión de PROFECO */
  profecoRegistry: "",
};

/**
 * Preguntas frecuentes de la landing. También alimentan los datos
 * estructurados FAQPage (src/data/schema.ts).
 */
export const faq = [
  {
    q: "¿Cómo obtengo mi Capta Card?",
    a: "Por ahora es solo por invitación. Si recibiste tu SMS, descarga la app, regístrate y verifica tu identidad.",
  },
  {
    q: "¿Por qué mi tarjeta no trae mi nombre?",
    a: "Es una tarjeta innominada: no lleva nombre impreso y queda vinculada a ti en cuanto la activas en la app.",
  },
  {
    q: "¿Qué hago si veo un cargo que no reconozco?",
    a: "Bloquea tu tarjeta desde la app y presenta tu aclaración. Te entregaremos un folio para darle seguimiento.",
  },
  { q: "¿Puedo pagar más de lo que debo?", a: "No. El pago máximo es tu saldo total." },
  {
    q: "¿Cuál es el horario de atención?",
    a: `Nuestro chat de WhatsApp al ${contact.phone} te atiende ${contact.whatsappHours.toLowerCase()}. Si prefieres hablar con un asesor, llámanos a ese mismo número de ${contact.phoneHours.toLowerCase()}. También puedes escribirnos a ${contact.supportEmail}.`,
  },
];

/** Etapas de lanzamiento: Capta Card llega solo por invitación, en este orden. */
export const rollout = [
  { group: "Friends & Family", detail: "Colaboradores de Capta", when: "Diciembre 2026" },
  { group: "Aliadas", detail: "", when: "Febrero 2027" },
  { group: "Clientes de Aliadas", detail: "", when: "Próximamente" },
  { group: "Público general", detail: "", when: "Próximamente" },
];

/** Ejemplo del ciclo de pago para alguien que activa su tarjeta el 18 de diciembre. */
export const cycleExample = {
  activation: "18 de diciembre",
  steps: [
    { mark: "1", date: "18 de diciembre", text: "Activas tu tarjeta en la app." },
    { mark: "2", date: "6 de enero", text: "Primer corte: se genera tu estado de cuenta." },
    { mark: "3", date: "1 de febrero", text: "Fecha límite para pagar." },
  ],
};

/**
 * Páginas legales. Su texto sale de los documentos fuente en Word (aviso de
 * privacidad v1.6, contrato v2.9 y términos de la app v1.1). Mientras
 * `legalDraft` sea true se muestra un aviso de borrador arriba del contenido;
 * los datos que aún faltan aparecen resaltados como "Por definir".
 */
export const legalDraft = false;

/**
 * `pdf`: versión descargable del documento oficial (public/docs). Se genera desde
 * el Word fuente que está en legal-docs/ (Archivo › Guardar como › PDF).
 */
export const legalPages = [
  {
    slug: "aviso-de-privacidad",
    title: "Aviso de privacidad",
    short: "Privacidad",
    pdf: "/docs/capta-card-aviso-de-privacidad.pdf",
  },
  {
    slug: "terminos-y-condiciones",
    title: "Términos y condiciones de la app",
    short: "Términos",
    pdf: "/docs/capta-card-terminos-y-condiciones.pdf",
  },
  { slug: "contrato", title: "Contrato de adhesión", short: "Contrato", pdf: "/docs/capta-card-contrato-de-adhesion.pdf" },
  { slug: "comisiones-y-cat", title: "Comisiones y CAT", short: "Comisiones y CAT" },
  { slug: "aclaraciones", title: "Aclaraciones y atención", short: "Aclaraciones" },
] as const;

/** Con diagonal final: así es la URL canónica que genera el build (sin redirección extra). */
export const legalHref = (slug: (typeof legalPages)[number]["slug"]) => `/legal/${slug}/`;

/** Autoridad competente en la vía administrativa (Capta es Entidad Comercial, no entidad financiera). */
export const profeco = {
  name: "PROFECO",
  fullName: "Procuraduría Federal del Consumidor",
  phones: "55 5568 8722 y 800 468 8722",
  url: "https://www.gob.mx/profeco",
};

const mailto = (subject: string) =>
  `mailto:${contact.supportEmail}?subject=${encodeURIComponent(subject)}`;

export const supportHref = contact.whatsapp
  ? `https://wa.me/${contact.whatsapp}`
  : mailto("Información sobre Capta Card");

const missing = Object.entries({ ...legal, ...appLinks })
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length && import.meta.env.PROD) {
  console.warn(`[Capta Card] Faltan datos en src/data/site.ts: ${missing.join(", ")}`);
}
