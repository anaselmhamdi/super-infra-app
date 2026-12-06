# SuperInfra: presenter script

**Total length:** about 3 minutes. **Your job:** be a slightly boring engineer showing a side project. The screen does the reveal; you stay deadpan until the last line.

**Before:** reload the page (⋮ → ⟳), turn on Do Not Disturb, set the TV volume up, and cast. Leave it on the welcome screen.

---

## English

**Setup** (screen on the welcome card)
> "Before we eat, can I show you something I've been building? Two minutes, I promise. It's a tool to manage servers."

**Welcome** → *tap "Start the tour"*
> "It's called SuperInfra. I'll do the quick tour."

**1 · Your cluster**
> "This is our main production cluster. It's been running for eleven years. Pretty stable."

**2 · Replicas**
> "It runs on two machines, node-01 and node-02. High availability: if one goes down, the other one takes over."
*(Optional: glance at your partner.)*

**3 · Release history**
> "Every change is a release. Boring stuff. Certificates, a storage migration… one hotfix we had to roll back."

**4 · Capacity**
> "Now, you see this empty slot? There's room for one more. We've been planning for it for a while."

**5 · Ship it**
> "OK. Enough slides. Let's deploy something live. Live demos never work, so… fingers crossed."
*→ tap **Deploy to prod***

**6 · Deploy logs** (let it run)
> "So it's building… tests pass… security scan… all green. Now it's scheduling a new replica."
*→ tap when the last line appears*

**7 · Image pull → full-screen reveal**
> "Now it pulls the image for the new node…"
*Then stop talking.* The screen goes dark, the photo appears, the heart starts beating, the jokes come in. **Stay silent for the whole sequence (about 15 s).** Let them read and react.

**8 · Scale** → *tap*
> "So the cluster goes from two replicas to three. ETA: mid-May."

**9 · Finale** → *tap* (music starts)
> **"We're having a baby."**
*Tap again for more confetti. The song keeps playing.*

---

## Français

**Mise en place** (écran sur la carte d'accueil)
> « Avant de manger, je peux vous montrer un truc sur lequel je bosse ? Deux minutes, promis. C'est un outil pour gérer des serveurs. »

**Accueil** → *toucher « Commencer la visite »*
> « Ça s'appelle SuperInfra. Je vous fais la visite rapide. »

**1 · Votre cluster**
> « Ça, c'est notre cluster de production principal. Il tourne depuis onze ans. Plutôt stable. »

**2 · Réplicas**
> « Il tourne sur deux machines, node-01 et node-02. Haute disponibilité : si l'une tombe, l'autre prend le relais. »
*(Optionnel : un regard vers ta moitié.)*

**3 · Historique des versions**
> « Chaque changement, c'est une version. Rien de passionnant. Des certificats, une migration de stockage… un correctif qu'on a dû annuler. »

**4 · Capacité**
> « Vous voyez cet emplacement vide ? Il reste de la place pour un de plus. On prépare ça depuis un moment. »

**5 · C'est parti**
> « Bon. Assez de slides. On déploie en direct. Les démos en live ne marchent jamais, alors… croisez les doigts. »
*→ toucher **Déployer en prod***

**6 · Logs de déploiement** (laisser défiler)
> « Donc ça build… les tests passent… l'analyse de sécurité… tout est vert. Il planifie un nouveau réplica. »
*→ toucher quand la dernière ligne apparaît*

**7 · Récupération de l'image → révélation plein écran**
> « Maintenant il récupère l'image du nouveau nœud… »
*Puis plus un mot.* L'écran devient noir, la photo apparaît, le cœur bat, les blagues arrivent. **Silence pendant toute la séquence (environ 15 s).** Laisse-les lire et réagir.

**8 · Mise à l'échelle** → *toucher*
> « Donc le cluster passe de deux réplicas à trois. Arrivée prévue : mi-mai. »

**9 · Final** → *toucher* (la musique démarre)
> **« On va avoir un bébé. »**
*Toucher encore pour plus de confettis. La chanson continue.*

---

## If something goes wrong
- **Someone guesses early:** don't confirm. "Wait, it's deploying." Keep going.
- **You tap too fast:** swipe right (or ←) to go back one step.
- **No sound:** just say the last line louder. The screen has already done the work.
- **Total reset:** long-press the SuperInfra logo (or press R).
