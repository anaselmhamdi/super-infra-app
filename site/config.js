// Everything you might want to tweak lives here.
window.SUPERINFRA = {
  org: "el-mhamdi",
  cluster: "el-mhamdi-prod",
  region: "par1 · Paris",
  nodes: ["node-01", "node-02"],
  newNode: "baby-v1.0",
  image: "baby:v1.0",
  eta: "mid-May 2027",
  photo: "assets/ultrasound.jpg",
  photoFallback: "assets/placeholder.svg",
  // Log lines streamed after "Deploy to prod". kind: cmd | ok | warn | info | dim
  logs: [
    ["cmd",  "$ superinfra deploy --env prod --cluster el-mhamdi-prod"],
    ["dim",  "Resolving release plan…"],
    ["info", "Release: v3.0.0 (major) · 1 new service"],
    ["ok",   "✓ Build passed (duration: 9 months, still running)"],
    ["ok",   "✓ Tests passed: 2/2 maintainers approved"],
    ["warn", "⚠ Sleep budget will be exceeded for ~18 months"],
    ["warn", "⚠ Disk usage forecast: +40 kg of gear"],
    ["ok",   "✓ Health check: heartbeat 150 bpm"],
    ["info", "Scheduling new replica on el-mhamdi-prod…"],
  ],
  layers: [
    ["a1f3c9e", "tiny feet", 12],
    ["7be20d4", "big laugh", 18],
    ["c09e5aa", "dad jokes (inherited)", 9],
    ["e44d1b7", "mom's stubbornness (inherited)", 14],
  ],
};
