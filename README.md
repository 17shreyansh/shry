# SHRY.in (Next.js)

Next.js 16 App Router + React 19 + TypeScript + Tailwind + Three.js + GSAP ScrollTrigger + Lenis.

    npm install
    npm run dev
    npm run build && npm start

Before launch, edit `src/content/site.ts`:
- `SITE.email` (enables the contact form), phone, location, socials. Empty values are hidden, never faked.
- `PROJECTS`: case studies (MyCloudPG, Nirmanveda, Leadora). Screenshots live in `public/work/<id>/`. Use `ownedBy` for products owned by another company (e.g. Leadora / Affobe Digitals).

## Design system

Everything comes from the logo: obsidian `#08090B`, warm white `#F5F5F0`, one lime `#BFEA5A`, and Bricolage Grotesque. The logo's dot is the light source. It lifts drawings into real products, runs through the core of the tower in the process scene, and lands back in the wordmark. No other hues, no hue-to-hue gradients, no full stop at the end of a headline.

Home page sections and dark sections look through to one fixed 3D stage; light sections elsewhere are plain, fast HTML. There is no motion blur, on purpose.

- `src/gl/stage.ts`: the Three.js engine (one canvas for the whole site). It pauses when no dark section is on screen and lowers its resolution when frames run long.
- `src/gl/world.ts`: what the stage should show. Sections call `drive(el, fn)` and write to `world` each frame; GSAP ScrollTrigger timelines supply the values.
- `src/components/Film.tsx`: the home page film. One GSAP timeline, in units, moves the camera and the props; `CUES` says when each caption shows. Every scene has its own shot, ground and caption position on purpose, so keep them different when editing.
- `src/gl/sets.ts`: the scenery (city, dust, hall arches, robot arms, gears, white arena), switched on per shot through `world.city` and `world.set`.
- `src/gl/products.ts`: one stage per product, with its screenshots on a 3D laptop and phone in front of the world it works in.
- `src/gl/system.ts`: the process scene. Hundreds of paper scraps become a plan, a tower and a running system.
- `src/gl/place.ts`: the team, all on one screen (`Crew.tsx`), and the model of the visitor's plan (`Planner.tsx`). `FaqStage.tsx` presses one sign per question into the pin board; keep its `signs` in the same order as `GENERAL_FAQ`.
- `src/gl/post.ts`: the film look (bloom on lime only, lens blur, haze, grain). `world.fx` sets it per shot. Slow devices lose lens blur first, then shadows.
- `src/gl/ui.ts`: the app inside the 3D phone, drawn in code as a finished screen, loose cards and a blueprint.
- `assets3d/build.py`: models every object in Blender and writes the GLB. The site ships it compressed as `public/3d/shry.glb`:

      pip install bpy skia-pathops
      python assets3d/build.py public/brand/shry-logo-dark.svg BricolageGrotesque-ExtraBold.ttf raw.glb
      npx @gltf-transform/cli optimize raw.glb public/3d/shry.glb --compress meshopt --flatten false --join false --simplify false --instance false --palette false

  Then update the code in `MODELS` in `src/gl/stage.ts`, or returning visitors keep the old file.
- `src/components/Loader.tsx`: the opening of the home page. The logo's dot hops across the letters as the 3D stage loads (`src/lib/boot.ts`), opens the page and lands in the header logo. It is skipped on inner pages, on links to a section and in the still version, and never waits more than about 8 seconds. Start anything that should play on arrival with `whenOpen`.
- `src/components/Logo.tsx`: the wordmark from `public/brand`, used in the nav and the still footer. The 3D wordmark is extruded from the same file.
- `html.gl` is set before first paint when WebGL2 is available and motion is allowed. Without it, every section has a still version (`.still`).
- Type: Bricolage Grotesque (`t0` to `t4`) and Geist, self-hosted in `src/fonts`.
- Images need a small variant next to them: `hero.webp` (1440w) and `hero-sm.webp` (800w); phone screenshots `mobile-sm.webp` (360w).

## SEO

- `src/lib/seo.ts`: `seo()` gives a page its own title, description, canonical and social tags; `siteGraph` is the linked Organization, Person and WebSite data on every page. New pages should use both.
- `src/content/focus.ts` (service pages for one search topic) and `src/content/guides.ts` (guides). Adding an entry creates the page, its structured data, sitemap entry, `llms.txt` line and links. Update `modified` only when the content changes.
- Titles stay under 53 characters before " | SHRY", descriptions between 110 and 160.
- Set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` on the server and rebuild to verify with search consoles.
- Machines without a graphics card get the still version. Add `?3d=1` to force the 3D stage when testing.
