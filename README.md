# Capta Card — landing page

Landing estática en Astro y TypeScript. El código vive en `src/` y los
recursos que se sirven tal cual (logos, tarjeta, favicon) en `public/`.

## Páginas

- `/` — landing principal: tarjeta 3D en el Hero y escena 3D de pago con
  celular en la sección Wallet. Tema claro fijo. Sus secciones están en
  `src/components/home/`.
- `/legal/*` — aviso de privacidad, términos de la app, contrato, comisiones y
  CAT, y aclaraciones. Su texto sale de los documentos fuente en Word, que no
  se guardan en este repositorio.

## Requisitos

- Node.js 22.12.0 o posterior
- npm

## Desarrollo

```sh
npm install
npm run dev
```

## Validar y compilar

```sh
npm run check
npm run build
npm run preview
```

El build genera el sitio estático en `dist/`, listo para publicarse en un
hosting estático.

## SEO

- Dominio de producción: `https://captacard.com.mx` (sin www), definido en
  `astro.config.mjs`. El build genera `sitemap-index.xml`; `public/robots.txt`
  apunta a él.
- `BaseLayout` pone la URL canónica (con diagonal final), Open Graph, Twitter,
  íconos y los datos estructurados que reciba en la prop `schema`.
- Los datos estructurados están en `src/data/schema.ts` (organización, sitio,
  preguntas frecuentes y migas de pan). Las redes oficiales van en `sameAs`.
- `node scripts/generate-seo-images.mjs` regenera los íconos y
  `public/og-image.jpg`.
- Las imágenes de la tarjeta se publican en WebP (`public/images/*.webp`). Sus
  originales en SVG están en `design/`, que no se publica: si el diseño cambia,
  exporta de nuevo a WebP (frente a 3x, reverso a 2x, calidad 85–90).
- En el servidor (nginx): servir `/404.html` con estado 404, forzar HTTPS,
  redirigir www a sin www y convertir las redirecciones de
  `astro.config.mjs` en 301 reales.

## Antes de publicar

- Confirmar tasa, CAT, número de registro ante PROFECO, vigencia de los
  términos y demás textos regulatorios (aparecen como "Por definir").
- Añadir y verificar los enlaces oficiales de App Store y Google Play cuando
  estén disponibles.
