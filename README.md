# SHRY.in (Next.js)

Next.js 14 App Router + React + TypeScript + Tailwind + Lucide. No animation, smooth-scroll or WebGL libraries.

    npm install
    npm run dev
    npm run build && npm start

Before launch, edit `src/content/site.ts`:
- `SITE.email` (enables the contact form), phone, location, socials. Empty values are hidden, never faked.
- `PROJECTS`: case studies (MyCloudPG, Nirmanveda, Leadora). Screenshots live in `public/work/<id>/`. Use `ownedBy` for products owned by another company (e.g. Leadora / Affobe Digitals).

## Design system

Defined in `src/app/globals.css`. One idea: the lime full stop from the logo.

- Two grounds only: paper and lime. Lime fills the hero when it opens and the closing CTA/footer.
- Type: Bricolage Grotesque (`t1` to `t4`) and Geist, self-hosted in `src/fonts`.
- `Section` frames every section and `PageHero` opens every inner page. Headlines ending in "." get the lime dot automatically (`Title`).
- Hero motion: `Hero.tsx` writes scroll progress to `--p`; everything else is CSS.
- Images need a small variant next to them: `hero.webp` (1440w) and `hero-sm.webp` (800w); phone screenshots `mobile-sm.webp` (360w).
