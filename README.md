# Saifi Aluminium Industries

Next.js homepage based on the approved V16 preview. The production page is prerendered. Assets and Archivo are local. This package contains the homepage only.

## Local use

Tested with Node.js 24 and npm 11. From the project folder run `npm ci`, then `npm run dev` for development. Open http://localhost:3000.

For a local production preview, run `npm run build`, then `npm run preview`. Open http://127.0.0.1:3187. Stop the preview with Ctrl+C before rebuilding. For a Next.js host use `npm run build` and `npm start`.

## Editing

- Edit the homepage copy in `components/content.json`. `components/Home.jsx` assembles the page and navigation. Section components and hooks live in `components/`. Classes and internal IDs use the `sfa-` prefix. Public section links use `#home`, `#about`, `#group`, `#products`, `#manufacturing`, `#industries`, `#sustainability` and `#contact`.
- Business Enquiries and Get in Touch share a lazy-loaded dialog. The browser and `POST /api/enquiries` both validate with `components/enquiry.js`. The endpoint validates JSON only, then discards it without storage or delivery. No attachments or external webhook are enabled. Run Next.js with a server for validation.
- The phone selector starts with UAE +971 and is separate from the required Country field. Local flag assets in `public/flags` use the included flag-icons license.
- Inner-page CTAs and footer Insights use `components/Placeholder.jsx`. Replace each with its destination when the corresponding page is ready. On-page navigation, the mobile menu, playback and tabs remain interactive.
- Keep the stylesheet import order in `app/layout.jsx`. See `Archivo-LICENSE.txt` and `PHOTO-CREDITS.md` for the font and existing photo notes.

## Hero

The silent `flight.mp4` and `flight-portrait.mp4` clips show the first three seconds of the actual flight while the Three.js worker loads. The browser picks one by aspect ratio. The worker starts at the current playback position, then the clip pauses. With reduced motion the page requests neither clip. `OpeningTrails.jsx` adds highlights to the WebP fallback.

If the camera path or dunes change, render both clips from `flight.js` with centred pointer coordinates at 30 fps (frames 0–89, time = frame / 30). Use 1248 × 712 and 608 × 1232, H.264 with fast start and no audio. Keep the matching poster crops and the three-second framing interval in sync.

`journey.js` controls the five scenes and the 26-second animation timeline. Autoplay eases into flight and keeps the description fully visible for 5 seconds. `renderer.js` sends the latest camera pose to `flight.worker.js`, which builds the dunes away from the UI thread.

The renderer caps output resolution and scales down after repeated slow frames. Without worker WebGL, with data saving, or after persistent graphics delays, the lightweight version transitions from the opening image to the night sky and logo. Reduced motion starts with the still opening and normal page scrolling. Rendering stops after the logo settles and pauses while the page is hidden, off screen or covered by a dialog.

## Checks

With the production preview running and Microsoft Edge installed, run `npm test` in another terminal. The Playwright checks cover six viewport widths, the preview-only form, tabs, mobile navigation, fallback rendering, the full journey, desktop section scrolling and emulated touch. Override the preview address with the `SFA_URL` environment variable. Local timing varies with hardware and browser configuration.
