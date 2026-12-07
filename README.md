# 🦄 La Licorne des Sons — Paillette, 100 missions pour apprendre à lire

Jeu de lecture en français pour les enfants de 4 à 7 ans. Une seule application, `index.html` :

- **100 missions** de 5 à 7 minutes, une par jour, racontées par **les Fables enchantées** (dix fables de La Fontaine,
  une toutes les dix missions) ; chaque mission se termine par **« Avec un grand »** : cinq mots qu’un adulte écrit et
  que l’enfant lit à voix haute ;
- **La roue des trésors** : des listes libres, toutes ouvertes dès la première leçon (voyelles, consonnes, syllabes,
  voyelles nasales, lettres muettes, mots de trois niveaux, la lettre cachée), vingt questions par partie à travers
  les mondes peints, et la roue des cadeaux à la fin si les parents l’ont activée ;
- **Ma bibliothèque** (les albums des fables, les livres), **Ma chambre** (étoiles, peluches, costumes), les coffres,
  les révisions, et **l’espace des parents** (progrès, suivi jour par jour avec export CSV, réglages, histoires du soir).

Toutes les voix sont enregistrées (voix de Guillaume) : jamais de synthèse vocale de l’appareil. Tout reste sur
l’appareil, sans compte. Site 100 % statique, sans étape de compilation, installable (hors connexion).

## Mondes peints avec PixiJS 8

Sur la branche `pixijs-engine`, lancer `npm run dev` puis ouvrir [le jeu](http://localhost:8080/index.html). Dans **La roue des trésors**, le sélecteur permet de visiter **La jungle des cascades** et **La plage des coquillages**. Le portail du dixième cristal relie les deux décors si la manche commence dans la jungle. La plage apparaît aussi dans **Les Fables enchantées**, à partir de la mission 52 du **Renard et les Raisins**.

![Paillette et Momo arrivent au phare de la plage des coquillages.](docs/pixi-beach.webp)

- **La plage des coquillages** reprend la peinture du littoral. La marée anime les reflets entre les rochers, les oiseaux planent au-dessus du rivage, et les herbes des dunes et les coquillages défilent au premier plan. La lumière se réchauffe en avançant vers le phare.
- **La jungle des cascades** anime la peinture des falaises, des nuages et de leurs reflets, avec des feuillages à plusieurs profondeurs, des morphos et du pollen. La [promenade dans la jungle](http://localhost:8080/pixi-jungle.html) suit Paillette et Momo de la clairière du matin aux dernières lueurs sur la rivière.

Les ponts suivent le relief du parcours. Les personnages articulés et les portes conservent leurs interactions. Le moteur et ses textures se chargent à la demande. Le jeu utilise le décor peint habituel en cas d’échec ou quand l’appareil est hors ligne. Pour comparer les deux rendus, ouvrir [le jeu avec les décors d’origine](http://localhost:8080/index.html?classic).

## Jouer sur son ordinateur

```bash
npm run dev                 # puis ouvrir http://localhost:8080
# ou, sans Node :
python3 -m http.server 8080
```

L’ancienne adresse `parcours.html` ouvre `index.html`.

## Mettre en ligne

- **Cloudflare** : `wrangler.jsonc` publie le dossier tel quel ; `.assetsignore` exclut les outils, `_headers` règle
  les caches.
- **GitHub Pages** : Settings → Pages → branche `main`, dossier `/ (root)`. Tous les chemins sont relatifs.

Envoyer les fichiers avec `git` (le dossier `audio/` contient plus de 3 500 voix).

## Structure

```
index.html              le jeu ; parcours.html redirige vers lui ; scene.html = le monde peint (iframe)
sw.js                   le service worker (hors connexion) ; js/parcours/offline-files.js = sa liste (générée)
js/parcours/            le jeu : missions, révisions, roue des trésors, fables, albums, parents, sauvegarde, voix
js/meadow/              les mondes peints (décors, portes, animaux)
css/                    parcours*.css, scene.css
content/parcours/       le contenu généré (ne pas modifier à la main)
audio/                  les voix (manifest.json, parcours/manifest.json + texts.json)
assets/                 polices, icônes, peintures, dessins des fables
tools/parcours/         sources du contenu, construction, vérifications, tests ; tools/voice/ (modèle Whisper)
docs/                   règles du parcours, notes de performance et de mémoire
```

## Modifier le contenu

```bash
pip install wordfreq                                  # une fois
python3 tools/parcours/build_runtime.py               # valide (0 erreur) et construit le contenu
node tools/parcours/offline_files.mjs                 # met à jour la liste hors connexion
python3 tools/parcours/voice_build.py                 # les voix à enregistrer (ajouter --generate sur le Mac)
```

Une phrase nouvelle ou modifiée = une nouvelle voix à enregistrer ; tant qu’elle ne l’est pas, la mission qui en a
besoin attend (les lignes facultatives ne bloquent jamais rien). Règles détaillées : `docs/parcours-rules.md`,
`tools/parcours/README.md`, `CLAUDE.md`.

## Vérifier

```bash
npm test                    # tests Node (contenu, sessions, fables, roue, sauvegarde, hors connexion…)
npm run lint                # erreurs JavaScript
PORT=8783 bash tools/parcours/check-all.sh   # construction, voix, tests, navigateur (Playwright + Chrome)
```

Pour vérifier les voix par reconnaissance vocale : `bash tools/voice/download_models.sh` (une fois, ~600 Mo), puis
`python3 tools/parcours/voice_check.py`.
