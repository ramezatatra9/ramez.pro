# ramez.pro — Scroll-Driven Interactive 3D Portfolio

A modern, scroll-driven 3D portfolio built with **Three.js (Custom GLSL Shaders)**, **Lenis Smooth Scroll**, **React**, **TypeScript**, and **Tailwind CSS**.

## Highlights
- **Custom GLSL Liquid Energy Core:** A morphing 3D iridescent sculpture that breathes, reacts to cursor movement, and evolves as you scroll down the page.
- **4,200 Interactive GPU Particles:** Reactive starfield with cursor swirl and scroll-velocity warp streaks.
- **Dynamic Palette Shifting:** Hovering over any project card smoothly shifts the entire 3D WebGL core and particle field to match that project's signature accent colors.
- **3D Perspective Tilt & Spotlight Cards:** Every card tracks your pointer with realistic 3D tilt and radial spotlight glow.
- **Magnetic Custom Cursor & Bilingual Support (`EN` / `AR`):** Instant language switcher, kinetic typography marquee, vertical scroll progress rail, and optional procedural Web Audio soundscape.

## Customization
Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to update your bio, projects, experience timeline, and social links.

## Development
```bash
npm install
npm run dev
npm run build
```

## Deploy to Vercel & Custom Domain (`ramez.pro`)
1. Import `ramezatatra9/ramez.pro` in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
2. Add `ramez.pro` and `www.ramez.pro` under **Project Settings → Domains**.
3. Update your domain's DNS records as instructed by Vercel.
