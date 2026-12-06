# SuperInfra

A fake cloud console for a live demo. Press **Deploy to prod** and the cluster adds our first replica.

## Presenter keys
| Key | Action |
| --- | --- |
| Space / → / PageDown | Next step (also works on a clicker) |
| ← / PageUp | Previous step |
| R | Reset to the start |
| F | Toggle fullscreen |
| H | Hide/show the tiny step number (bottom-right) |

## Phone (Android Chrome, e.g. cast from a Pixel)
- Hold the phone sideways. The first tap goes fullscreen and locks to landscape.
- **Tap**: next step · **swipe right**: back · **swipe left**: next · **long-press the SuperInfra logo (1s)**: reset

Steps: 0 welcome → 1–5 product tour (coach marks) → 6 deploy logs → 7 image pull, then full-screen ultrasound + heartbeat + jokes → 8 replicas 2→3 → 9 finale + song.
The song is the official YouTube video, embedded (needs internet). Change the clip with `song.start` / `song.length` in `site/config.js`.
Pressing Space while an animation is running skips ahead.

## Content
Edit `site/config.js` (names, ETA, log lines). Put the photo at `site/assets/ultrasound.jpg` (strip EXIF first: `exiftool -all= file.jpg`).

## Run locally
`npx serve site`, or just open `site/index.html`.

## Deploy
`npx wrangler pages deploy site --project-name superinfra --branch main`
