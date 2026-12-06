# SuperInfra

A fake cloud console for a live demo. Press **Deploy to prod** and the cluster scales to a third replica.

## Presenter keys
| Key | Action |
| --- | --- |
| Space / → / PageDown | Next step (also works on a clicker) |
| ← / PageUp | Previous step |
| R | Reset to the start |
| F | Toggle fullscreen |
| H | Hide/show the tiny step number (bottom-right) |

Steps: 0 console → 1 deploy logs → 2 image pull + ultrasound → 3 replicas 2→3 → 4 finale.
Pressing Space while an animation is running skips ahead.

## Content
Edit `site/config.js` (names, ETA, log lines). Put the photo at `site/assets/ultrasound.jpg` (strip EXIF first: `exiftool -all= file.jpg`).

## Run locally
`npx serve site`, or just open `site/index.html`.

## Deploy
`npx wrangler pages deploy site --project-name superinfra --branch main`
