# Saltline Builders — Cliff House

Interactive coastal architecture showcase for **Saltline Builders**, tracing the construction of a clifftop concrete villa from an initial pencil-and-wash sketch to a finished, lit coastal home.

<img width="2608" height="1496" alt="Macbook-Air-localhost (1)" src="https://github.com/user-attachments/assets/2ef411bf-8d70-43f3-bf6d-3373e11a8e10" />

## Features

- **Load Reveal & Scroll-Scrubbed Hero**: Staggered vertical bar reveal on load followed by a worker-decoded (`mp4box` + WebCodecs `VideoDecoder`) scroll-scrubbed construction sequence with damped playback and character-blur typography transitions.
- **Proof & Metrics (`#proof`)**: Line-masked editorial heading and four contract metrics.
- **Pinned 3D Project Gallery (`#gallery`)**: Horizontal scroll-linked track with perspective `rotateY` card turns, glitch-scramble titles, and animated project values.
- **Four-Stage Process (`#process`)**: Sticky 2×2 sprite-sheet photo card with directional clip-path wipes synchronized to each construction stage.
- **Full-Width Parallax Band (`#band`)**: Fixed-position cliff villa backdrop with subtle scroll parallax and sand wash transition.
- **Smooth Scroll & Accessibility**: Powered by Lenis (`1.1.13`) with full `prefers-reduced-motion` support and responsive mobile/portrait layout rules.

## Project Structure

- `app/layout.tsx` — Root layout, `Inter Tight` variable font configuration, and page metadata.
- `app/globals.css` — Design tokens, layout rules, reveal animations, and responsive breakpoints.
- `app/page.tsx` — Main entry route rendering `SaltlineLanding`.
- `components/SaltlineLanding.tsx` — Client component orchestrating the WebCodecs worker pipeline, LRU `ImageBitmap` cache, Lenis scroll loop, and section interactions.
- `public/index.html` — Standalone self-contained HTML version served at `/index.html`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/index.html](http://localhost:3000/index.html) for the standalone HTML file).

### Scripts

- `npm run dev` — Start the Next.js development server on port 3000.
- `npm run build` — Build the production bundle.
- `npm run start` — Start the production server.
- `npm run lint` — Run ESLint across the repository.
