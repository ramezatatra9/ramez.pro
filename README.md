# ramez.pro — Interactive 3D Portfolio World

An interactive 3D driving portfolio built with **Three.js**, **cannon-es**, **React**, **TypeScript**, and **Tailwind CSS** — featuring a Twilight Neo-Diorama world where visitors drive a cyber-rally car to explore projects, skills, interactive mini-games, and contact channels.

## Features
- **Real 3D Vehicle Physics (`cannon-es`):** 4-wheel raycast suspension, AWD drive, turbo boost, brake lights, neon exhaust trail particles, and flip recovery (`R`).
- **Interactive Portfolio Zones:**
  - **Central Plaza:** Pushable 3D voxel letters (`R A M E Z`) with full rigid-body collisions.
  - **Projects Boulevard:** 5 interactive project billboards with custom procedural UI mockups, glowing drive-on trigger pads, and full case-study modals.
  - **About & Skills Zone:** Interactive hologram crystal, CV/experience timeline, and knockable skill cubes.
  - **Stunt & Games Zone:** Turbo boost pad, stunt jump ramp, 10-pin bowling alley, and soccer pitch with goal detection.
  - **Contact Portal:** Glowing portal arch, direct social monoliths, and contact modal (`hello@ramez.pro`).
- **UX & Accessibility:** Interactive radar minimap with click-to-teleport, camera toggle (`Isometric` / `Chase`), procedural Web Audio synthesizer with mute button, mobile touch joystick, and **Quick Classic View** for instant browsing.

## Customization
Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to update your name, bio, projects, links, and social handles.

## Development
```bash
npm install
npm run dev
npm run build
```

## Deploy to Vercel & Custom Domain (`ramez.pro`)
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. In Vercel Project Settings → **Domains**, add `ramez.pro` and `www.ramez.pro`.
4. Point your domain DNS records as instructed by Vercel (`A` record `@` -> `76.76.21.21` and `CNAME` `www` -> `cname.vercel-dns.com`).
