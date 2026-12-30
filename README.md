# SHRY.in (Next.js)

Next.js 16 App Router + React 19 + TypeScript + Tailwind + Three.js + GSAP ScrollTrigger + Lenis.

    npm install
    npm run dev
    npm run build && npm start

Before launch, edit `src/content/site.ts`:
- `SITE.email` (enables the contact form), phone, location, socials. Empty values are hidden, never faked.
- `PROJECTS`: case studies (MyCloudPG, Nirmanveda, Leadora). Screenshots live in `public/work/<id>/`. Use `ownedBy` for products owned by another company (e.g. Leadora / Affobe Digitals).

## Design system

One idea: light turns a drawing into a real product. Dark sections look through to one fixed 3D stage; light sections are plain, fast HTML.

- `src/gl/stage.ts`: the Three.js engine (one canvas for the whole site). It pauses when no dark section is on screen and lowers its resolution when frames run long.
- `src/gl/world.ts`: what the stage should show. Sections call `drive(el, fn)` and write to `world` each frame; GSAP ScrollTrigger timelines supply the values.
- `src/gl/ui.ts`: the app inside the 3D phone, drawn in code as a finished screen, loose cards and a blueprint.
- `assets3d/build.py`: models every object in Blender and writes the GLB. The site ships it compressed as `public/3d/shry.glb`:

      pip install bpy
      python assets3d/build.py BricolageGrotesque-ExtraBold.ttf raw.glb
      npx @gltf-transform/cli optimize raw.glb public/3d/shry.glb --compress meshopt --flatten false --join false --simplify false --instance false --palette false

- `html.gl` is set before first paint when WebGL2 is available and motion is allowed. Without it, every section has a still version (`.still`).
- Type: Funnel Display (`t0` to `t4`) and Geist, self-hosted in `src/fonts`.
- Images need a small variant next to them: `hero.webp` (1440w) and `hero-sm.webp` (800w); phone screenshots `mobile-sm.webp` (360w).
