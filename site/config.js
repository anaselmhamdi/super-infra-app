// Everything you might want to tweak lives here.
window.SUPERINFRA = {
  org: "el-mhamdi",
  cluster: "el-mhamdi-prod",
  region: "par1 · Paris",
  nodes: ["node-01", "node-02"],
  newNode: "baby-v1.0",
  image: "node-03:v1.0", // neutral on purpose: no spoiler before the photo
  eta: "mid-May 2027",
  photo: "assets/ultrasound.jpg",
  // Official music video embedded from YouTube (never hosted here). Loops `length` seconds from `start`.
  song: { videoId: "kffacxfA7G4", start: 51, length: 10, volume: 90 },
  welcome: {
    title: "Welcome to SuperInfra",
    body: "In this walkthrough we'll deploy a brand-new replica to production. It's our very first one, so let's take it step by step.",
  },
  // Coach-mark tour shown before the deploy. target = CSS selector to highlight.
  tour: [
    { target: ".topbar > div", title: "Your cluster", body: "This is el-mhamdi-prod, our main production cluster. It's been up for 11 years with no major incidents." },
    { target: "#nodes .node:nth-child(1)", title: "Replicas", body: "It runs on two replicas, node-01 and node-02. They run as a high-availability pair: if one goes down, the other picks up." },
    { target: ".lower .panel:first-child", title: "Release history", body: "Every change ships as a release, and any of them can be rolled back from here." },
    { target: "#nodes .node.slot", title: "Capacity", body: "There's room for one more replica. We've been planning capacity for this for a while." },
    { target: "#deploy", title: "Ship it", body: "Everything's ready. Tap Deploy to prod to roll out our first new replica." },
  ],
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
    ["ok",   "✓ Health check: heartbeat 141 bpm"],
    ["info", "Scheduling new replica on el-mhamdi-prod…"],
  ],
  layers: [
    ["a1f3c9e", "tiny feet", 12],
    ["7be20d4", "big laugh", 18],
    ["c09e5aa", "dad jokes (inherited)", 9],
    ["e44d1b7", "mom's stubbornness (inherited)", 14],
  ],
};
